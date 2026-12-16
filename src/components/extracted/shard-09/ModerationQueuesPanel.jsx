import { formatUtcDateTime, safeJsonParse } from '@/utils/formatters';

const SEVERITY_ROW_CLASSES = {
  HIGH: 'bg-red-900/20',
  MEDIUM: 'bg-yellow-900/20',
  LOW: 'bg-blue-900/20',
};

const SEVERITY_BADGE_CLASSES = {
  HIGH: 'bg-red-600 text-white',
  MEDIUM: 'bg-yellow-600 text-white',
  LOW: 'bg-blue-600 text-white',
};

export function ModerationQueuesPanel({
  pendingChallenges,
  selectedChallenges,
  selectedChallengeSet,
  onSelectChallenge,
  onOpenChallenge,
  onDeleteBulk,
  reports,
  onOpenReport,
}) {
  return (
    <div className="grid grid-cols-2 mt-4 gap-x-5 border border-neutral-700 px-4 py-4">
      <div className="text-white text-xl">
        <h2>Challenges Pending Approval</h2>
        {selectedChallenges.length > 0 && (
          <button
            type="button"
            className="ml-auto px-2 py-1 bg-red-600 text-sm text-white mt-2"
            onClick={onDeleteBulk}
          >
            <i className="fa fa-trash mr-2" aria-hidden="true" />
            Delete Selected
          </button>
        )}
        <div className="mt-2">
          {pendingChallenges && pendingChallenges.length > 0 ? (
            pendingChallenges.map((challenge) => (
              <div
                key={challenge.id}
                className="bg-neutral-800 w-full mb-2 border border-neutral-700 hover:bg-neutral-700/50 px-2 py-1 flex items-center text-sm"
              >
                <input
                  id={`select-challenge-${challenge.id}`}
                  type="checkbox"
                  aria-label={`Select ${challenge.title}`}
                  checked={selectedChallengeSet.has(challenge.id)}
                  onChange={() => onSelectChallenge(challenge.id)}
                />
                <button
                  type="button"
                  onClick={() => onOpenChallenge(challenge.id)}
                  className="flex flex-grow items-center text-left cursor-pointer focus:outline-none"
                >
                  <span className="flex-grow text-lg text-left ml-4 font-medium">
                    {challenge.title}
                  </span>
                  <span className="ml-auto text-right">
                    <span className="block text-sm">
                      Submitted by <span className="font-bold">{challenge.creator}</span>
                    </span>
                    <span className="block text-sm">
                      {formatUtcDateTime(challenge.createdAt)}
                    </span>
                  </span>
                </button>
              </div>
            ))
          ) : (
            <p className="text-red-500">Nothing to show</p>
          )}
        </div>
      </div>

      <div className="text-white text-xl">
        <h2>Submitted Reports</h2>
        <div className="mt-2">
          {reports && reports.length > 0 ? (
            reports.map((report) => {
              const metadata =
                typeof report.metadata === 'string'
                  ? safeJsonParse(report.metadata, {})
                  : report.metadata || {};
              const severity = metadata?.severity;
              const rowBgClass = SEVERITY_ROW_CLASSES[severity] || 'bg-neutral-800';
              const badgeClass =
                SEVERITY_BADGE_CLASSES[severity] || 'bg-neutral-600 text-white';

              return (
                <button
                  key={report.id}
                  type="button"
                  className={`w-full mb-2 border focus:bg-blue-900 focus:border-blue-500 border-neutral-700 hover:bg-neutral-700/50 cursor-pointer px-2 py-1 flex items-center text-sm text-left ${rowBgClass}`}
                  onClick={() => onOpenReport(report)}
                >
                  <div className="flex-grow">
                    <span className="text-sm text-left ml-4 block">
                      {report.type} REPORT
                      {severity && (
                        <span className={`ml-2 px-2 py-0.5 rounded text-xs ${badgeClass}`}>
                          {severity}
                        </span>
                      )}
                    </span>
                  </div>
                  <div className="ml-auto text-right">
                    <p className="text-sm">
                      Reported by <span className="font-bold">{report.userId}</span>
                    </p>
                    <p className="text-sm">{formatUtcDateTime(report.createdAt)}</p>
                  </div>
                </button>
              );
            })
          ) : (
            <p className="text-red-500">No reports to show</p>
          )}
        </div>
      </div>
    </div>
  );
}
