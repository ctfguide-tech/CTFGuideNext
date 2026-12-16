import { useEffect, useState } from 'react';
import request from '@/utils/request';

const baseUrl = process.env.NEXT_PUBLIC_API_URL;

export function useTeacherAssignmentData(assignmentCode) {
  const [assignment, setAssignment] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [challenge, setChallenge] = useState(null);
  const [unauthorized, setUnauthorized] = useState(false);
  const [isDynamicLab, setIsDynamicLab] = useState(false);
  const [loadingLabStatus, setLoadingLabStatus] = useState(true);

  useEffect(() => {
    if (!assignmentCode) return undefined;

    let cancelled = false;
    const controller = new AbortController();

    async function loadAssignmentData() {
      const url = `${baseUrl}/classroom-assignments/fetch-assignment-teacher/${assignmentCode}`;
      const data = await request(url, 'GET', null, { signal: controller.signal });
      if (cancelled || !data || !data.success) return;

      const authData = await request(
        `${baseUrl}/classroom/inClass/${data.body.classroom.id}`,
        'GET',
        null,
        { signal: controller.signal }
      );
      if (cancelled) return;

      if (!authData?.body?.isTeacher) {
        setUnauthorized(true);
        return;
      }

      setAssignment(data.body);

      const [challengeRes, submissionsRes, labStatusRes] = await Promise.all([
        request(
          `${baseUrl}/challenges/${data.body.challenge.id}?assignmentId=${data.body.id}`,
          'GET',
          null,
          { signal: controller.signal }
        ),
        request(
          `${baseUrl}/submission/getSubmissionsForTeachers/${data.body.classroom.id}/${data.body.id}`,
          'GET',
          null,
          { signal: controller.signal }
        ),
        request(
          `${baseUrl}/classroom-assignments/check-flag`,
          'POST',
          { flag: '', challengeId: data.body.challenge.id },
          { signal: controller.signal }
        ),
      ]);

      if (cancelled) return;

      if (challengeRes?.success) {
        setChallenge(challengeRes.body);
      }
      if (submissionsRes?.success) {
        setSubmissions(submissionsRes.body);
      }
      if (labStatusRes?.success && labStatusRes.body?.solved) {
        setIsDynamicLab(true);
      }
      setLoadingLabStatus(false);
    }

    loadAssignmentData();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [assignmentCode]);

  return {
    assignment,
    submissions,
    challenge,
    unauthorized,
    isDynamicLab,
    loadingLabStatus,
  };
}
