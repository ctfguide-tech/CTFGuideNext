import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { Eye, Pencil } from 'lucide-react';
import { MarkdownViewer } from '@/components/MarkdownViewer';
import { ChallengeFiles } from '@/components/shared/ChallengeFiles';
import TerminalWorkspace from '@/components/terminal/TerminalWorkspace';
import { api, Crumbs, failure, Notice, Page } from '../ClassroomLayout';
import { dateTime } from '../ClassroomContent';
import ClassroomNav from '../classroomNav';
import s from '../Classroom.module.css';

export function Submissions({ assignment, current }) {
  const [list, setList] = useState(null);
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    api(
      `/submission/getSubmissionsForTeachers/${assignment.classroom.id}/${assignment.id}`,
      'GET',
      null,
      controller.signal,
    ).then((result) => {
      if (!controller.signal.aborted)
        setList(result?.success ? result.body : false);
    });
    return () => controller.abort();
  }, [assignment, revision]);
  return (
    <section className={s.panel}>
      <div className={s.panelHead}>
        <h2>Submissions</h2>
        <Link
          className={s.link}
          href={`/groups/${assignment.classroom.classCode}/gradebook`}
        >
          Gradebook
        </Link>
      </div>
      {list === null ? (
        <p className={s.empty} role="status">
          Loading submissions…
        </p>
      ) : !list ? (
        <Notice retry={() => setRevision((v) => v + 1)}>
          Submissions unavailable.
        </Notice>
      ) : !list.length ? (
        <p className={s.empty}>No submissions yet.</p>
      ) : (
        list.map((item) =>
          item.subId ? (
            <Link
              key={item.subId}
              className={s.row}
              aria-current={
                String(item.subId) === String(current) ? 'page' : undefined
              }
              href={`/assignments/${assignment.id}/submissions/${item.subId}?key=t`}
            >
              <strong>{item.name || item.username}</strong>
              <span className={s.muted}>
                {item.grade == null
                  ? 'Ungraded'
                  : Number(item.grade.toFixed(2)) + '%'}
              </span>
            </Link>
          ) : null,
        )
      )}
    </section>
  );
}

function Assignment({ data, teacherView }) {
  const { body: assignment, isTeacher, isDynamicLab } = data;
  const { classroom, challenge } = assignment;
  const [flag, setFlag] = useState('');
  const [session, setSession] = useState(null);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [hints, setHints] = useState(challenge.hints || []);
  const [busy, setBusy] = useState(false);
  const [submissionId, setSubmissionId] = useState(data.submissionId);
  const [confirm, setConfirm] = useState(false);
  const closed = assignment.isOpen === false;
  const labReady = session?.challengeId === challenge.id && session?.sessionId;
  async function perform(action, hint) {
    if (busy) return;
    setError('');
    setStatus('');
    if (action === 'submit' && !isTeacher && submissionId && !confirm) {
      setConfirm(true);
      return;
    }
    setBusy(true);
    try {
      if (action === 'check') {
        const result = await api('/classroom-assignments/check-flag', 'POST', {
          flag,
          challengeId: challenge.id,
        });
        if (!result?.success)
          setError(failure(result, 'Could not check the flag.'));
        else if (result.body?.solved)
          setStatus(
            isTeacher
              ? 'Correct flag.'
              : 'Correct flag. Submit the assignment to record your result.',
          );
        else setError('Incorrect flag. Try again.');
      } else if (action === 'hint') {
        const result = await api('/challenges/hints-update', 'POST', {
          challengeId: challenge.id,
          hintsUsed: hint.order,
        });
        if (!result?.success || !result.hintMessage)
          setError(failure(result, 'Hint unavailable.'));
        else
          setHints((items) =>
            items.map((item) =>
              item.order === hint.order
                ? { ...item, message: result.hintMessage }
                : item,
            ),
          );
      } else if (!isTeacher) {
        if (isDynamicLab && !labReady)
          return setError('Launch the terminal before submitting this lab.');
        const result = await api(
          '/submission/create/' + encodeURIComponent(classroom.classCode),
          'POST',
          {
            assignmentId: assignment.id,
            keyword: flag,
            terminalIdentifier: labReady || '',
          },
        );
        if (!result?.success)
          setError(failure(result, 'Could not submit the assignment.'));
        else {
          setStatus('Assignment submitted.');
          setSubmissionId(result.submissionId || result.submission?.id);
          setConfirm(false);
        }
      }
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <Crumbs classroom={classroom}>{assignment.name}</Crumbs>
      <ClassroomNav classCode={classroom.classCode} isTeacher={isTeacher} />
      <div className={s.title}>
        <div>
          <h1>{assignment.name}</h1>
          <div className={`${s.meta} mt-2`}>
            <span>
              {assignment.dueDate
                ? 'Due ' + dateTime(assignment.dueDate)
                : 'No due date'}
            </span>
            <span>{assignment.totalPoints} pts</span>
            {assignment.latePenalty > 0 && (
              <span>Late penalty {assignment.latePenalty}%</span>
            )}
            {closed && <span>Closed</span>}
          </div>
        </div>
        {teacherView && (
          <div className={s.tools}>
            <Link
              className={s.action}
              href={`/assignments/student/${assignment.id}?former=teacher`}
            >
              <Eye size={17} aria-hidden />
              View as student
            </Link>
            <Link
              className={s.primary}
              href={`/groups/${classroom.classCode}/edit-assignment/${assignment.id}`}
            >
              <Pencil size={16} aria-hidden />
              Edit assignment
            </Link>
          </div>
        )}
        {isTeacher && !teacherView && (
          <Link
            className={s.action}
            href={`/assignments/teacher/${assignment.id}`}
          >
            Exit student view
          </Link>
        )}
      </div>
      <div className={s.stack}>
        {teacherView && <Submissions assignment={assignment} />}
        <div className="grid min-w-0 items-start gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
          <section className={`${s.panel} ${s.body} ${s.stack}`}>
            {assignment.description && (
              <div>
                <h2 className="mb-3">Instructions</h2>
                <MarkdownViewer content={assignment.description} />
              </div>
            )}
            <div>
              <h2 className="mb-3">{challenge.title || 'Challenge'}</h2>
              <MarkdownViewer content={challenge.content || ''} />
              <ChallengeFiles challenge={challenge} />
            </div>
            {!isDynamicLab && (
              <form
                className={s.form}
                onSubmit={(event) => {
                  event.preventDefault();
                  perform('check');
                }}
              >
                <label>
                  Flag
                  <input
                    id={
                      teacherView ? 'teacher-flag-input' : 'student-flag-input'
                    }
                    value={flag}
                    required
                    readOnly={busy}
                    autoComplete="off"
                    onChange={(event) => {
                      setFlag(event.target.value);
                      setStatus('');
                      setError('');
                      setConfirm(false);
                    }}
                    placeholder="Enter your flag"
                  />
                </label>
                <button className={s.action} disabled={busy || !flag}>
                  Check flag
                </button>
              </form>
            )}
            {hints.map((hint) =>
              hint.message ? (
                <p key={hint.order}>
                  <strong>Hint {hint.order + 1}</strong> · {hint.message}
                </p>
              ) : (
                !isTeacher &&
                !closed && (
                  <button
                    key={hint.order}
                    disabled={busy}
                    type="button"
                    className={s.link}
                    onClick={() => perform('hint', hint)}
                  >
                    Show hint {hint.order + 1}
                    {hint.penalty
                      ? ' (−' + Math.abs(hint.penalty) + ' pts)'
                      : ''}
                  </button>
                )
              ),
            )}
            {error && (
              <p className={s.error} role="alert">
                {error}
              </p>
            )}
            {status && (
              <p className={s.success} role="status">
                {status}
              </p>
            )}
            {!isTeacher && !closed && (
              <>
                {confirm && (
                  <p className={s.muted}>
                    Resubmitting replaces your previous work and updates the
                    submission time.
                  </p>
                )}
                <div className={s.tools}>
                  {confirm && (
                    <button
                      className={s.action}
                      disabled={busy}
                      onClick={() => setConfirm(false)}
                    >
                      Cancel
                    </button>
                  )}
                  <button
                    className={s.primary}
                    disabled={busy || (!isDynamicLab && !flag)}
                    onClick={() => perform('submit')}
                  >
                    {submissionId
                      ? confirm
                        ? 'Confirm resubmission'
                        : 'Resubmit'
                      : 'Submit assignment'}
                  </button>
                </div>
              </>
            )}
            {!isTeacher && submissionId && (
              <Link
                className={s.link}
                href={`/assignments/${assignment.id}/submissions/${submissionId}`}
              >
                View my submission
              </Link>
            )}
          </section>
          <div className={s.stack}>
            <p className={s.muted}>
              Use the terminal only for this lab. Your session may be recorded
              and reviewed by your teacher or an automated grader.
            </p>
            <div className="h-[min(560px,72dvh)] min-w-0 overflow-hidden rounded-xl border border-neutral-700 bg-black">
              <TerminalWorkspace
                challengeId={challenge.id}
                challengeTitle={challenge.title}
                attachments={challenge.attachments}
                onSessionChange={setSession}
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default function AssignmentView({ teacherView = false }) {
  const {
    query: { code },
  } = useRouter();
  const [result, setResult] = useState(null);
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    if (!code) return;
    const controller = new AbortController();
    api(
      `/classroom-assignments/fetch-assignment-${teacherView ? 'teacher' : 'student'}/${encodeURIComponent(code)}`,
      'GET',
      null,
      controller.signal,
    ).then((data) => {
      if (!controller.signal.aborted)
        setResult({ code, revision, teacherView, data });
    });
    return () => controller.abort();
  }, [code, teacherView, revision]);
  const ready =
    result &&
    result.code === code &&
    result.teacherView === teacherView &&
    result.revision === revision;
  const data = ready && result.data;
  return (
    <Page title={data?.body?.name || 'Assignment'}>
      {!ready ? (
        <Notice>Loading assignment…</Notice>
      ) : !data?.success ||
        !data.body?.challenge ||
        (teacherView && !data.isTeacher) ? (
        <>
          <Crumbs>Assignment</Crumbs>
          <Notice retry={() => setRevision((v) => v + 1)}>
            {failure(
              data,
              'Unable to open this assignment. Check that you have access to the classroom.',
            )}
          </Notice>
        </>
      ) : (
        <Assignment key={code} data={data} teacherView={teacherView} />
      )}
    </Page>
  );
}
