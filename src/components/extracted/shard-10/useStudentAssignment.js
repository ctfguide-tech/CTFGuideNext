import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/router';
import { toast } from 'react-toastify';
import request from '@/utils/request';

const baseUrl = process.env.NEXT_PUBLIC_API_URL;
const USER_TIMEZONE = Intl.DateTimeFormat().resolvedOptions().timeZone;

export function useStudentAssignment() {
  const router = useRouter();
  const [assignment, setAssignment] = useState(null);
  const [challenge, setChallenge] = useState(null);
  const [flagInput, setFlagInput] = useState('');
  const [solved, setSolved] = useState(null);
  const [hints, setHints] = useState([
    { message: '', penalty: '' },
    { message: '', penalty: '' },
    { message: '', penalty: '' },
  ]);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [submissionId, setSubmissionId] = useState(null);
  const [isDynamicLab, setIsDynamicLab] = useState(false);
  const [loadingLabStatus, setLoadingLabStatus] = useState(true);
  const [unauthorized, setUnauthorized] = useState(false);

  const challengeHintsRef = useRef([]);
  const isStudentRef = useRef(true);

  useEffect(() => {
    if (!router.isReady) return undefined;
    const assignmentCode = router.query.code;
    if (!assignmentCode) return undefined;

    let cancelled = false;
    const controller = new AbortController();

    async function loadAssignment() {
      try {
        const assignmentRes = await request(
          `${baseUrl}/classroom-assignments/fetch-assignment-student/${assignmentCode}`,
          'GET',
          null,
          { signal: controller.signal }
        );
        if (cancelled || !assignmentRes?.success) return;

        const loadedAssignment = assignmentRes.body;
        const authRes = await request(
          `${baseUrl}/classroom/inClass/${loadedAssignment.classroom.id}`,
          'GET',
          null,
          { signal: controller.signal }
        );
        if (cancelled) return;

        const studentFlag = Boolean(authRes?.body?.isStudent);
        const teacherFlag = Boolean(authRes?.body?.isTeacher);
        isStudentRef.current = studentFlag;

        if (!studentFlag && !teacherFlag) {
          setUnauthorized(true);
          return;
        }

        setAssignment(loadedAssignment);
        setSubmissionId(assignmentRes.submissionId);
        challengeHintsRef.current = loadedAssignment.challenge?.hints || [];

        const [challengeRes, labRes] = await Promise.all([
          request(
            `${baseUrl}/challenges/${loadedAssignment.challenge.id}?assignmentId=${loadedAssignment.id}`,
            'GET',
            null,
            { signal: controller.signal }
          ),
          request(
            `${baseUrl}/classroom-assignments/check-flag`,
            'POST',
            { flag: '', challengeId: loadedAssignment.challenge.id },
            { signal: controller.signal }
          ),
        ]);

        if (cancelled) return;
        if (challengeRes?.success) {
          setChallenge(challengeRes.body);
        }
        if (labRes?.success && labRes.body?.solved) {
          setIsDynamicLab(true);
        }
      } finally {
        if (!cancelled) {
          setLoadingLabStatus(false);
        }
      }
    }

    loadAssignment();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [router.isReady, router.query.code]);

  const checkFlag = async () => {
    if (!challenge) return;
    setLoading(true);
    try {
      const response = await request(`${baseUrl}/classroom-assignments/check-flag`, 'POST', {
        flag: flagInput,
        challengeId: challenge.id,
      });
      if (response?.success) {
        if (response.body.solved) {
          setSolved(true);
          toast.success('Flag is Correct, Good Job!');
        } else {
          setSolved(false);
          toast.error('Flag is incorrect. Try again!');
        }
      }
    } finally {
      setLoading(false);
    }
  };

  const showHint = async (idx) => {
    if (!challenge) return;
    const data = await request(`${baseUrl}/challenges/hints-update`, 'POST', {
      hintsUsed: idx,
      challengeId: challenge.id,
    });
    if (data?.success) {
      const sourceHints = challengeHintsRef.current;
      setHints((prev) =>
        prev.map((item, itemIdx) =>
          itemIdx === idx
            ? {
                message: sourceHints[idx]?.message || '',
                penalty: `(-${sourceHints[idx]?.penalty ?? 0}) points`,
              }
            : item
        )
      );
    }
  };

  const submitAssignment = async ({ terminalPassword, onBeforeSubmit }) => {
    if (terminalPassword === '...') {
      toast.error('You cannot submit the assignment when you havent used the terminal.');
      return;
    }
    if (!isStudentRef.current) {
      toast.error('Teachers cannot submit assignments.');
      return;
    }

    onBeforeSubmit?.();
    setLoading(true);
    try {
      const data = await request(
        `${baseUrl}/submission/create/${assignment.classroom.classCode}`,
        'POST',
        {
          solved: isDynamicLab ? true : solved,
          classroomId: assignment.classroomId,
          assignmentId: router.query.code,
          keyword: flagInput,
          challengeId: assignment.challengeId,
          totalPoints: assignment.totalPoints,
          hints: assignment.challenge.hints,
          latePenalty: assignment.latePenalty,
          dueDate: assignment.dueDate,
          terminalIdentifier: terminalPassword,
          timezone: USER_TIMEZONE,
        }
      );
      if (data?.success) {
        toast.success('Assignment has been submitted');
        setSubmitted(true);
      } else {
        toast.error('Failed to submit the assignment');
      }
    } finally {
      setLoading(false);
    }
  };

  return {
    router,
    assignment,
    challenge,
    flagInput,
    setFlagInput,
    solved,
    hints,
    submitted,
    loading,
    submissionId,
    isDynamicLab,
    loadingLabStatus,
    unauthorized,
    checkFlag,
    showHint,
    submitAssignment,
  };
}
