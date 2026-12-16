import Link from 'next/link';
import { ChallengeFiles } from '@/components/shared/ChallengeFiles';
import { MarkdownViewer } from '@/components/MarkdownViewer';
import { formatUtcDateTime } from '@/utils/formatters';

export function TeacherAssignmentHeader({ assignment }) {
  const studentHref = assignment
    ? `/assignments/student/${assignment.id}?former=teacher`
    : '#';
  const editHref =
    assignment && assignment.classroom
      ? `/groups/${assignment.classroom.classCode}/edit-assignment/${assignment.id}`
      : '#';

  return (
    <div className="w-full px-10 py-4">
      <div className="mx-auto">
        <div className="flex items-center justify-center text-white">
          <div>
            <h1 className="text-3xl font-semibold text-white">
              {assignment ? assignment.name : ''}{' '}
            </h1>
            Due Date: {assignment ? formatUtcDateTime(assignment.dueDate, '') : ''}{' '}
          </div>
          <div className="ml-auto flex items-center">
            <Link
              href={studentHref}
              className="cursor-pointer rounded-lg bg-white px-4 py-1 font-semibold text-neutral-600 hover:bg-slate-100"
            >
              <i className="far fa-eye mr-1" aria-hidden="true" />
              View as Student
            </Link>

            <Link
              href={editHref}
              className="ml-2 cursor-pointer rounded-lg border border-white px-4 py-1 font-semibold text-white hover:bg-neutral-800"
            >
              <i className="far fa-edit mr-1" aria-hidden="true" />
              Edit Assignment
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export function TeacherAssignmentDetails({
  assignment,
  challenge,
  isCodeVisible,
  onToggleCode,
  isMinimized,
  onToggleMinimized,
  submissions,
  onSelectSubmission,
}) {
  return (
    <>
      <div>
        <p className="mt-12 font-semibold text-white">ASSIGNMENT DESCRIPTION</p>
        <hr className="rounded-lg border border-blue-600 bg-neutral-900" />
        <MarkdownViewer
          className="text-white"
          content={assignment ? assignment.description : ''}
        />
      </div>

      <div>
        <div className="mt-12 flex">
          <p className="font-semibold text-white">CHALLENGE DESCRIPTION</p>
          <div className="ml-auto">
            <button
              type="button"
              className="text-sm text-white"
              onClick={onToggleCode}
            >
              {isCodeVisible ? 'Hide Description' : 'Show Description'}
            </button>
          </div>
        </div>

        <hr className="rounded-lg border border-blue-600 bg-neutral-900" />

        <div>
          {isCodeVisible && (
            <MarkdownViewer
              className="text-white"
              content={challenge ? challenge.content : ''}
            />
          )}
          <ChallengeFiles challenge={challenge} />
        </div>
      </div>

      <div>
        <div className="mt-12 flex">
          <p className="font-semibold text-white">STUDENT SUBMISSIONS</p>
          <div className="ml-auto">
            <button
              type="button"
              className="text-sm text-white"
              onClick={onToggleMinimized}
            >
              {isMinimized ? 'Show Submissions' : 'Hide Submissions'}
            </button>
          </div>
        </div>

        <hr className="rounded-lg border border-blue-600 bg-neutral-900" />

        <div className="mt-4 grid w-full grid-cols-1 gap-x-2">
          {!isMinimized && (
            <>
              {submissions.length === 0 && (
                <div style={{ color: 'white' }}>
                  No students have completed this assignment yet.
                </div>
              )}
              {submissions.map((submission) => (
                <button
                  type="button"
                  key={submission.subId || submission.name}
                  className="mb-2 w-full cursor-pointer rounded-lg bg-neutral-800 px-4 py-3 text-left text-white hover:bg-neutral-800/40"
                  onClick={() => onSelectSubmission(submission.subId)}
                >
                  <span className="flex items-center justify-between font-semibold">
                    <span>{submission.name}</span>
                    {submission.submitted ? (
                      <i
                        title="Completed!"
                        className="fas fa-check text-green-500"
                        aria-label="Completed"
                      />
                    ) : (
                      <i
                        title="Incomplete!"
                        className="fas fa-clock text-red-400"
                        aria-label="Incomplete"
                      />
                    )}
                  </span>
                </button>
              ))}
            </>
          )}
        </div>
      </div>
    </>
  );
}
