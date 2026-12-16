import Link from 'next/link';
import { formatUtcDateTime } from '@/utils/formatters';

export function SubmissionHeaderBanner({ submission, assignment, role }) {
  const formattedDate = formatUtcDateTime(submission?.createdAt);

  return (
    <div className="w-full bg-gradient-to-r from-blue-800 via-blue-900 to-blue-800 px-4 py-4">
      <div className="mx-auto px-2">
        <div className="flex">
          <div>
            <h1 className="text-3xl font-semibold text-white">
              {submission && assignment ? (
                <span>
                  {submission.user.firstName} {submission.user.lastName}&apos;s Submission
                </span>
              ) : (
                <span>... Submission</span>
              )}
            </h1>

            <p className="text-white mb-4">Submitted at {formattedDate}</p>

            {assignment && (
              <Link
                href={`/assignments/${role ? 'teacher' : 'student'}/${assignment.id}`}
                className="text-blue-600 mt-4 px-3 py-1 font-semibold bg-white text-center rounded-lg hover:text-blue-600 hover:bg-gray-100 cursor-pointer inline-block"
              >
                Back to Assignment View
              </Link>
            )}
          </div>
          <div className="ml-auto">
            <div className="rounded-md bg-white px-3 py-1 text-center gap-y-0">
              <p className="text-4xl font-bold text-blue-600 text-center mb-0 pb-0">
                {submission ? submission.grade : '00'}%
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
