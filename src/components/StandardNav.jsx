import { useCallback, useContext, useRef, useState } from 'react';
import { Disclosure } from '@headlessui/react';
import { Bars3Icon, XMarkIcon } from '@heroicons/react/24/outline';
import { Logo } from '@/components/Logo';
import Link from 'next/link';
import { clearAuthSession } from '@/utils/request';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSearch } from '@fortawesome/free-solid-svg-icons';
import { useRouter } from 'next/router';
import SearchModal from './nav/SearchModal';
import { Context } from '@/context';
import NotificationsModal from './nav/NotificationsModal';
import { useNavUserData } from '@/components/extracted/shard-06/useNavUserData';
import { NavDesktopActions } from '@/components/extracted/shard-06/NavDesktopActions';
import { NavOverflowPopover } from '@/components/extracted/shard-06/NavOverflowPopover';
import { NavMobileMenu } from '@/components/extracted/shard-06/NavMobileMenu';

export function StandardNav({
  guestAllowed,
  alignCenter = true,
  animatedPoints,
  isPointsAnimating: propIsPointsAnimating,
}) {
  const { role, points, profilePic, username: accountUsername } = useContext(Context);
  const displayPoints = animatedPoints !== undefined ? animatedPoints : points;
  const isPointsAnimating = propIsPointsAnimating !== undefined ? propIsPointsAnimating : false;

  const [showSearchModal, setShowSearchModal] = useState(false);
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);
  const [showAllNotifications, setShowAllNotifications] = useState(false);

  const router = useRouter();
  const panelRef = useRef(null);

  const closeModal = useCallback(() => {
    setShowSearchModal(false);
  }, []);

  const { notificationData, username, pfp } = useNavUserData({
    guestAllowed,
    onCloseSearch: closeModal,
  });

  async function logout() {
    await clearAuthSession();
    router.push('/login');
  }

  const linkClass = (path) =>
    `inline-flex items-center border-b-2 px-4 pt-1 text-md transition-colors ${
      router.pathname === path
        ? 'text-blue-500 border-blue-500'
        : 'text-gray-300 hover:text-gray-50 border-transparent'
    }`;

  return (
    <>
      {isPopoverOpen && (
        <button
          type="button"
          aria-label="Close navigation overlay"
          className="fastanimate animate__animated animate__faster animate__fadeIn fixed inset-0 z-10 flex hidden items-center justify-center bg-black bg-opacity-70"
          style={{
            backdropFilter: 'blur(2px)',
          }}
          onClick={() => setShowSearchModal(false)}
        >
          <span>test</span>
        </button>
      )}

      <Disclosure as="nav" className="holiday-lights border-b border-neutral-800 shadow">
        {({ open }) => (
          <>
            <div className={`px-2 ${alignCenter ? 'mx-auto' : ''}`}>
              <div className="flex h-16 justify-between">
                <div className="flex">
                  <div className="-ml-2 mr-2 flex items-center lg:hidden">
                    <Disclosure.Button className="hover-bg-neutral-900 inline-flex items-center justify-center rounded-md p-2 text-gray-400 transition-transform duration-300 hover:text-gray-300 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-blue-500">
                      <span className="sr-only">Open main menu</span>
                      {open ? (
                        <XMarkIcon
                          className={`block h-6 w-6 transition-opacity duration-300 ${
                            open ? 'opacity-100' : 'opacity-0'
                          }`}
                          aria-hidden="true"
                        />
                      ) : (
                        <Bars3Icon
                          className={`block h-6 w-6 transition-opacity duration-300 ${
                            open ? 'opacity-0' : 'opacity-100'
                          }`}
                          aria-hidden="true"
                        />
                      )}
                    </Disclosure.Button>
                  </div>
                  <div className="flex flex-shrink-0 items-center">
                    <Link href="/dashboard" aria-label="Dashboard">
                      <Logo />
                    </Link>
                  </div>
                  <div className="ml-3 hidden lg:flex xl:ml-6">
                    <Link
                      href="/learn/modules"
                      className={`${linkClass('/learn/modules')} hidden lg:inline-flex`}
                    >
                      Learn
                    </Link>
                    <Link
                      href="/practice"
                      className={`${linkClass('/practice')} hidden lg:inline-flex`}
                    >
                      Practice
                    </Link>
                    <Link
                      href="/leaderboards"
                      className={`${linkClass('/leaderboards')} hidden lg:inline-flex`}
                    >
                      Leaderboards
                    </Link>
                    <Link
                      href="/create"
                      className={`${linkClass(
                        '/create'
                      )} hidden md:hidden lg:hidden xl:hidden 2xl:inline-flex`}
                    >
                      Create
                    </Link>
                    <Link
                      href="/groups"
                      className={`${linkClass(
                        '/groups'
                      )} hidden md:hidden lg:hidden xl:hidden 2xl:inline-flex`}
                    >
                      Classrooms
                    </Link>

                    <NavOverflowPopover />

                    <div className="ml-2 flex items-center xl:ml-4">
                      <button
                        type="button"
                        aria-label="Search for anything"
                        className="inline-flex h-9 items-center gap-2 whitespace-nowrap rounded-lg bg-neutral-800 px-3 text-sm text-neutral-400 hover:text-neutral-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-500 xl:px-5 2xl:px-8"
                        onClick={() => setShowSearchModal(true)}
                      >
                        <FontAwesomeIcon icon={faSearch} className="h-3.5 w-3.5" />
                        <span className="hidden xl:inline">Search for anything</span>
                      </button>
                    </div>
                  </div>
                </div>
                {!guestAllowed && (
                  <NavDesktopActions
                    role={role}
                    displayPoints={displayPoints}
                    isPointsAnimating={isPointsAnimating}
                    notificationData={notificationData}
                    username={accountUsername || username}
                    pfp={profilePic || pfp}
                    onOpenAllNotifications={() => setShowAllNotifications(true)}
                    onOpenUserPopover={() => setIsPopoverOpen(true)}
                    onClosePopover={() => setIsPopoverOpen(false)}
                    onLogout={logout}
                  />
                )}
              </div>
            </div>

            <NavMobileMenu
              open={open}
              panelRef={panelRef}
              username={username}
              guestAllowed={guestAllowed}
              role={role}
              onLogout={logout}
              onOpenSearch={() => setShowSearchModal(true)}
            />
          </>
        )}
      </Disclosure>

      <SearchModal showSearchModal={showSearchModal} setShowSearchModal={setShowSearchModal} />
      <NotificationsModal
        open={showAllNotifications}
        setOpen={setShowAllNotifications}
        notifications={notificationData}
      />
    </>
  );
}
