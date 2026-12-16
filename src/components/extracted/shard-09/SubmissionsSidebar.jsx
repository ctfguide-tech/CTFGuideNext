import Link from 'next/link';

export function SubmissionsSidebar({ isLoading, submissions, assignmentId }) {
  return (
    <div className="col-span-1 mx-auto w-full">
      {isLoading ? (
        <div>
          <i
            className="fas fa-spinner fa-spin text-white text-3xl mx-auto text-center w-full mt-20"
            aria-hidden="true"
          />
          <p className="text-white text-lg text-center mx-auto">Fetching submissions...</p>
        </div>
      ) : (
        submissions.length === 0 && (
          <div style={{ color: 'white' }}>
            No students have completed this assignment yet.
          </div>
        )
      )}
      {submissions.map((item) => (
        <Link
          key={item.subId || item.name}
          href={`/assignments/${assignmentId}/submissions/${item.subId}?key=t`}
          className="block cursor-pointer rounded-lg bg-neutral-800 px-4 py-3 mb-2 text-white hover:bg-neutral-800/40"
        >
          <div className="flex items-center">
            <span>{item.name}</span>
            <span className="ml-auto">
              {item.submitted ? (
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
          </div>
        </Link>
      ))}
    </div>
  );
}
