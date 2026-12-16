import Link from 'next/link';
import { ArrowRight, Crown } from 'lucide-react';

function Feed({ activities }) {
  if (activities === undefined) {
    return <p role="status" className="text-sm text-neutral-400">Loading recent solves…</p>;
  }
  if (!activities?.length) {
    return (
      <p className="text-sm text-neutral-400">
        {activities === null ? 'Recent solves are unavailable.' : 'No recent solves yet.'}
      </p>
    );
  }

  return (
    <ul className="flex flex-col gap-4">
      {activities.map(({ challengeName, challengeId, userName }, index) => (
        <li key={`${challengeId}-${userName}-${index}`} className="line-clamp-2 text-lg [overflow-wrap:anywhere]">
          <Link className="font-bold text-blue-400 hover:text-blue-300" href={`/users/${encodeURIComponent(userName)}`}>
            {userName}
          </Link>{' '}
          completed{' '}
          <Link className="text-yellow-500 hover:text-yellow-400" href={`/challenges/${challengeId}`}>
            {challengeName}
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function DashboardSidebar({ activities, role }) {
  return (
    <aside aria-label="Community" className="flex w-full min-w-0 shrink-0 flex-col gap-6 lg:w-[400px]">
      <section className="w-full p-4">
        <h2 className="mb-4 text-2xl font-semibold tracking-wide text-neutral-100">Global Feed</h2>
        <Feed activities={activities} />
      </section>
      <div className="w-full px-4 pb-4">
        {role === 'USER' && (
          <Link href="/settings/billing" className="group mb-8 block max-w-[23rem] rounded-lg border border-amber-300/25 bg-neutral-800/70 p-5 hover:border-amber-300/50">
            <h2 className="flex items-center gap-2 text-lg font-medium text-amber-200">
              <Crown size={21} aria-hidden="true" /> CTFGuide Pro
            </h2>
            <p className="mt-2 text-sm leading-6 text-neutral-300">
              Switch between challenges with up to three terminals running at once.
            </p>
            <span className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-amber-300 group-hover:underline">
              Explore Pro <ArrowRight size={16} aria-hidden="true" />
            </span>
          </Link>
        )}

        <h2 className="text-2xl text-neutral-100 tracking-wide font-semibold mb-4">
          Connect with CTFGuide
        </h2>
        <div className="break-inside relative overflow-hidden flex flex-col justify-between text-sm rounded-xl max-w-[23rem] px-4 sm:px-6 py-4 mb-4 bg-indigo-800 text-white">
          <a href="https://discord.gg/q3hgRBvgkX" target="_blank" rel="noopener noreferrer">
            <div className="mr-4 max-w-sm flex items-center gap-x-4 sm:gap-x-8">
              <i className="fab fa-discord sm:ml-5 h-10 w-10 text-4xl text-white" aria-hidden="true" />
              <div>
                <h5 className="text-xl font-semibold tracking-tight text-white">
                  Join our Discord!
                </h5>
                <p className="mb-3 font-normal text-white">
                  Talk to other CTF players and get help with challenges!
                </p>
                <p className="inline-flex text-center mx-auto items-center bg-white px-2 rounded-lg text-indigo-500 font-bold py-1 hover:underline">
                  Invite Link
                  <svg
                    className="ml-2 h-5 w-5"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                    xmlns="http://www.w3.org/2000/svg"
                    aria-hidden="true"
                  >
                    <path d="M11 3a1 1 0 100 2h2.586l-6.293 6.293a1 1 0 101.414 1.414L15 6.414V9a1 1 0 102 0V4a1 1 0 00-1-1h-5z" />
                    <path d="M5 5a2 2 0 00-2 2v8a2 2 0 002 2h8a2 2 0 002-2v-3a1 1 0 10-2 0v3H5V7h3a1 1 0 000-2H5z" />
                  </svg>
                </p>
              </div>
            </div>
          </a>
        </div>

        <div className="break-inside relative overflow-hidden flex flex-col justify-between text-sm rounded-xl max-w-[23rem] px-4 sm:px-6 py-4 mb-4 bg-black border border-white/10 text-white">
          <div>
            <div className="mr-4 max-w-sm flex items-center gap-x-4 sm:gap-x-6">
              <svg
                className="sm:ml-5"
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 50 50"
                width="100"
                aria-hidden="true"
              >
                <path
                  fill="white"
                  d="M 5.9199219 6 L 20.582031 27.375 L 6.2304688 44 L 9.4101562 44 L 21.986328 29.421875 L 31.986328 44 L 44 44 L 28.681641 21.669922 L 42.199219 6 L 39.029297 6 L 27.275391 19.617188 L 17.933594 6 L 5.9199219 6 z M 9.7167969 8 L 16.880859 8 L 40.203125 42 L 33.039062 42 L 9.7167969 8 z"
                />
              </svg>
              <div>
                <h5 className="text-xl font-semibold tracking-tight text-white">
                  Follow us on X!
                </h5>
                <p className="mb-3 font-normal text-white">
                  Stay updated with the latest CTFGuide news and updates!
                </p>
                <a
                  href="https://x.com/intent/user?screen_name=ctfguideapp"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex text-center mx-auto items-center bg-white px-2 rounded-lg text-black font-bold py-1 hover:underline"
                >
                  Follow @ctfguideapp
                  <svg
                    className="ml-2 h-5 w-5"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                    xmlns="http://www.w3.org/2000/svg"
                    aria-hidden="true"
                  >
                    <path d="M11 3a1 1 0 100 2h2.586l-6.293 6.293a1 1 0 101.414 1.414L15 6.414V9a1 1 0 102 0V4a1 1 0 00-1-1h-5z" />
                    <path d="M5 5a2 2 0 00-2 2v8a2 2 0 002 2h8a2 2 0 002-2v-3a1 1 0 10-2 0v3H5V7h3a1 1 0 000-2H5z" />
                  </svg>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
