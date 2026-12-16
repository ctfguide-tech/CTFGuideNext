import { useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  ChevronRight,
  Pencil,
  Plus,
  Trash2,
  UserPlus,
} from 'lucide-react';
import { api, CopyButton, failure, Modal } from './ClassroomLayout';
import s from './Classroom.module.css';

export function dateTime(value) {
  if (!value || !Number.isFinite(Date.parse(value))) return '';
  return new Date(value).toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

export function NewAssignment({ classCode }) {
  return (
    <Link
      className={s.primary}
      href={`/groups/${encodeURIComponent(classCode)}/new-assignment`}
    >
      <Plus size={17} aria-hidden />
      New assignment
    </Link>
  );
}

export function Assignments({ classroom, isTeacher, preview = false }) {
  const now = Date.now();
  const active = (assignment) =>
    assignment.isOpen !== false &&
    (!assignment.dueDate || Date.parse(assignment.dueDate) >= now);
  const items = [...(classroom.assignments || [])].sort((a, b) => {
    const delta =
      (Date.parse(a.dueDate) || Infinity) - (Date.parse(b.dueDate) || Infinity);
    return (
      Number(active(b)) - Number(active(a)) || (active(a) ? delta : -delta)
    );
  });
  const visible = preview ? items.slice(0, 4) : items;
  return (
    <section className={s.panel}>
      {preview && (
        <div className={s.panelHead}>
          <h2>Assignments</h2>
          <Link
            className={s.link}
            href={`/groups/${classroom.classCode}/view-all-assignments`}
          >
            View all <ArrowRight size={15} aria-hidden />
          </Link>
        </div>
      )}
      {visible.length === 0 && (
        <p className={s.empty}>
          {isTeacher
            ? 'Create an assignment to give your students a lab to work on.'
            : 'Your teacher hasn’t posted any assignments yet.'}
        </p>
      )}
      {visible.map((item) => (
        <Link
          key={item.id}
          className={s.row}
          href={`/assignments/${isTeacher ? 'teacher' : 'student'}/${item.id}`}
        >
          <div>
            <strong>{item.name}</strong>
            <div className={s.meta}>
              <span>
                {item.dueDate ? 'Due ' + dateTime(item.dueDate) : 'No due date'}
              </span>
              <span>{item.totalPoints} pts</span>
              {item.isOpen === false ? (
                <span>Closed</span>
              ) : (
                !active(item) && <span>Past due</span>
              )}
            </div>
          </div>
          <ChevronRight size={18} aria-hidden className={s.muted} />
        </Link>
      ))}
    </section>
  );
}

export function InviteTeacher({ classCode }) {
  const [open, setOpen] = useState(false);
  const [link, setLink] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const email = useRef(null);
  function close() {
    setOpen(false);
    setLink('');
    setError('');
  }
  async function invite(event) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError('');
    const result = await api('/classroom/getAccessToken', 'POST', {
      classCode,
      email: email.current.value.trim(),
    });
    if (result?.success && result.body)
      setLink(
        `${window.location.origin}/groups/invites/${encodeURIComponent(classCode)}/${encodeURIComponent(result.body)}`,
      );
    else setError(failure(result, 'We couldn’t generate the invite link.'));
    setBusy(false);
  }
  return (
    <>
      <button type="button" className={s.action} onClick={() => setOpen(true)}>
        <UserPlus size={17} aria-hidden />
        Invite teacher
      </button>
      {open && (
        <Modal
          title="Invite a co-teacher"
          onClose={close}
          busy={busy}
          initialFocus={email}
        >
          <form className={s.form} onSubmit={invite}>
            <label>
              Teacher’s account email
              <input
                type="email"
                ref={email}
                required
                autoComplete="off"
                onChange={() => {
                  setLink('');
                  setError('');
                }}
                readOnly={busy}
              />
              <small>
                This grants teacher access, including grades. Students should
                use the class code.
              </small>
            </label>
            {error && (
              <p role="alert" className={s.error}>
                {error}
              </p>
            )}
            {link ? (
              <>
                <label>
                  Share this link directly
                  <input
                    value={link}
                    onFocus={(e) => e.target.select()}
                    readOnly
                  />
                </label>
                <div className={s.actionBar}>
                  <CopyButton value={link} label="Copy invite link" />
                  <button className={s.action} type="button" onClick={close}>
                    Done
                  </button>
                </div>
              </>
            ) : (
              <button type="submit" className={s.primary} disabled={busy}>
                {busy ? 'Generating…' : 'Generate invite link'}
              </button>
            )}
          </form>
        </Modal>
      )}
    </>
  );
}

export function memberName(user) {
  const name = [user.firstName, user.lastName].filter(Boolean).join(' ').trim();
  return name.toLowerCase() === 'ctfguide user' ? '' : name;
}

export function People({ classroom, preview = false }) {
  return (
    <section className={s.panel}>
      {preview && (
        <div className={s.panelHead}>
          <h2>People</h2>
          <Link
            className={s.link}
            href={`/groups/${classroom.classCode}/view-all-members`}
          >
            View all <ArrowRight size={15} aria-hidden />
          </Link>
        </div>
      )}
      {['teachers', 'students'].map((role) => {
        const list = classroom[role] || [];
        return (
          <div key={role} className={s.post}>
            <h3>
              {role === 'teachers' ? 'Teachers' : 'Students'}{' '}
              <span className={s.muted}>· {list.length}</span>
            </h3>
            {!list.length && <p className={s.sub}>No {role} yet.</p>}
            {(preview ? list.slice(0, 3) : list).map((user) => {
              const name = memberName(user);
              return (
                <div key={user.username} className={`${s.bar} mt-4`}>
                  <span aria-hidden className={s.avatar}>
                    {(name || user.username || '?')[0].toUpperCase()}
                  </span>
                  <div className="min-w-0 flex-1">
                    {name && <div>{name}</div>}
                    {user.username && (
                      <Link
                        className={s.link}
                        href={`/users/${encodeURIComponent(user.username)}`}
                      >
                        @{user.username}
                      </Link>
                    )}
                  </div>
                </div>
              );
            })}
            {preview && list.length > 3 && (
              <p className={s.sub}>+{list.length - 3} more</p>
            )}
          </div>
        );
      })}
    </section>
  );
}

export function Announcements({ classroom, isTeacher, preview = false }) {
  const [posts, setPosts] = useState(classroom.announcements || []);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const input = useRef(null);
  const sorted = [...posts].sort(
    (a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt),
  );
  const visible = preview ? sorted.slice(0, 3) : sorted;
  const removing = editing?.mode === 'delete';
  function close() {
    setEditing(null);
    setError('');
  }
  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    const message = input.current?.value.trim();
    if (!removing && !message)
      return setError('Write a message before posting.');
    const { id } = editing;
    setBusy(true);
    const result = await api(
      `/classroom/announcements/${id ? id + '/' : ''}${encodeURIComponent(classroom.classCode)}`,
      removing ? 'DELETE' : id ? 'PUT' : 'POST',
      { message, type: 'announcement' },
    );
    setBusy(false);
    if (!result?.success)
      return setError(failure(result, 'We couldn’t save that change.'));
    setPosts((previous) => [
      ...(removing ? [] : [result.body]),
      ...previous.filter((post) => post.id !== id),
    ]);
    close();
  }
  return (
    <section className={s.panel}>
      <div className={s.panelHead}>
        <h2>Announcements</h2>
        {isTeacher && (
          <button className={s.link} onClick={() => setEditing({})}>
            <Plus size={17} aria-hidden />
            New post
          </button>
        )}
      </div>
      {!visible.length && <p className={s.empty}>No announcements yet.</p>}
      {visible.map((post) => (
        <article className={s.post} key={post.id}>
          <div
            className={s.actionBar}
            style={{ margin: 0, padding: 0, border: 0 }}
          >
            <div className={s.meta}>
              <strong>{post.author}</strong>
              <time>{dateTime(post.createdAt)}</time>
            </div>
            {isTeacher && (
              <div>
                <button
                  aria-label="Edit post"
                  className={s.iconButton}
                  onClick={() => setEditing(post)}
                >
                  <Pencil size={16} aria-hidden />
                </button>
                <button
                  aria-label="Delete post"
                  className={s.iconButton}
                  onClick={() => setEditing({ ...post, mode: 'delete' })}
                >
                  <Trash2 size={16} aria-hidden />
                </button>
              </div>
            )}
          </div>
          <p>{post.message}</p>
        </article>
      ))}
      {preview && posts.length > 3 && (
        <Link
          className={s.row}
          href={`/groups/${classroom.classCode}/view-all-announcements`}
        >
          All announcements <ArrowRight size={17} aria-hidden />
        </Link>
      )}
      {editing && (
        <Modal
          title={
            removing
              ? 'Delete this post?'
              : editing.id
                ? 'Edit post'
                : 'New announcement'
          }
          onClose={close}
          busy={busy}
          initialFocus={removing ? undefined : input}
        >
          <form className={s.form} onSubmit={submit}>
            {removing ? (
              <p>
                This will remove the announcement for everyone in the class.
              </p>
            ) : (
              <label>
                Message
                <textarea
                  required
                  ref={input}
                  defaultValue={editing.message || ''}
                  rows={5}
                />
              </label>
            )}
            {error && (
              <p className={s.error} role="alert">
                {error}
              </p>
            )}
            <div className={s.actionBar}>
              <button
                type="button"
                className={s.action}
                disabled={busy}
                onClick={close}
              >
                Cancel
              </button>
              <button
                className={removing ? s.danger : s.primary}
                disabled={busy}
              >
                {removing
                  ? 'Delete post'
                  : editing.id
                    ? 'Save changes'
                    : 'Post announcement'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </section>
  );
}
