import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/router';
import request, { fetchJson, getCookie, hydrateAuthSession } from '@/utils/request';

const baseUrl = process.env.NEXT_PUBLIC_API_URL;

function convertTimestampToSeconds(timestamp) {
  if (!timestamp || typeof timestamp !== 'string') return 0;
  const [min = '0', sec = '0'] = timestamp.split(':');
  return (parseInt(min, 10) || 0) * 60 + (parseInt(sec, 10) || 0);
}

function calculateAdjustedGrade(dataBody) {
  const raw = dataBody.isLate
    ? dataBody.grade - dataBody.assignment.latePenalty
    : dataBody.grade;
  return Math.round(raw * 100) / 100;
}

async function fetchKanaEvents(uid, assignmentId, signal) {
  const jwt = (await hydrateAuthSession()) || getCookie();
  if (!jwt) return null;
  const jsonUrl = `${process.env.NEXT_PUBLIC_TERM_URL}get/json?jwtToken=${jwt}&assignmentID=${assignmentId}&uid=${uid}`;
  const res = await fetchJson(jsonUrl, {
    method: 'GET',
    credentials: 'omit',
    signal,
  });
  if (!res.ok || !Array.isArray(res.data?.events)) return null;
  return res.data.events.map((event) => ({
    ...event,
    seconds: convertTimestampToSeconds(event.timestamp),
  }));
}

async function createAsciinemaPlayer(container, uid, assignmentId) {
  if (!container) return null;
  const AsciinemaPlayer = await import('asciinema-player');
  container.innerHTML = '';
  const logUrl = `${process.env.NEXT_PUBLIC_TERM_URL}/files/get/log?jwtToken=&uid=${uid}&assignmentID=${assignmentId}`;
  return AsciinemaPlayer.create(logUrl, container, {
    fit: false,
    terminalFontSize: 30,
  });
}

export function useSubmissionViewer() {
  const router = useRouter();
  const demoContainerRef = useRef(null);
  const playerRef = useRef(null);

  const [assignment, setAssignment] = useState(null);
  const [submission, setSubmission] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [kanaLog, setKanaLog] = useState([]);
  const [role, setRole] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [accessDenied, setAccessDenied] = useState(false);

  const seekToTime = useCallback((seconds) => {
    playerRef.current?.seek(seconds)?.catch((err) => console.log(err));
  }, []);

  useEffect(() => {
    if (!router.isReady) return undefined;
    let cancelled = false;
    const controller = new AbortController();
    const reqOpts = { signal: controller.signal };

    const code = router.query.code;
    const submissionId = router.query.id;
    const routeRole = router.query.key === 't' ? 'teacher' : 'student';

    const loadSubmissionAndAssignment = async () => {
      try {
        const [subRes, assignRes] = await Promise.all([
          submissionId
            ? request(`${baseUrl}/submission/submission/${submissionId}`, 'GET', null, reqOpts)
            : null,
          code
            ? request(`${baseUrl}/classroom-assignments/fetch-assignment-${routeRole}/${code}`, 'GET', null, reqOpts)
            : null,
        ]);
        if (cancelled) return;

        if (subRes?.success && subRes.body) {
          const body = { ...subRes.body, grade: calculateAdjustedGrade(subRes.body) };
          setAssignment(body.assignment);
          setSubmission(body);

          const [nextPlayer, events] = await Promise.all([
            createAsciinemaPlayer(demoContainerRef.current, body.user.uid, body.assignment.id),
            fetchKanaEvents(body.user.uid, body.assignment.id, controller.signal),
          ]);
          if (cancelled) {
            nextPlayer?.dispose?.();
            return;
          }
          playerRef.current?.dispose?.();
          playerRef.current = nextPlayer;
          if (events) {
            setKanaLog(events);
          }
        }

        if (assignRes?.success && assignRes.body) {
          const authRes = await request(
            `${baseUrl}/classroom/inClass/${assignRes.body.classroom.id}`,
            'GET',
            null,
            reqOpts
          );
          if (cancelled) return;

          const isTeacher = Boolean(authRes?.body?.isTeacher);
          const isAuthorized = isTeacher || Boolean(authRes?.body?.isStudent);
          setRole(isTeacher ? 't' : '');

          if (!isAuthorized) {
            setAccessDenied(true);
            setIsLoading(false);
            return;
          }

          setAssignment((prev) => prev || assignRes.body);
          const subsRes = await request(
            `${baseUrl}/submission/getSubmissionsForTeachers/${assignRes.body.classroom.id}/${assignRes.body.id}`,
            'GET',
            null,
            reqOpts
          );
          if (cancelled) return;

          if (subsRes?.success) {
            setSubmissions(subsRes.body || []);
            setIsLoading(false);
          }
        }
      } catch (err) {
        if (!cancelled) console.log(err);
      }
    };

    loadSubmissionAndAssignment();

    return () => {
      cancelled = true;
      controller.abort();
      playerRef.current?.dispose?.();
      playerRef.current = null;
    };
  }, [router.isReady, router.query.code, router.query.id, router.query.key]);

  return {
    demoContainerRef,
    assignment,
    submission,
    isLoading,
    kanaLog,
    role,
    submissions,
    accessDenied,
    seekToTime,
  };
}
