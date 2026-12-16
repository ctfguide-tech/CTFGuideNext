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
    theme: 'dark',
  });
}

export function StudentTerminalPane({
  userName,
  password,
  minutesRemaining,
  foundTerminal,
  fetchingTerminal,
  loadingMessage,
  challenge,
  terminalUrl,
  onLaunchTerminal,
}) {
  return (
    <div className="max-h-screen resize-x overflow-hidden bg-black">
      <div className="mx-auto h-full bg-black px-4 pb-60">
        {userName && (
          <div className="hint mb-2 py-4 text-gray-400">
            <span className="font-semibold text-white">
              Login as{' '}
              <button
                type="button"
                id="uname"
                onClick={() => copyCredential(userName)}
                className="cursor-pointer text-yellow-400"
              >
                {userName}
              </button>{' '}
              using the password{' '}
              <button
                type="button"
                id="upass"
                onClick={() => copyCredential(password)}
                className="cursor-pointer text-yellow-400"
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
                &nbsp;&nbsp;•
                <span className="ml-2">
                  <i className="fas fa-broadcast-tower fab-beat text-red-500" aria-hidden="true" />{' '}
                  Streaming is active.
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
            CTFGuide isn&apos;t able to communicate with your terminal correctly. Your session has
            been reset, please reload the page.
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
                <i
                  className="fas fa-spinner fa-pulse"
                  style={{ color: 'gray', fontSize: '25px' }}
                  aria-hidden="true"
                />
              </span>
            )}
            <p className="mt-4 hidden text-white" id="spinny">
              <i className="fas fa-spinner fa-spin" aria-hidden="true" /> <span id="termDebug" />
            </p>
          </div>
        )}

        {foundTerminal ? (
          <embed
            id="myembed"
            title="Student assignment terminal"
            aria-label="Student assignment terminal"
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
