import Link from 'next/link';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import {
  api,
  failure,
  Notice,
  Page,
} from '@/components/groups/ClassroomLayout';
import s from '@/components/groups/Classroom.module.css';

export default function Invite() {
  const router = useRouter();
  const { invite: classCode, token } = router.query;
  const [invite, setInvite] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    if (!classCode || !token) return;
    const controller = new AbortController();
    api(
      '/classroom/validate-invite-user',
      'POST',
      { classCode, token },
      controller.signal,
    ).then((response) => {
      if (!controller.signal.aborted)
        setInvite({
          token,
          classCode,
          valid: response?.success,
          name: response?.body?.name,
        });
    });
    return () => controller.abort();
  }, [classCode, token]);
  async function respond(accept) {
    if (busy) return;
    setBusy(true);
    const result = await api(
      accept ? '/classroom/join' : '/classroom/remove-invite',
      'POST',
      { classCode, token, ...(accept && { isTeacher: true }) },
    );
    if (result?.success)
      await router.replace(
        accept ? `/groups/${encodeURIComponent(classCode)}/home` : '/groups',
      );
    else
      setError(
        failure(result, 'Could not update the invitation. Please try again.'),
      );
    setBusy(false);
  }
  return (
    <Page title="Teacher invitation" narrow>
      {!invite || invite.token !== token || invite.classCode !== classCode ? (
        <Notice>Checking invitation…</Notice>
      ) : (
        <section className={`${s.panel} ${s.body} ${s.stack}`}>
          {invite.valid ? (
            <>
              <h1>Teach {invite.name || classCode}</h1>
              <p className={s.muted}>
                You’ve been invited as a co-teacher. You’ll be able to manage
                assignments, enrollment, and grades.
              </p>
              {error && (
                <p role="alert" className={s.error}>
                  {error}
                </p>
              )}
              <div className={s.actionBar}>
                <button
                  className={s.action}
                  disabled={busy}
                  onClick={() => respond(false)}
                >
                  Decline
                </button>
                <button
                  className={s.primary}
                  disabled={busy}
                  onClick={() => respond(true)}
                >
                  Accept invitation
                </button>
              </div>
            </>
          ) : (
            <>
              <h1>Invitation unavailable</h1>
              <p className={s.muted}>
                Check that you’re signed in with the invited email address, or
                request a new link.
              </p>
              <Link className={s.link} href="/groups">
                Back to classrooms
              </Link>
            </>
          )}
        </section>
      )}
    </Page>
  );
}
