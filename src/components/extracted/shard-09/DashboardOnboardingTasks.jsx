import Link from 'next/link';
import { BoltIcon } from '@heroicons/react/20/solid';
import { CheckCircleIcon, UserCircleIcon } from '@heroicons/react/24/solid';

export function DashboardOnboardingTasks({ completedTasks, isHidden, onHide }) {
  if (
    isHidden ||
    !completedTasks ||
    (completedTasks.profilePicture && completedTasks.firstChallenge)
  ) {
    return null;
  }

  return (
    <div className="px-4">
      <div className="w-full p-4 animate__animated animate_fadeIn bg-neutral-800/50 rounded-lg">
        <h1 className="text-2xl font-semibold flex align-middle">
          Onboarding Tasks
          <button
            type="button"
            className="ml-auto text-neutral-400 text-sm cursor-pointer hover:text-neutral-200 transition-colors"
            onClick={onHide}
          >
            Hide
          </button>
        </h1>
        <p className="text-sm mb-6 text-neutral-300">
          Looks like you&apos;re new around here. You should try to complete these tasks. Or don&apos;t.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Link
            href="/settings"
            className={`${
              completedTasks.profilePicture
                ? 'bg-green-900/20 border border-green-800'
                : 'bg-neutral-700/50 hover:bg-neutral-700/70 border border-neutral-600'
            } transition-colors p-6 rounded-lg cursor-pointer block`}
          >
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 bg-blue-500/20 rounded-lg">
                <UserCircleIcon className="w-6 h-6 text-blue-500" aria-hidden="true" />
              </div>
              <h2 className="font-semibold">Set a profile picture</h2>
              {completedTasks.profilePicture && (
                <CheckCircleIcon className="w-6 h-6 text-green-500 ml-auto" aria-hidden="true" />
              )}
            </div>
            <p className="text-neutral-400 text-sm">
              Personalize your account by adding a profile picture
            </p>
          </Link>
          <Link
            href="/challenges/07671f2f-cd67-4f0f-a3d1-9bdea299c59c?onboarding=true"
            className={`${
              completedTasks.firstChallenge
                ? 'bg-green-900/20 border border-green-800'
                : 'bg-neutral-700/50 hover:bg-neutral-700/70 border border-neutral-600'
            } transition-colors p-6 rounded-lg cursor-pointer block`}
          >
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 bg-green-500/20 rounded-lg">
                <BoltIcon className="w-6 h-6 text-green-500" aria-hidden="true" />
              </div>
              <h2 className="font-semibold">Complete your first challenge</h2>
              {completedTasks.firstChallenge && (
                <CheckCircleIcon className="w-6 h-6 text-green-500 ml-auto" aria-hidden="true" />
              )}
            </div>
            <p className="text-neutral-400 text-sm">
              Try solving an entry-level cybersecurity challenge
            </p>
          </Link>
        </div>
      </div>
    </div>
  );
}
