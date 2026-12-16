import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import {
  api,
  Crumbs,
  failure,
  Page,
} from '@/components/groups/ClassroomLayout';
import ClassroomFields, {
  readClassroom,
} from '@/components/groups/ClassroomFields';
import s from '@/components/groups/Classroom.module.css';

export default function CreateClass() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function create(event) {
    event.preventDefault();
    if (busy) return;
    const fields = readClassroom(event.currentTarget);
    if (!fields.name) return setError('Enter a course name.');
    setBusy(true);
    setError('');
    const response = await api('/classroom/create', 'POST', {
      ...fields,
      pricingPlan: 'student',
    });
    if (response?.success) {
      const code = response.body?.classCode;
      await router.push(
        code ? `/groups/${encodeURIComponent(code)}/home` : '/groups',
      );
    } else
      setError(
        failure(
          response,
          'We couldn’t create your class. Check the details and try again.',
        ),
      );
    setBusy(false);
  }
  return (
    <Page title="Create class" narrow>
      <Crumbs>Create class</Crumbs>
      <div className={s.title}>
        <div>
          <h1>Create a classroom</h1>
          <p className={s.sub}>
            You’ll get a class code to share with your students.
          </p>
        </div>
      </div>
      <form onSubmit={create} className={`${s.form} ${s.panel} ${s.body}`}>
        <ClassroomFields />
        {error && (
          <p role="alert" className={s.error}>
            {error}
          </p>
        )}
        <div className={s.actionBar}>
          <Link href="/groups" className={s.action}>
            Cancel
          </Link>
          <button disabled={busy} className={s.primary}>
            {busy ? 'Creating…' : 'Create class'}
          </button>
        </div>
      </form>
    </Page>
  );
}
