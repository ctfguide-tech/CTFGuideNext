import Link from 'next/link';
import { useContext, useSyncExternalStore } from 'react';
import { Context } from '@/context';

const emptySubscribe = () => () => {};
const getServerUsername = () => '';
const getClientUsername = () => {
  if (typeof window === 'undefined') return '';
  return localStorage.getItem('username') || '';
};

export function SideNavContent({ username: propUsername }) {
  const { username: contextUsername } = useContext(Context);
  const storedUsername = useSyncExternalStore(
    emptySubscribe,
    getClientUsername,
    getServerUsername
  );
  const username = propUsername || contextUsername || storedUsername;
  const profileHref = username ? `/users/${username}` : '/dashboard';

  return (
    <div
      className="mt-10 mr-6 w-1/6 flex-none border-none text-gray-900 hidden md:block lg:block"
      style={{ borderColor: '#212121' }}
    >
      <ul className="mr-2 py-2">
        <li className="mb-4 py-1">
          <Link
            href="/dashboard"
            className="px-2 py-2 text-lg font-medium text-white hover:text-neutral-300"
          >
            <i className="fas fa-chart-line mr-2" aria-hidden="true" />
            Overview
          </Link>
        </li>
        <li className="mb-4 py-1">
          <Link
            href={profileHref}
            className="px-2 py-1 text-lg font-medium text-white hover:text-neutral-300"
          >
            <i className="fas fa-user-circle mr-2" aria-hidden="true" />
            Profile
          </Link>
        </li>
        <li className="mb-4 py-1 hidden">
          <Link
            href="/dashboard/friends"
            className="px-2 py-1 text-lg font-medium text-white hover:text-neutral-300"
          >
            <i className="fas fa-user-friends mr-2" aria-hidden="true" />
            Friends
          </Link>
        </li>
        <li className="mb-4 py-1">
          <Link
            href="/dashboard/likes"
            className="px-2 py-1 text-lg font-medium text-white hover:text-neutral-300"
          >
            <i className="fas fa-heart mr-2" aria-hidden="true" />
            Likes
          </Link>
        </li>
        <li className="mb-4 py-1 hidden">
          <Link
            href="/dashboard/badges"
            className="px-2 py-1 text-lg font-medium text-white hover:text-neutral-300"
          >
            <i className="fas fa-certificate mr-2" aria-hidden="true" />
            Badges
          </Link>
        </li>
        <li className="mb-4 hidden py-1">
          <Link
            href="/dashboard/my-challenges"
            className="px-2 py-1 text-lg font-medium text-white hover:text-neutral-300"
          >
            <i className="fas fa-book mr-2" aria-hidden="true" />
            Your Challenges
          </Link>
        </li>
      </ul>

      <hr className="mx-auto border-none" />

      <Link href="/guides/about">
        <div className="mt-6 mr-4 max-w-sm rounded-lg shadow">
          <i className="fas fa-seedling mb-2 h-10 w-10 text-3xl text-green-500" aria-hidden="true" />
          <h5 className="mb-2 text-xl font-semibold tracking-tight text-white">
            New to CTFGuide?
          </h5>
          <p className="mb-3 font-normal text-gray-400">
            See how you can make the most of your cybersecurity journey!
          </p>
          <p className="inline-flex items-center text-blue-600 hover:underline">
            Show me more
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
      </Link>

      <a
        href="https://discord.gg/q3hgRBvgkX"
        target="_blank"
        rel="noopener noreferrer"
      >
        <div className="mt-10 mr-4 max-w-sm rounded-lg shadow">
          <i className="fab fa-discord mb-2 h-10 w-10 text-3xl text-indigo-500" aria-hidden="true" />
          <h5 className="mb-2 text-xl font-semibold tracking-tight text-white">
            Join our Discord!
          </h5>
          <p className="mb-3 font-normal text-gray-400">
            Talk to other CTF players and get help with challenges!
          </p>
          <p className="inline-flex items-center text-blue-600 hover:underline">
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
      </a>
    </div>
  );
}
