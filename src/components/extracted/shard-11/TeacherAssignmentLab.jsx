import TerminalWorkspace from '@/components/terminal/TerminalWorkspace';

export function TeacherAssignmentSidebar({
  isDynamicLab,
  loadingLabStatus,
  flagInput,
  setFlagInput,
  onCheckFlag,
  loading,
  solved,
  hints,
  assignment,
  onShowHint,
}) {
  return (
    <div className="col-span-2">
      {!isDynamicLab && !loadingLabStatus && (
        <div>
          <p className="mt-2 font-semibold text-white">FLAG SUBMISSION</p>
          <hr className="rounded-lg border border-blue-600 bg-neutral-900" />

          <label htmlFor="teacher-flag-input" className="sr-only">
            Flag input
          </label>
          <input
            id="teacher-flag-input"
            placeholder="Think you got the flag? Enter it here!"
            className="mt-4 w-full cursor-pointer rounded-lg border border-neutral-800/50 bg-neutral-800/50 px-4 py-1 text-white hover:bg-neutral-700/10"
            onChange={(e) => setFlagInput(e.target.value)}
            value={flagInput}
          />
          <button
            type="button"
            onClick={onCheckFlag}
            className="mt-3 rounded-lg bg-green-800 px-2 py-1 text-white hover:bg-green-700"
          >
            {loading ? (
              <i className="fas fa-spinner fa-pulse" aria-label="Checking flag" />
            ) : (
              'Check Flag'
            )}
          </button>

          {solved === true ? (
            <i
              className="fa fa-check-circle"
              style={{ color: 'lightgreen', position: 'relative', left: '5px' }}
              aria-hidden="true"
            />
          ) : (
            solved === false && (
              <i
                className="fa fa-times"
                style={{ color: '#D8504D', position: 'relative', left: '5px' }}
                aria-hidden="true"
              />
            )
          )}
        </div>
      )}

      <p className="mt-6 font-semibold text-white">HINTS</p>
      <hr className="rounded-lg border border-blue-600 bg-neutral-900" />
      {hints.map((hint) => (
        <button
          type="button"
          key={hint.id}
          className="mb-2 mt-3 flex w-full justify-between border-l-2 border-yellow-600 bg-[#212121] px-4 text-left text-lg opacity-75 transition-opacity duration-150 hover:opacity-100"
          onClick={() => onShowHint(hint.index)}
          style={{
            cursor: 'pointer',
            width: '100%',
            wordWrap: 'break-word',
          }}
        >
          <span style={{ maxWidth: '90%' }} className="text-sm text-white">
            Hint {hint.index + 1}: {hint.message}
          </span>
          <span className="mt-1 text-sm text-white">
            {assignment?.challenge?.hints?.[hint.index]?.penalty} points
          </span>
        </button>
      ))}
    </div>
  );
}

export function TeacherAssignmentTerminalPane({ challenge }) {
  return (
    <div className="col-span-4 h-[560px] min-w-0 overflow-hidden rounded-md">
      <TerminalWorkspace
        challengeId={challenge?.id}
        challengeTitle={challenge?.title}
        attachments={challenge?.attachments}
      />
    </div>
  );
}
