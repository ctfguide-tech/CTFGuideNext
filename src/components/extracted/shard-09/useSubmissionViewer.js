import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/router';
import { api } from '@/components/groups/ClassroomLayout';
import { hydrateAuthSession } from '@/utils/request';

export function useSubmissionViewer() {
  const {
    query: { code, id },
  } = useRouter();
  const [result, setResult] = useState(null);
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    if (!code || !id) return;
    const controller = new AbortController();
    const { signal } = controller;
    // The member endpoint works for both roles. Never trust the URL's role hint.
    Promise.all([
      api(
        '/submission/submission/' + encodeURIComponent(id),
        'GET',
        null,
        signal,
      ),
      api(
        '/classroom-assignments/fetch-assignment-student/' +
          encodeURIComponent(code),
        'GET',
        null,
        signal,
      ),
    ]).then(([sub, assignment]) => {
      if (signal.aborted) return;
      const valid =
        sub?.success &&
        assignment?.success &&
        sub.body?.assignmentId === assignment.body?.id;
      setResult({
        code,
        id,
        revision,
        submission: valid ? sub.body : null,
        assignment: valid ? assignment.body : null,
        isTeacher: valid && assignment.isTeacher,
      });
    });
    return () => controller.abort();
  }, [code, id, revision]);
  const ready =
    result?.code === code && result?.id === id && result?.revision === revision;
  return {
    ...(ready ? result : {}),
    loading: !ready,
    retry: () => setRevision((value) => value + 1),
  };
}

// Older submissions can have a recording on the separate terminal service.
// Load it on demand and keep the assignment usable if the recording is gone.
export function useRecording(submission) {
  const container = useRef(null);
  const player = useRef(null);
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState('idle');
  const [events, setEvents] = useState([]);
  useEffect(() => {
    if (!attempt) return;
    const controller = new AbortController();
    const { signal } = controller;
    let source;
    const timeout = setTimeout(() => controller.abort(), 12000);
    let disposed = false;
    async function load() {
      setState('loading');
      setEvents([]);
      const base = process.env.NEXT_PUBLIC_TERM_URL;
      const token = await hydrateAuthSession();
      if (!base || !token) throw Error();
      const params = new URLSearchParams({
        uid: submission.user.uid,
        assignmentID: submission.assignmentId,
      });
      function get(path) {
        const url = new URL(path, base.endsWith('/') ? base : base + '/');
        return fetch(url + '?' + params, {
          headers: { Authorization: 'Bearer ' + token },
          credentials: 'omit',
          redirect: 'error',
          signal,
        });
      }
      const response = await get('files/get/log');
      if (!response.ok) throw Error();
      const cast = await response.text();
      if (!JSON.parse(cast.split('\n', 1)[0]).version) throw Error();
      const { create } = await import('asciinema-player');
      if (disposed) return;
      source = URL.createObjectURL(new Blob([cast], { type: 'text/plain' }));
      player.current = create(source, container.current, { fit: 'width' });
      setState('ready');
      const info = await get('get/json')
        .then((res) => (res.ok ? res.json() : null))
        .catch(() => null);
      if (!disposed && Array.isArray(info?.events)) {
        setEvents(
          info.events.map((event) => ({
            ...event,
            seconds: String(event.timestamp)
              .split(':')
              .reduce((total, n) => total * 60 + (Number(n) || 0), 0),
          })),
        );
      }
    }
    load()
      .catch(() => {
        if (!disposed) setState('error');
      })
      .finally(() => clearTimeout(timeout));
    return () => {
      disposed = true;
      clearTimeout(timeout);
      controller.abort();
      player.current?.dispose?.();
      player.current = null;
      if (source) URL.revokeObjectURL(source);
    };
  }, [attempt, submission]);
  return {
    container,
    state,
    events,
    load: () => setAttempt((n) => n + 1),
    seek: (seconds) => player.current?.seek(seconds),
  };
}
