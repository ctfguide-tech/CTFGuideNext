import dynamic from 'next/dynamic';
import Link from 'next/link';

const TerminalViewport = dynamic(
  () => import('@/components/terminal/TerminalViewport'),
  { ssr: false }
);

const TERMINAL_LOADING_MESSAGE = 'Connecting to terminal service...';

const GUEST_BENEFITS = [
  'Interactive Linux terminals',
  'Challenge file downloads',
  'Progress tracking & hints',
  'Community features',
];

function AuthenticatedTerminalArea({
  fetchingTerminal,
  isTerminalBooted,
  terminalSession,
  minutesRemaining,
  onBoot,
  onReconnect,
  onRestart,
  onTerminate,
}) {
  if (fetchingTerminal) {
    return (
      <div className="flex mx-auto text-center justify-center items-center h-full">
        <div className="flex flex-col items-center">
          <div className="text-white text-4xl" aria-hidden="true">
            <i className="fas fa-spinner fa-spin" />
          </div>
          <span className="text-white text-xl">{TERMINAL_LOADING_MESSAGE}</span>
        </div>
      </div>
    );
  }

  if (isTerminalBooted && terminalSession) {
    return (
      <TerminalViewport
        session={terminalSession}
        minutesRemaining={minutesRemaining}
        onReconnect={onReconnect}
        onRestart={onRestart}
        onTerminate={onTerminate}
      />
    );
  }

  return (
    <div className="flex mx-auto text-center justify-center items-center h-full">
      <button
        type="button"
        onClick={onBoot}
        className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded"
      >
        Boot Terminal
      </button>
    </div>
  );
}

function GuestTerminalPrompt({ showBenefits }) {
  return (
    <div
      className={`flex flex-col items-center justify-center h-full text-center ${
        showBenefits ? 'p-6' : 'p-4'
      }`}
    >
      <div className="bg-neutral-800/80 backdrop-blur-sm rounded-xl p-6 max-w-sm border border-neutral-600/50 shadow-xl">
        <div className="text-4xl mb-4" aria-hidden="true">
          <i className="fas fa-terminal text-blue-400" />
        </div>
        <h2
          className={`${showBenefits ? 'text-xl' : 'text-lg'} font-bold text-white mb-3`}
        >
          You&apos;ll need to login to boot a terminal for this channel.
        </h2>
        <p className="text-gray-300 mb-4 text-sm leading-relaxed">
          {showBenefits
            ? 'Get full access to interactive Linux terminals, file downloads, and hands-on cybersecurity learning.'
            : 'Login to access interactive terminals and challenge features.'}
        </p>
        {showBenefits && (
          <div className="space-y-2 mb-4 text-left">
            {GUEST_BENEFITS.map((benefit) => (
              <div key={benefit} className="flex items-center text-green-400 text-sm">
                <i className="fas fa-check mr-2 text-xs" aria-hidden="true" />
                <span>{benefit}</span>
              </div>
            ))}
          </div>
        )}
        <div className="space-y-2">
          <Link
            href="/login"
            className="block w-full bg-blue-600 hover:bg-blue-500 text-white font-semibold py-2 px-4 text-sm transition-colors"
          >
            {showBenefits ? 'Login to CTFGuide' : 'Login'}
          </Link>
          <Link
            href="/register"
            className="block w-full bg-transparent border border-blue-500 text-blue-400 hover:bg-blue-500 hover:text-white font-semibold py-2 px-4 text-sm transition-colors"
          >
            {showBenefits ? 'Create Free Account' : 'Sign Up'}
          </Link>
        </div>
      </div>
    </div>
  );
}

export function ChallengeTerminalPane({
  variant = 'desktop',
  isAuthenticated,
  fetchingTerminal,
  isTerminalBooted,
  terminalSession,
  minutesRemaining,
  onBoot,
  onReconnect,
  onRestart,
  onTerminate,
  onSwitchToChallenge,
}) {
  const isMobile = variant === 'mobile';

  return (
    <div
      className={`${
        isMobile ? 'flex md:hidden' : 'hidden md:flex'
      } flex-col flex-1 bg-neutral-800 overflow-hidden rounded-md`}
    >
      <div className="grow bg-neutral-950 w-full overflow-hidden">
        <div className="h-full">
          {isAuthenticated ? (
            <AuthenticatedTerminalArea
              fetchingTerminal={fetchingTerminal}
              isTerminalBooted={isTerminalBooted}
              terminalSession={terminalSession}
              minutesRemaining={minutesRemaining}
              onBoot={onBoot}
              onReconnect={onReconnect}
              onRestart={onRestart}
              onTerminate={onTerminate}
            />
          ) : (
            <GuestTerminalPrompt showBenefits={!isMobile} />
          )}
        </div>
      </div>
      {isMobile && (
        <button
          type="button"
          onClick={onSwitchToChallenge}
          className="bg-neutral-700/50 hover:bg-neutral-700 text-white px-4 py-1 rounded mt-2 md:hidden"
        >
          <i className="fas fa-exchange-alt" aria-hidden="true" /> Switch to Challenge
        </button>
      )}
    </div>
  );
}
