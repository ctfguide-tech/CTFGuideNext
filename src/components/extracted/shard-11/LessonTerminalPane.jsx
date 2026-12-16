function formatTime(minutes) {
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${hrs}:${mins.toString().padStart(2, '0')}`;
}

export function LessonTerminalPane({
  isTerminalVisible,
  isChallengeFullscreen,
  onToggleFullscreen,
  fetchingTerminal,
  isTerminalBooted,
  foundTerminal,
  userName,
  password,
  minutesRemaining,
  terminalUrl,
  onCopy,
  onBootTerminal,
}) {
  return (
    <div
      className={`flex flex-col transition-transform duration-500 ${
        isTerminalVisible ? 'w-1/2 translate-x-0' : 'w-0 translate-x-full'
      } ${!isChallengeFullscreen ? 'hidden md:flex' : 'flex'} overflow-hidden bg-neutral-800`}
    >
      <div className="w-full grow overflow-hidden bg-neutral-950">
        {fetchingTerminal ? (
          <div className="flex h-full items-center justify-center">
            <div className="text-center">
              <div className="text-4xl" aria-hidden="true">
                <i className="fas fa-spinner fa-spin" />
              </div>
              <span className="text-xl">Setting up your terminal...</span>
              <p className="text-lg">
                If you see a black screen, please wait a few seconds and refresh the page.
              </p>
            </div>
          </div>
        ) : isTerminalBooted ? (
          <>
            {foundTerminal && (
              <div className="flex py-1 text-xs">
                <span className="py-2 pl-2 text-xs font-semibold">
                  Username: {userName}
                  <button
                    type="button"
                    aria-label="Copy username"
                    onClick={() => onCopy(userName)}
                    className="ml-2 text-blue-500 hover:text-blue-300"
                  >
                    <i className="fas fa-copy" aria-hidden="true" />
                  </button>
                </span>
                <span className="py-2 pl-2 text-xs font-semibold">
                  Password: {password}
                  <button
                    type="button"
                    aria-label="Copy password"
                    onClick={() => onCopy(password)}
                    className="ml-2 text-blue-500 hover:text-blue-300"
                  >
                    <i className="fas fa-copy" aria-hidden="true" />
                  </button>
                </span>
                <span className="ml-auto px-4 py-2 text-xs font-semibold">
                  Time: {formatTime(minutesRemaining)}
                  <button
                    type="button"
                    aria-label="Open terminal in new tab"
                    onClick={() =>
                      window.open(terminalUrl, '_blank', 'noopener,noreferrer')
                    }
                    className="ml-2 cursor-pointer hover:text-yellow-500"
                  >
                    <i className="fas fa-expand" aria-hidden="true" />
                  </button>
                </span>
              </div>
            )}
            <iframe
              title="Lesson Terminal"
              src={terminalUrl}
              sandbox="allow-scripts allow-forms allow-popups allow-presentation"
              className="h-full w-full flex-1"
            />
          </>
        ) : (
          <div className="flex h-full items-center justify-center">
            <button
              type="button"
              onClick={onBootTerminal}
              className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-500"
            >
              Boot Terminal
            </button>
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={onToggleFullscreen}
        className="mt-2 rounded bg-neutral-700/50 px-4 py-1 text-white hover:bg-neutral-700 md:hidden"
      >
        <i className="fas fa-exchange-alt" aria-hidden="true" />
        {isChallengeFullscreen ? ' Switch to Lesson' : ' Switch to Terminal'}
      </button>
    </div>
  );
}
