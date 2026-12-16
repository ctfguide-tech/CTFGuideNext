import Link from 'next/link';
import { useRouter } from 'next/router';
import { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  ChevronRight,
  GraduationCap,
  LogIn,
  Plus,
  Presentation,
  Users,
} from 'lucide-react';
import {
  api,
  failure,
  Modal,
  Notice,
  Page,
} from '@/components/groups/ClassroomLayout';
import s from '@/components/groups/Classroom.module.css';

function JoinClass({ close }) {
  const router = useRouter();
  const input = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function join(event) {
    event.preventDefault();
    const classCode = input.current.value.trim();
    if (!classCode || busy)
      return setError('Enter the class code your teacher shared.');
    setBusy(true);
    const response = await api('/classroom/join', 'POST', {
      classCode,
      isTeacher: false,
    });
    if (response?.success) {
      await router.push(
        `/groups/${encodeURIComponent(response.body?.classCode || classCode)}/home`,
      );
    } else {
      setError(
        failure(
          response,
          'Could not join this classroom. Check the code and try again.',
        ),
      );
    }
    setBusy(false);
  }
  return (
    <Modal
      title="Join a class"
      onClose={close}
      initialFocus={input}
      busy={busy}
    >
      <form onSubmit={join} className={s.form}>
        <label htmlFor="joinCode">
          Class code
          <input
            type="text"
            id="joinCode"
            ref={input}
            placeholder="Enter class code"
            required
            autoCapitalize="none"
            autoCorrect="off"
            autoComplete="off"
            spellCheck="false"
            onChange={() => setError('')}
          />
          <small>Enter the code exactly as your teacher shared it.</small>
        </label>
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
          <button className={s.primary} disabled={busy}>
            {busy ? 'Joining…' : 'Join class'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

function ClassList({ items, teaching }) {
  if (!items.length) return null;
  const Icon = teaching ? Presentation : GraduationCap;
  return (
    <section className={s.section}>
      <h2 className={s.heading}>
        {teaching ? 'Teaching' : 'Enrolled'} <span>{items.length}</span>
      </h2>
      <div className={s.cards}>
        {items.map((item) => {
          const count = item.students?.length ?? item._count?.students;
          const teachers = item.teachers
            ?.map((t) => t.username)
            .filter(Boolean)
            .join(', ');
          return (
            <Link
              className={s.card}
              key={item.classCode}
              href={`/groups/${encodeURIComponent(item.classCode)}/home`}
            >
              <div className={s.bar}>
                <span className={s.icon} data-student={!teaching || undefined}>
                  <Icon size={23} aria-hidden />
                </span>
                <h3 className="min-w-0 flex-1">{item.name}</h3>
                <ChevronRight className={s.muted} size={19} aria-hidden />
              </div>
              {item.description && (
                <p className={`${s.muted} line-clamp-2`}>{item.description}</p>
              )}
              <div className={s.meta}>
                {count !== undefined && (
                  <span>
                    <Users size={15} aria-hidden />
                    {count} {count === 1 ? 'student' : 'students'}
                  </span>
                )}
                {teaching ? (
                  <span>
                    {item.open === false
                      ? 'Enrollment closed'
                      : `Code ${item.classCode}`}
                  </span>
                ) : (
                  teachers && <span>With {teachers}</span>
                )}
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

export default function Groups() {
  const [joining, setJoining] = useState(false);
  const [classes, setClasses] = useState(null);
  const [revision, setRevision] = useState(0);
  const [search, setSearch] = useState('');
  useEffect(() => {
    const controller = new AbortController();
    api('/classroom/all-classrooms', 'GET', null, controller.signal).then(
      (data) => {
        if (!controller.signal.aborted)
          setClasses(
            data?.success
              ? { teacher: data.teacher || [], student: data.student || [] }
              : false,
          );
      },
    );
    return () => controller.abort();
  }, [revision]);
  const query = search.trim().toLowerCase();
  const matches = (item) =>
    [item.name, item.classCode, item.description].some((value) =>
      value?.toLowerCase().includes(query),
    );
  const teacher = classes?.teacher?.filter(matches) || [];
  const student = classes?.student?.filter(matches) || [];
  const empty = classes && !classes.teacher.length && !classes.student.length;
  const actions = (
    <div className={s.tools}>
      <button
        type="button"
        className={s.action}
        onClick={() => setJoining(true)}
      >
        <LogIn size={17} aria-hidden />
        Join class
      </button>
      <Link className={s.primary} href="/groups/create">
        <Plus size={18} aria-hidden />
        Create class
      </Link>
    </div>
  );
  return (
    <Page title="Classrooms">
      <div className={s.title}>
        <div>
          <h1>Classrooms</h1>
          <p className={s.sub}>Your courses, assignments, and grades.</p>
        </div>
        {!empty && actions}
      </div>
      {classes === null ? (
        <Notice>Loading classrooms…</Notice>
      ) : classes === false ? (
        <Notice
          retry={() => {
            setClasses(null);
            setRevision((v) => v + 1);
          }}
        >
          We couldn’t load your classrooms.
        </Notice>
      ) : empty ? (
        <section className={`${s.panel} ${s.empty}`}>
          <BookOpen size={32} strokeWidth={1.6} aria-hidden />
          <h2>Start your first class</h2>
          <p>
            Join with a code from your teacher or create a classroom for your
            students.
          </p>
          {actions}
        </section>
      ) : (
        <>
          {classes.teacher.length + classes.student.length > 3 && (
            <div className={s.toolbar}>
              <input
                type="search"
                className={s.search}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Search classrooms"
                placeholder="Search classrooms"
              />
            </div>
          )}
          <ClassList items={teacher} teaching />
          <ClassList items={student} />
          {!teacher.length && !student.length && (
            <div className={s.notice}>
              No matching classrooms.{' '}
              <button className={s.link} onClick={() => setSearch('')}>
                Clear search
              </button>
            </div>
          )}
        </>
      )}
      {joining && <JoinClass close={() => setJoining(false)} />}
    </Page>
  );
}
