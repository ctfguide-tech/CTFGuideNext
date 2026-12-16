import Link from 'next/link';
import TerminalWorkspace from '@/components/terminal/TerminalWorkspace';

const GUEST_BENEFITS = [
  'Interactive Linux terminals',
  'Challenge file downloads',
  'Progress tracking & hints',
  'Community features',
];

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
          You&apos;ll need to log in to launch a terminal for this challenge.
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
  mobileVisible,
  isAuthenticated,
  challenge,
  onSwitchToChallenge,
}) {
  return (
    <div
      className={`${mobileVisible ? 'flex' : 'hidden md:flex'} min-w-0 flex-1 flex-col overflow-hidden rounded-md bg-neutral-800`}
    >
      <div className="min-h-0 w-full flex-1 overflow-hidden bg-neutral-950">
        {isAuthenticated ? (
          <TerminalWorkspace
            challengeId={challenge?.id}
            challengeTitle={challenge?.title}
            attachments={challenge?.attachments}
          />
        ) : (
          <GuestTerminalPrompt showBenefits={!mobileVisible} />
        )}
      </div>
      <button
        type="button"
        onClick={onSwitchToChallenge}
        className="mt-2 rounded bg-neutral-700/50 px-4 py-1 text-white hover:bg-neutral-700 md:hidden"
      >
        <i className="fas fa-exchange-alt" aria-hidden="true" /> Switch to Challenge
      </button>
    </div>
  );
}
