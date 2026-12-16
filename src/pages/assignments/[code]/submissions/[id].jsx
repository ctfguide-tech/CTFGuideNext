import Link from 'next/link';
import {
  useRecording,
  useSubmissionViewer,
} from '@/components/extracted/shard-09/useSubmissionViewer';
import { KanaTimeline } from '@/components/extracted/shard-09/KanaTimeline';
import { Crumbs, Page, Notice } from '@/components/groups/ClassroomLayout';
import { dateTime, memberName } from '@/components/groups/ClassroomContent';
import ClassroomNav from '@/components/groups/classroomNav';
import { Submissions } from '@/components/groups/assignments/AssignmentView';
import s from '@/components/groups/Classroom.module.css';

function Recording({ submission }) {
  const { container, state, events, load, seek } = useRecording(submission);
  return (
    <section className={`${s.panel} ${s.body} ${s.stack}`}>
      <h2>Session recording</h2>
      {state === 'idle' && (
        <button className={s.link} onClick={load}>
          Load recording
        </button>
      )}
      {state === 'loading' && <p role="status">Looking for this session…</p>}
      {state === 'error' && (
        <Notice retry={load}>This recording is unavailable.</Notice>
      )}
      <div
        className="min-w-0 overflow-hidden"
        ref={container}
        hidden={state !== 'ready'}
      />
      {events.length > 0 && <KanaTimeline kanaLog={events} onSeek={seek} />}
    </section>
  );
}

export default function SubmissionReview() {
  const { assignment, submission, loading, retry, isTeacher } =
    useSubmissionViewer();
  const hintsUsed = submission?.hintsUsed?.length ?? 0;
  const name =
    submission && (memberName(submission.user) || submission.user.username);
  return (
    <Page title="Submission review">
      {loading ? (
        <Notice>Loading submission…</Notice>
      ) : !submission ? (
        <>
          <Crumbs>Submission</Crumbs>
          <Notice retry={retry}>This submission is unavailable.</Notice>
        </>
      ) : (
        <>
          <Crumbs classroom={assignment.classroom}>Submission</Crumbs>
          <ClassroomNav
            classCode={assignment.classroom.classCode}
            isTeacher={isTeacher}
          />
          <div className={s.title}>
            <div>
              <h1>{assignment.name}</h1>
              <p className={s.sub}>
                {name} · {dateTime(submission.createdAt)}
                {submission.isLate ? ' · Late' : ''}
              </p>
            </div>
            <Link
              className={s.action}
              href={`/assignments/${isTeacher ? 'teacher' : 'student'}/${assignment.id}`}
            >
              Back to assignment
            </Link>
          </div>
          <div className={isTeacher ? s.columns : s.stack}>
            <div className={s.stack}>
              <section className={s.panel}>
                <div className={s.panelHead}>
                  <h2>Grade</h2>
                  <strong className="text-xl">
                    {submission.grade == null
                      ? 'Ungraded'
                      : Number(submission.grade.toFixed(2)) + '%'}
                  </strong>
                </div>
                <div className={s.row}>
                  <span>
                    {hintsUsed} {hintsUsed === 1 ? 'hint' : 'hints'} used
                  </span>
                  <Link
                    className={s.link}
                    href={`/groups/${assignment.classroom.classCode}/${isTeacher ? 'gradebook' : 'student-gradebook'}`}
                  >
                    {isTeacher ? 'Edit in gradebook' : 'My grades'}
                  </Link>
                </div>
              </section>
              <Recording key={submission.id} submission={submission} />
            </div>
            {isTeacher && (
              <Submissions assignment={assignment} current={submission.id} />
            )}
          </div>
        </>
      )}
    </Page>
  );
}
