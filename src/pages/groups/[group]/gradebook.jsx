import Link from 'next/link';
import { useEffect, useState } from 'react';
import {
  api,
  ClassroomPage,
  failure,
  Modal,
  Notice,
} from '@/components/groups/ClassroomLayout';
import { NewAssignment } from '@/components/groups/ClassroomContent';
import s from '@/components/groups/Classroom.module.css';

function score(grade) {
  return Number(grade.toFixed(2));
}

function Gradebook({ classroom, isTeacher }) {
  const { classCode, assignments = [] } = classroom;
  const [rows, setRows] = useState(null);
  const [revision, setRevision] = useState(0);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  function refresh() {
    setRows(null);
    setRevision((r) => r + 1);
  }
  useEffect(() => {
    const controller = new AbortController();
    const path = isTeacher
      ? 'getStudentsSubmissionsFinalGrades/' + classroom.id
      : 'student-finalgrade/' + encodeURIComponent(classCode);
    api(
      '/submission/' + path,
      'POST',
      { timezone: Intl.DateTimeFormat().resolvedOptions().timeZone },
      controller.signal,
    ).then((result) => {
      if (controller.signal.aborted) return;
      const grades = isTeacher
        ? result?.rows || result?.body
        : [result?.row || result?.body];
      setRows(
        result?.success && Array.isArray(grades) && grades.every(Boolean)
          ? grades
          : false,
      );
    });
    return () => controller.abort();
  }, [classCode, classroom.id, isTeacher, revision]);
  async function save(event) {
    event.preventDefault();
    if (busy) return;
    const grade = Number(new FormData(event.currentTarget).get('grade'));
    setBusy(true);
    const result = await api('/submission/update-student-grade', 'PUT', {
      uid: editing.uid,
      assignmentId: editing.assignment.id,
      newGrade: (grade / editing.total) * 100,
    });
    setBusy(false);
    if (!result?.success)
      return setError(failure(result, 'Could not save this grade.'));
    setEditing(null);
    refresh();
  }
  function cell(row, assignment) {
    const data = row.grades?.[assignment.id] || row[assignment.name];
    if (!data) return <span className={s.muted}>—</span>;
    const total = data.total ?? assignment.totalPoints;
    const submitted =
      data.submissionId || (data.grade != null && data.grade >= 0);
    const label =
      data.grade === -1
        ? 'Missing'
        : data.grade == null
          ? submitted
            ? 'Ungraded'
            : 'Not submitted'
          : `${score(data.grade)}/${total}`;
    const review =
      data.submissionId &&
      `/assignments/${assignment.id}/submissions/${data.submissionId}${isTeacher ? '?key=t' : ''}`;
    return (
      <div>
        {isTeacher && submitted && total > 0 ? (
          <button
            className={s.link}
            aria-label={`Edit grade for ${row.name} on ${assignment.name}: ${label}`}
            onClick={() => {
              setError('');
              setEditing({
                assignment,
                uid: row.uid || data.uid,
                total,
                grade: data.grade,
                name: row.name,
                review,
              });
            }}
          >
            {label}
          </button>
        ) : review ? (
          <Link href={review} className={s.link}>
            {label}
          </Link>
        ) : (
          label
        )}
        {data.late && submitted && <div className={s.muted}>Late</div>}
      </div>
    );
  }
  const final = (row) =>
    Number.isFinite(row.finalGrade) ? score(row.finalGrade) + '%' : '—';
  return (
    <>
      <div className={s.title}>
        <div>
          <h1>{isTeacher ? 'Gradebook' : 'My grades'}</h1>
          {isTeacher && assignments.length > 0 && (
            <p className={s.sub}>
              Select a submitted grade to review or update it.
            </p>
          )}
          {!isTeacher && rows?.[0] && (
            <p className={s.sub}>
              Course grade <strong>{final(rows[0])}</strong>
            </p>
          )}
        </div>
        {isTeacher && <NewAssignment classCode={classCode} />}
      </div>
      {!assignments.length ? (
        <Notice>No assignments to grade yet.</Notice>
      ) : rows === null ? (
        <Notice>Loading grades…</Notice>
      ) : !rows ? (
        <Notice retry={refresh}>We couldn’t load grades.</Notice>
      ) : !rows.length ? (
        <Notice>No students enrolled yet.</Notice>
      ) : isTeacher ? (
        <div className={s.tableWrap}>
          <table className={s.table} aria-label="Course grades">
            <thead>
              <tr>
                <th scope="col">Student</th>
                {assignments.map((a) => (
                  <th scope="col" key={a.id}>
                    <Link
                      className={s.link}
                      href={`/assignments/teacher/${a.id}`}
                    >
                      {a.name}
                    </Link>
                  </th>
                ))}
                <th scope="col">Final grade</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, index) => (
                <tr key={row.uid || index}>
                  <td>{row.name}</td>
                  {assignments.map((a) => (
                    <td key={a.id}>{cell(row, a)}</td>
                  ))}
                  <td>{final(row)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <section className={s.panel}>
          {assignments.map((a) => (
            <div className={s.row} key={a.id}>
              <Link className={s.link} href={`/assignments/student/${a.id}`}>
                {a.name}
              </Link>
              {cell(rows[0], a)}
            </div>
          ))}
        </section>
      )}
      {editing && (
        <Modal title="Edit grade" busy={busy} onClose={() => setEditing(null)}>
          <form className={s.form} onSubmit={save}>
            <p>
              {editing.name} · {editing.assignment.name}
            </p>
            {editing.review && (
              <Link className={s.link} href={editing.review}>
                View submission
              </Link>
            )}
            <label>
              Points out of {editing.total}
              <input
                name="grade"
                type="number"
                min={0}
                max={editing.total}
                step="any"
                required
                defaultValue={editing.grade ?? ''}
              />
              <small>Enter the final score, including any late penalty.</small>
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
                onClick={() => setEditing(null)}
              >
                Cancel
              </button>
              <button className={s.primary} disabled={busy}>
                Save grade
              </button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
export default function Grades() {
  return (
    <ClassroomPage title="Grades">
      {(props) => <Gradebook {...props} />}
    </ClassroomPage>
  );
}
