import { toast } from 'react-toastify';

function getColorForTime(minutes) {
  if (minutes >= 40) return 'text-green-400';
  if (minutes >= 10) return 'text-yellow-400';
  return 'text-red-400';
}

function copyCredential(value) {
  navigator.clipboard.writeText(value);
  toast.success('Copied to clipboard!', {
    position: 'bottom-right',
    autoClose: 5000,
    hideProgressBar: false,
    closeOnClick: true,
    pauseOnHover: true,
    draggable: true,
    progress: undefined,
    theme: 'dark',
  });
}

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

export function TeacherAssignmentTerminalPane({
  userName,
  password,
  minutesRemaining,
  foundTerminal,
  challenge,
  fetchingTerminal,
  loadingMessage,
  terminalUrl,
  onLaunchTerminal,
}) {
  return (
    <div className="col-span-4">
      <div className="mx-auto h-full bg-black px-4 pb-60">
        {userName && (
          <div className="hint mb-2 py-4 text-gray-400">
            <span className="font-semibold text-white">
              Login as{' '}
              <button
                type="button"
                id="uname"
                onClick={() => copyCredential(userName)}
                className="cursor-pointer text-yellow-400 hover:underline"
              >
                {userName}
              </button>{' '}
              using the password{' '}
              <button
                type="button"
                id="upass"
                onClick={() => copyCredential(password)}
                className="cursor-pointer text-yellow-400 hover:underline"
              >
                {password}
              </button>
            </span>

            {minutesRemaining !== -1 && (
              <div className="float-right ml-auto flex cursor-pointer">
                <span className="text-gray-300 hover:bg-black">
                  Container will stop in: &nbsp;
                  <span className={`font-semibold ${getColorForTime(minutesRemaining)}`}>
                    {minutesRemaining} minutes
                  </span>
                </span>
              </div>
            )}
          </div>
        )}

        {!foundTerminal && (
          <div>
            <br />
            <br />
          </div>
        )}

        <div className="hidden bg-red-900 py-4 pb-10 text-center text-white">
          <i className="fas fa-handshake-slash text-5xl" aria-hidden="true" />
          <h2 className="text-2xl font-bold">Client Disconnection</h2>
          <p className="px-4 text-2xl">
            CTFGuide isn&apos;t able to communicate with your terminal correctly. Your session
            has been reset, please reload the page.
          </p>
        </div>

        {!foundTerminal && (
          <div className="mx-auto text-center">
            {challenge && !fetchingTerminal && (
              <button
                type="button"
                className="cursor-pointer rounded-lg bg-green-800 px-2 py-1 text-white hover:bg-green-700"
                disabled={fetchingTerminal}
                onClick={onLaunchTerminal}
              >
                Launch Terminal
              </button>
            )}
            {fetchingTerminal && (
              <span style={{ color: 'white', fontSize: '25px' }}>
                {loadingMessage}
                <i className="fas fa-spinner fa-pulse" aria-hidden="true" />
              </span>
            )}
            <p className="mt-4 hidden text-white" id="spinny">
              <i className="fas fa-spinner fa-spin" aria-hidden="true" />{' '}
              <span id="termDebug" />
            </p>
          </div>
        )}

        {foundTerminal ? (
          <embed
            id="myembed"
            title="Assignment Terminal"
            aria-label="Assignment Terminal"
            className="h-1/2 w-full"
            src={terminalUrl}
          />
        ) : (
          <p>Loading...</p>
        )}
      </div>
    </div>
  );
}
