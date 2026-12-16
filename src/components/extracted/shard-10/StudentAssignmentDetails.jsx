import { ChallengeFiles } from '@/components/shared/ChallengeFiles';
import { MarkdownViewer } from '@/components/MarkdownViewer';
import { formatUtcDateTime } from '@/utils/formatters';

const HINT_KEYS = ['student-hint-1', 'student-hint-2', 'student-hint-3'];

export function StudentAssignmentDetails({
  assignment,
  challenge,
  loading,
  loadingLabStatus,
  isDynamicLab,
  submitted,
  submissionId,
  flagInput,
  setFlagInput,
  solved,
  hints,
  onBack,
  onSubmitAssignment,
  onCheckFlag,
  onShowHint,
  onRouteToSubmission,
}) {
  const showFlagForm = !loadingLabStatus && !isDynamicLab;

  return (
    <div id="1" className="h-100 resize-x overflow-scroll px-8 py-4">
      <div className="flex">
        <div>
          <h1 className="text-2xl font-bold text-white">{assignment?.name}</h1>
          <p className="text-white">
            Due Date: {assignment ? formatUtcDateTime(assignment.dueDate) : ''}
          </p>
        </div>

        <div className="ml-auto">
          <button
            type="button"
            onClick={onBack}
            className="mr-4 cursor-pointer text-neutral-200 hover:text-neutral-100"
          >
            <i className="fas fa-long-arrow-alt-left" aria-hidden="true" /> Return Home
          </button>
          {assignment?.isOpen && (
            <button
              type="button"
              onClick={onSubmitAssignment}
              className="mt-3 rounded-lg bg-blue-700 px-3 py-2 text-white hover:bg-blue-800"
              disabled={loading}
            >
              {submitted || submissionId !== null ? 'Resubmit' : 'Submit Assignment'}
            </button>
          )}
        </div>
      </div>

      <h2 className="mt-4 text-xl font-semibold text-white">Assignment Description</h2>
      <hr className="mb-3 rounded-lg border border-blue-600 bg-neutral-900" />
      <MarkdownViewer className="text-white" content={assignment?.description} />

      <h2 className="mt-4 text-xl font-semibold text-white">Challenge Description</h2>
      <hr className="mb-3 rounded-lg border border-blue-600 bg-neutral-900" />
      <MarkdownViewer className="text-white" content={challenge?.content} />
      <ChallengeFiles challenge={challenge} />

      <h2 className="mt-4 text-xl font-semibold text-white">
        {showFlagForm ? 'Submission Area' : 'Dynamic Lab'}
      </h2>
      <div className="w-1/2 rounded-lg bg-neutral-800 px-4 py-3">
        {showFlagForm && (
          <div>
            <p className="mt-2 font-semibold text-white">FLAG SUBMISSION</p>
            <hr className="rounded-lg border border-blue-600 bg-neutral-900" />

            <label htmlFor="student-flag-input" className="sr-only">
              Flag Submission
            </label>
            <input
              id="student-flag-input"
              placeholder="Think you got the flag? Enter it here!"
              className="mt-4 w-full cursor-pointer rounded-lg border border-neutral-700/50 bg-neutral-900 px-4 py-1 text-white hover:bg-neutral-700/10"
              onChange={(e) => setFlagInput(e.target.value)}
              value={flagInput}
            />
            <button
              type="button"
              disabled={loading}
              onClick={onCheckFlag}
              style={{ width: '130px' }}
              className="mt-3 rounded-lg bg-green-800 px-2 py-1 text-white hover:bg-green-700"
            >
              {loading ? <i className="fas fa-spinner fa-pulse" aria-hidden="true" /> : 'Check Flag'}
            </button>

            {solved === true && (
              <i
                className="fa fa-check-circle"
                style={{ color: 'lightgreen', position: 'relative', left: '5px' }}
                aria-hidden="true"
              />
            )}
            {solved === false && (
              <i
                className="fa fa-times"
                style={{ color: '#D8504D', position: 'relative', left: '5px' }}
                aria-hidden="true"
              />
            )}
          </div>
        )}

        <p className="mt-6 font-semibold text-white">HINTS</p>
        <hr className="rounded-lg border border-blue-600 bg-neutral-900" />
        {hints.map((hint, idx) => (
          <button
            key={HINT_KEYS[idx]}
            type="button"
            className="mb-2 mt-3 flex w-full cursor-pointer justify-between break-words border-l-2 border-yellow-600 bg-[#212121] px-4 text-left text-lg opacity-75 transition-opacity duration-150 hover:opacity-100"
            onClick={() => onShowHint(idx)}
          >
            <span style={{ maxWidth: '90%' }} className="text-sm text-white">
              Hint {idx + 1}: {hint.message}
            </span>
            <span className="mt-1 text-sm text-white">
              {assignment?.challenge?.hints?.[idx]?.penalty} points
            </span>
          </button>
        ))}
      </div>

      {submissionId && (
        <button
          type="button"
          className="mt-3 rounded-lg bg-blue-700 px-3 py-2 text-white hover:bg-blue-800"
          onClick={() => onRouteToSubmission(submissionId)}
        >
          View My Submission
        </button>
      )}
    </div>
  );
}
