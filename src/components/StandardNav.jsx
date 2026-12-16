import { useCallback, useContext, useRef, useState } from 'react';
import { Disclosure } from '@headlessui/react';
import { Bars3Icon, XMarkIcon } from '@heroicons/react/24/outline';
import { Logo } from '@/components/Logo';
import Link from 'next/link';
import { clearAuthSession } from '@/utils/request';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSearch } from '@fortawesome/free-solid-svg-icons';
import Upgrade from './nav/Upgrade';
import { useRouter } from 'next/router';
import SearchModal from './nav/SearchModal';
import SpawnTerminal from './nav/SpawnTerminal';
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
  const { role, points } = useContext(Context);
  const displayPoints = animatedPoints !== undefined ? animatedPoints : points;
  const isPointsAnimating = propIsPointsAnimating !== undefined ? propIsPointsAnimating : false;

  const [terminalIsOpen, setTerminalIsOpen] = useState(false);
  const [upgradeModalOpen, setUpgradeModalOpen] = useState(false);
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

      <Disclosure as="nav" className="border-b border-neutral-800 shadow">
        {({ open }) => (
          <>
            <div className={`px-2 ${alignCenter ? 'mx-auto' : ''}`}>
              <div className="flex h-16 justify-between">
                <div className="flex">
                  <div className="-ml-2 mr-2 flex items-center md:hidden">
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
                  <div className="vertical-align md:ml-6 md:flex">
                    <Link
                      href="/learn/modules"
                      className={`${linkClass('/learn/modules')} hidden lg:inline-flex`}
                    >
                      Learn
                      <span className="ml-2 rounded-full bg-blue-600 px-2 text-xs text-white">
                        New!
                      </span>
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

                    <div className="ml-4 mt-3 flex-grow">
                      <button
                        type="button"
                        className="flex hidden w-full items-center rounded-lg border border-transparent bg-neutral-800 px-16 py-2 text-sm font-semibold text-neutral-500 placeholder-gray-300 hover:cursor-pointer hover:text-neutral-50 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-blue-500 lg:inline-flex"
                        onClick={() => setShowSearchModal(true)}
                      >
                        <FontAwesomeIcon icon={faSearch} className="mr-1 h-3 w-3" />
                        <span className="hidden md:inline">Search for anything</span>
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
                    username={username}
                    pfp={pfp}
                    onOpenTerminal={() => setTerminalIsOpen(true)}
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
              onLogout={logout}
              onOpenSearch={() => setShowSearchModal(true)}
            />
          </>
        )}
      </Disclosure>

      <SearchModal showSearchModal={showSearchModal} setShowSearchModal={setShowSearchModal} />
      <Upgrade open={upgradeModalOpen} setOpen={setUpgradeModalOpen} />

      <div className="mx-auto w-full bg-yellow-800 py-1 text-center text-sm text-white">
        <h1 className="mx-auto px-4 text-left">
          Our terminal infrastructure is temporarily down. Please join the Discord server for
          updates: https://discord.gg/YsU6jbz3ET
        </h1>
      </div>

      <SpawnTerminal open={terminalIsOpen} setOpen={setTerminalIsOpen} />
      <NotificationsModal
        open={showAllNotifications}
        setOpen={setShowAllNotifications}
        notifications={notificationData}
      />
    </>
  );
}
