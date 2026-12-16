import { useMemo } from 'react';
import Link from 'next/link';
import Skeleton from 'react-loading-skeleton';
import { TrophyIcon } from '@heroicons/react/20/solid';
import { CheckCircleIcon, XCircleIcon } from '@heroicons/react/24/solid';

export function DashboardSidebar({ objectives, activities, role, onOpenUpgradeModal }) {
  const keyedActivities = useMemo(() => {
    const counts = new Map();
    const list = Array.isArray(activities) ? activities.slice().reverse() : [];
    return list.map((item) => {
      const baseKey = item.id ?? `${item.userName || ''}-${item.challengeId || ''}`;
      const count = counts.get(baseKey) || 0;
      counts.set(baseKey, count + 1);
      return {
        item,
        key: count === 0 ? baseKey : `${baseKey}-${count}`,
      };
    });
  }, [activities]);

  return (
    <div className="relative flex flex-col lg:w-[400px] rounded-md shrink-0 gap-6">
      <div className="flex flex-col p-6 rounded-sm w-full hidden">
        <h1 className="text-2xl text-neutral-100 tracking-wide font-semibold mb-4">
          <TrophyIcon className="w-10 my-auto mr-4 inline-flex" aria-hidden="true" />
          Daily Objectives
        </h1>
        <div className="mb-4" />
        <ul className="list-none grid grid-cols-[2.5rem,1fr] gap-y-2">
          {objectives ? (
            objectives.map((objective) => (
              <li
                key={objective.description}
                className="col-span-2 flex items-center gap-2"
              >
                {objective.completed ? (
                  <CheckCircleIcon className="w-8 text-blue-300" aria-hidden="true" />
                ) : (
                  <XCircleIcon className="w-8 text-neutral-300" aria-hidden="true" />
                )}
                <span className={`inline-flex ${objective.completed ? 'line-through' : ''} w-full my-auto`}>
                  {objective.description}
                </span>
              </li>
            ))
          ) : (
            <li className="col-span-2">
              <Skeleton
                containerClassName="col-span-2"
                className="mb-4"
                baseColor="#262626"
                highlightColor="#3a3a3a"
                count={2}
              />
            </li>
          )}
        </ul>
      </div>

      <div className="w-full p-4 h-fit relative">
        <h1 className="text-2xl text-neutral-100 tracking-wide font-semibold mb-4">
          Global Feed
        </h1>
        <ul className="flex flex-col gap-4 [&>*]:line-clamp-2">
          {keyedActivities.length > 0 ? (
            keyedActivities.map(({ item, key }) => (
              <li key={key} className="text-lg">
                <Link
                  className="text-blue-500 hover:text-blue-600 cursor-pointer font-bold"
                  href={`/users/${item.userName}`}
                >
                  {item.userName}
                </Link>{' '}
                completed{' '}
                <Link
                  className="text-yellow-500 hover:text-yellow-600 cursor-pointer"
                  href={`/challenges/${item.challengeId}`}
                >
                  {item.challengeName}
                </Link>
              </li>
            ))
          ) : (
            <li>
              <Skeleton
                containerClassName="col-span-2"
                className="mb-4"
                baseColor="#262626"
                highlightColor="#3a3a3a"
                count={2}
              />
            </li>
          )}
        </ul>
      </div>

      <div className="w-full pb-4 pl-4 pr-4 relative">
        {role === 'USER' && (
          <div className="mb-10">
            <h1 className="text-2xl text-neutral-100 tracking-wide font-semibold mb-4">
              Sponsor Messaging
            </h1>
            <button
              type="button"
              className="break-inside relative overflow-hidden flex flex-col justify-between space-y-2 text-sm rounded-xl max-w-[23rem] w-full text-left p-4 pb-9 mb-4 bg-blue-800 text-white cursor-pointer"
              onClick={onOpenUpgradeModal}
            >
              <div className="flex flex-row items-center space-x-3 mt-2">
                <img src="/product.png" width="80" alt="CTFGuide Pro emblem" />
                <span className="text-lg mt-2">
                  Upgrade to CTFGuide Pro today for just{' '}
                  <span className="font-semibold">$5/month</span>.
                </span>
              </div>
            </button>
          </div>
        )}

        <h1 className="text-2xl text-neutral-100 tracking-wide font-semibold mb-4">
          Connect with CTFGuide
        </h1>
        <div className="break-inside relative overflow-hidden flex flex-col justify-between text-sm rounded-xl max-w-[23rem] px-6 py-4 mb-4 bg-indigo-800 text-white">
          <a href="https://discord.gg/q3hgRBvgkX" target="_blank" rel="noopener noreferrer">
            <div className="mr-4 max-w-sm flex items-center gap-x-8">
              <i className="fab fa-discord ml-5 h-10 w-10 text-4xl text-white" aria-hidden="true" />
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

        <div className="break-inside relative overflow-hidden flex flex-col justify-between text-sm rounded-xl max-w-[23rem] px-6 py-4 mb-4 bg-black border border-white/10 text-white">
          <div>
            <div className="mr-4 max-w-sm flex items-center gap-x-6">
              <svg
                className="ml-5"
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
    </div>
  );
}
