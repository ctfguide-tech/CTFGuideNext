import { useState } from 'react';
import { useRouter } from 'next/router';
import {
  api,
  ClassroomPage,
  CopyButton,
  failure,
  Modal,
} from '@/components/groups/ClassroomLayout';
import ClassroomFields, {
  readClassroom,
} from '@/components/groups/ClassroomFields';
import { InviteTeacher } from '@/components/groups/ClassroomContent';
import s from '@/components/groups/Classroom.module.css';

function Settings({ classroom, isTeacher, reload }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState(null);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const {
    id: classroomId,
    classCode,
    teachers = [],
    students = [],
    blackList = [],
  } = classroom;
  const members = [
    ...new Set([...students.map((student) => student.username), ...blackList]),
  ].filter((name) => name?.toLowerCase().includes(search.toLowerCase()));
  const canLeave = !isTeacher || teachers.length > 1;
  async function save(event) {
    event.preventDefault();
    if (busy) return;
    const { name, org, description, open, numberOfSeats } = readClassroom(
      event.currentTarget,
    );
    if (!name) return setError('Enter a course name.');
    setBusy(true);
    setError('');
    try {
      const result = await api(
        '/classroom/save/' + encodeURIComponent(classCode),
        'POST',
        {
          nameOfClassroom: name,
          description,
          org,
          openStatus: open,
        },
      );
      if (!result?.success)
        return setError(failure(result, 'Unable to save classroom settings.'));
      const seatsToAdd = numberOfSeats - classroom.numberOfSeats;
      if (seatsToAdd > 0) {
        const added = await api('/classroom/add-seat', 'POST', {
          pricingPlan: classroom.pricingPlan,
          classroomId,
          seatsToAdd,
        });
        if (!added?.success)
          return setError(
            'Class details saved. ' +
              failure(added, 'We couldn’t add seats. Please try again.'),
          );
        if (added.sessionId) {
          const { loadStripe } = await import('@stripe/stripe-js');
          const stripe = await loadStripe(
            process.env.NEXT_PUBLIC_APP_STRIPE_KEY,
          );
          const checkout = await stripe.redirectToCheckout({
            sessionId: added.sessionId,
          });
          if (checkout?.error) setError(checkout.error.message);
          return;
        }
      }
      await router.push(`/groups/${classCode}/home`);
    } catch {
      setError(
        'We couldn’t complete checkout for the new seats. Please try again.',
      );
    } finally {
      setBusy(false);
    }
  }
  function begin(title, description, path, payload, exit = false) {
    setError('');
    setConfirm({ title, description, path, payload, exit });
  }
  async function submit() {
    if (busy) return;
    setBusy(true);
    const result = await api(
      '/classroom/' + confirm.path,
      'POST',
      confirm.payload,
    );
    setBusy(false);
    if (!result?.success)
      return setError(
        failure(result, 'We couldn’t make this change. Please try again.'),
      );
    if (confirm.exit) await router.replace('/groups');
    else {
      setConfirm(null);
      reload();
    }
  }
  function close() {
    setConfirm(null);
    setError('');
  }
  return (
    <div className={`${s.narrow} ${s.stack}`}>
      <h1>Class settings</h1>
      {isTeacher && (
        <>
          <form className={`${s.panel} ${s.body} ${s.form}`} onSubmit={save}>
            <ClassroomFields classroom={classroom} />
            {error && !confirm && (
              <p role="alert" className={s.error}>
                {error}
              </p>
            )}
            <div className={s.actionBar}>
              <div className={s.bar}>
                Class code <code>{classCode}</code>{' '}
                <CopyButton label="Copy code" value={classCode} />
              </div>
              <button className={s.primary} disabled={busy}>
                {busy ? 'Saving…' : 'Save changes'}
              </button>
            </div>
          </form>
          <section className={s.panel}>
            <div className={s.panelHead}>
              <h2>Enrollment</h2>
              <InviteTeacher classCode={classCode} />
            </div>
            {members.length > 0 || search ? (
              <>
                <div className={s.row}>
                  <input
                    className={s.search}
                    aria-label="Search students"
                    type="search"
                    placeholder="Find a student by username"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
                {members.length === 0 && (
                  <p className={s.empty}>No matching students.</p>
                )}
                {members.map((username) => {
                  const blocked = blackList.includes(username);
                  return (
                    <div key={username} className={s.row}>
                      <div>
                        @{username}
                        {blocked && <p className={s.muted}>Blocked</p>}
                      </div>
                      <button
                        className={blocked ? s.action : s.danger}
                        onClick={() =>
                          begin(
                            blocked ? 'Unblock student' : 'Remove student',
                            blocked
                              ? `Allow ${username} to join the class again?`
                              : `Remove ${username} from this class and prevent them from rejoining until you unblock them?`,
                            blocked ? 'unBlackListStudent' : 'blackListStudent',
                            { username, classroomId },
                          )
                        }
                      >
                        {blocked ? 'Unblock' : 'Remove'}
                      </button>
                    </div>
                  );
                })}
              </>
            ) : (
              <p className={s.empty}>No students enrolled.</p>
            )}
          </section>
        </>
      )}
      <section className={`${s.panel} ${s.body} ${s.stack}`}>
        <h2>{isTeacher ? 'Manage classroom' : 'Membership'}</h2>
        {!canLeave && (
          <p className={s.muted}>
            Invite another teacher before leaving this classroom.
          </p>
        )}
        <div className={s.tools}>
          {canLeave && (
            <button
              className={s.danger}
              onClick={() =>
                begin(
                  'Leave class',
                  `You’ll lose access to ${classroom.name} and its assignments.`,
                  'leave',
                  { classroomId, isTeacher },
                  true,
                )
              }
            >
              Leave class
            </button>
          )}
          {isTeacher && (
            <button
              className={s.danger}
              onClick={() =>
                begin(
                  'Delete class',
                  `Permanently delete ${classroom.name}, including assignments, submissions, and grades? This cannot be undone.`,
                  'remove',
                  { classroomId, classCode },
                  true,
                )
              }
            >
              Delete class
            </button>
          )}
        </div>
      </section>
      {confirm && (
        <Modal title={confirm.title} onClose={close} busy={busy}>
          <div className={s.form}>
            <p>{confirm.description}</p>
            {error && (
              <p role="alert" className={s.error}>
                {error}
              </p>
            )}
            <div className={s.actionBar}>
              <button className={s.action} disabled={busy} onClick={close}>
                Cancel
              </button>
              <button disabled={busy} className={s.danger} onClick={submit}>
                {confirm.title}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

export default function ClassroomSettings() {
  return (
    <ClassroomPage title="Settings">
      {(props) => <Settings {...props} />}
    </ClassroomPage>
  );
}
