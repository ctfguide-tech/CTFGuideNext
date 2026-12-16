import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import {
  ClassroomPage,
  Notice,
  api,
} from '@/components/groups/ClassroomLayout';
import { AssignmentForm } from '@/components/groups/assignments/AssignmentForm';

function Edit({ classCode }) {
  const {
    query: { id },
  } = useRouter();
  const [result, setResult] = useState(null);
  useEffect(() => {
    if (!id) return;
    const controller = new AbortController();
    api(
      '/classroom-assignments/fetch-assignment-teacher/' +
        encodeURIComponent(id),
      'GET',
      null,
      controller.signal,
    ).then((data) => {
      if (!controller.signal.aborted)
        setResult({
          id,
          assignment:
            data?.success && data.body?.classroom?.classCode === classCode
              ? data.body
              : null,
        });
    });
    return () => controller.abort();
  }, [classCode, id]);
  if (!result || id !== result.id) return <Notice>Loading assignment…</Notice>;
  return result.assignment ? (
    <AssignmentForm
      key={id}
      classCode={classCode}
      assignment={result.assignment}
    />
  ) : (
    <Notice>Assignment unavailable.</Notice>
  );
}
export default function EditAssignment() {
  return (
    <ClassroomPage title="Edit assignment">
      {({ classroom, isTeacher }) =>
        isTeacher ? (
          <Edit classCode={classroom.classCode} />
        ) : (
          <Notice>Only teachers can edit assignments.</Notice>
        )
      }
    </ClassroomPage>
  );
}
