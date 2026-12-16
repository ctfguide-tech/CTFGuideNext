import { useContext, useState } from 'react';
import { Disclosure } from '@headlessui/react';
import { Menu, Search, Trophy, X } from 'lucide-react';
import { Logo } from '@/components/Logo';
import Link from 'next/link';
import { clearAuthSession } from '@/utils/request';
import { useRouter } from 'next/router';
import SearchModal from './nav/SearchModal';
import { Context } from '@/context';
import NotificationsModal from './nav/NotificationsModal';
import { useNavUserData } from '@/components/extracted/shard-06/useNavUserData';
import { NavDesktopActions } from '@/components/extracted/shard-06/NavDesktopActions';
import { NavMobileMenu } from '@/components/extracted/shard-06/NavMobileMenu';

const destinations = [
  ['Learn', '/learn/modules', ['/learn']],
  ['Practice', '/practice', ['/practice', '/challenges']],
  ['Leaderboards', '/leaderboards', ['/leaderboards']],
  ['Create', '/create', ['/create']],
  ['Classrooms', '/groups', ['/groups', '/assignments']],
];

function Points({ value }) {
  const points = Number.isFinite(value)
    ? value.toLocaleString('en-US', { maximumFractionDigits: 2 })
    : null;
  return (
    <Link
      href="/leaderboards"
      title="View leaderboards"
      aria-label={
        points ? points + ' points, view leaderboards' : 'View leaderboards'
      }
      className="inline-flex min-h-9 items-center gap-1.5 whitespace-nowrap rounded-lg bg-blue-400/10 px-2.5 text-sm font-medium tabular-nums text-blue-300 hover:bg-blue-400/20"
    >
      <Trophy size={16} aria-hidden="true" />
      <span aria-live="polite">
        {points ?? '—'}
        <span className="hidden sm:inline"> pts</span>
      </span>
    </Link>
  );
}

export function StandardNav({ guestAllowed, alignCenter = true }) {
  const { role, points, username, profilePic, loadingAccount } =
    useContext(Context);
  const [showSearchModal, setShowSearchModal] = useState(false);
  const [showAllNotifications, setShowAllNotifications] = useState(false);
  const { notificationData } = useNavUserData({ guestAllowed, username });
  const router = useRouter();
  const links = destinations.map(([name, href, roots]) => ({
    name,
    href,
    active: roots.some(
      (root) =>
        router.pathname === root || router.pathname.startsWith(root + '/'),
    ),
  }));
  async function logout() {
    await clearAuthSession();
    window.location.assign('/login');
  }

  return (
    <>
      <Disclosure
        as="nav"
        aria-label="Main"
        className="holiday-lights relative z-30 shrink-0 border-b border-neutral-800"
        style={{ fontFamily: 'var(--font-inter), sans-serif' }}
      >
        {({ open }) => (
          <>
            <div
              className={`flex h-16 items-center gap-2 px-3 lg:gap-4 xl:gap-7 xl:px-6 ${alignCenter ? 'mx-auto max-w-[1600px]' : ''}`}
            >
              <Disclosure.Button className="inline-flex h-10 w-9 shrink-0 items-center justify-center rounded-lg text-neutral-200 hover:bg-neutral-800 lg:hidden">
                <span className="sr-only">
                  {open ? 'Close main menu' : 'Open main menu'}
                </span>
                {open ? (
                  <X size={23} aria-hidden />
                ) : (
                  <Menu size={23} aria-hidden />
                )}
              </Disclosure.Button>
              <Link
                href="/dashboard"
                aria-label="Dashboard"
                className="shrink-0 max-[370px]:[&>div>span:last-child]:hidden"
              >
                <Logo />
              </Link>
              <div className="hidden h-full items-stretch gap-4 lg:flex xl:gap-6">
                {links.map(({ name, href, active }) => (
                  <Link
                    key={href}
                    href={href}
                    aria-current={active ? 'page' : undefined}
                    className={`inline-flex items-center border-b-2 pt-0.5 text-sm font-medium ${active ? 'border-blue-400 text-blue-300' : 'border-transparent text-neutral-300 hover:text-white'}`}
                  >
                    {name}
                  </Link>
                ))}
              </div>
              <div className="ml-auto flex min-w-0 items-center gap-2 xl:gap-3">
                <button
                  type="button"
                  aria-label="Search for anything"
                  className="inline-flex h-9 min-w-9 shrink-0 items-center justify-center gap-2 rounded-lg text-neutral-300 hover:bg-neutral-800 hover:text-white xl:bg-neutral-800 xl:px-3 xl:text-sm 2xl:w-52 2xl:justify-start"
                  onClick={() => setShowSearchModal(true)}
                >
                  <Search size={18} aria-hidden />
                  <span className="hidden xl:inline">
                    Search
                    <span className="hidden 2xl:inline"> for anything</span>
                  </span>
                </button>
                {!guestAllowed && (
                  <>
                    <Points
                      value={loadingAccount || !username ? null : points}
                    />
                    <NavDesktopActions
                      role={role}
                      notificationData={notificationData}
                      username={username}
                      pfp={
                        profilePic ||
                        (username &&
                          'https://robohash.org/' +
                            encodeURIComponent(username) +
                            '.png?set=set1&size=150x150')
                      }
                      onOpenAllNotifications={() =>
                        setShowAllNotifications(true)
                      }
                      onLogout={logout}
                    />
                  </>
                )}
              </div>
            </div>
            <NavMobileMenu
              links={links}
              username={username}
              guestAllowed={guestAllowed}
              role={role}
              onLogout={logout}
              onNotifications={() => setShowAllNotifications(true)}
            />
          </>
        )}
      </Disclosure>
      <SearchModal
        showSearchModal={showSearchModal}
        setShowSearchModal={setShowSearchModal}
      />
      <NotificationsModal
        open={showAllNotifications}
        setOpen={setShowAllNotifications}
        notifications={notificationData}
      />
    </>
  );
}
