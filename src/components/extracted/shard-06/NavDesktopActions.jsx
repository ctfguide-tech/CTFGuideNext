import { Fragment } from 'react';
import Link from 'next/link';
import { Popover, Transition } from '@headlessui/react';
import {
  Cog6ToothIcon,
  PencilSquareIcon,
  ShieldExclamationIcon,
  UserCircleIcon,
  ArrowRightIcon,
  ShieldCheckIcon,
  BellIcon,
} from '@heroicons/react/24/outline';

export function NavDesktopActions({
  role,
  displayPoints,
  isPointsAnimating,
  notificationData,
  username,
  pfp,
  onOpenTerminal,
  onOpenAllNotifications,
  onOpenUserPopover,
  onClosePopover,
  onLogout,
}) {
  return (
    <div className="flex hidden items-center lg:inline-flex">
      <button
        type="button"
        className="hidden rounded-md bg-blue-600 px-2 py-1 text-sm text-white hover:bg-blue-500"
        onClick={onOpenTerminal}
      >
        <i className="fas fa-terminal" aria-hidden="true" /> Launch a machine
      </button>

      {role !== 'PRO' && (
        <Link
          href="/settings/billing"
          className="ml-4 rounded-md bg-gradient-to-br from-amber-600 via-yellow-400 via-75% to-amber-600 px-2 py-1 text-sm text-white hover:from-yellow-600 hover:to-yellow-600"
        >
          <i className="fas fa-crown" aria-hidden="true" /> Upgrade to Pro
        </Link>
      )}

      <div
        className={`tooltip mb-0 ml-4 flex cursor-pointer items-center space-x-2 rounded-lg px-4 py-1 transition-colors duration-300 ${
          isPointsAnimating ? 'ring-2 ring-green-400 shadow-lg shadow-green-400/20' : ''
        }`}
        style={{ backgroundColor: '#212121', borderWidth: '0px' }}
      >
        <h1
          className={`mx-auto mb-0 mt-0 text-center transition-colors duration-300 ${
            isPointsAnimating ? 'text-green-400' : 'text-blue-500'
          }`}
        >
          <i className="far fa-check-circle" aria-hidden="true" /> {displayPoints}
        </h1>
      </div>

      <Popover className="relative ml-4">
        <Popover.Button
          aria-label="Notifications"
          className="rounded-full p-1 text-gray-400 hover:text-white focus:outline-none"
        >
          <BellIcon className="h-6 w-6" aria-hidden="true" />
        </Popover.Button>
        <Transition
          as={Fragment}
          enter="transition ease-out duration-200"
          enterFrom="opacity-0 translate-y-1"
          enterTo="opacity-100 translate-y-0"
          leave="transition ease-in duration-150"
          leaveFrom="opacity-100 translate-y-0"
          leaveTo="opacity-0 translate-y-1"
        >
          <Popover.Panel className="absolute right-0 z-20 mt-2 w-80 overflow-hidden rounded-md bg-neutral-900 shadow-lg">
            <div className="p-2">
              <div className="border-b border-neutral-800 px-4 py-3">
                <h3 className="text-sm font-medium text-white">Notifications</h3>
              </div>

              <div className="max-h-96 overflow-y-auto">
                {notificationData.length > 0 ? (
                  notificationData.slice(0, 6).map((item) => (
                    <div
                      key={item.id || `${item.message}-${item.receivedTime}`}
                      className="cursor-pointer border-b border-neutral-800/50 px-4 py-3 transition-colors last:border-0 hover:bg-neutral-800"
                    >
                      <div className="flex items-start">
                        <div className="flex-shrink-0">
                          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-500/10">
                            <BellIcon className="h-4 w-4 text-blue-500" aria-hidden="true" />
                          </div>
                        </div>
                        <div className="ml-3 flex-1">
                          <p className="text-sm text-gray-200">{item.message}</p>
                          <p className="mt-1 text-xs text-gray-500">{item.receivedTime}</p>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="px-4 py-6 text-center">
                    <BellIcon className="mx-auto h-8 w-8 text-gray-500" aria-hidden="true" />
                    <p className="mt-2 text-sm text-gray-500">No new notifications</p>
                  </div>
                )}
              </div>

              {notificationData.length > 0 && (
                <div className="border-t border-neutral-800 bg-neutral-900 px-4 py-3">
                  <button
                    type="button"
                    onClick={() => {
                      onOpenAllNotifications();
                      onClosePopover();
                    }}
                    className="block w-full text-center text-sm text-blue-500 hover:text-blue-400"
                  >
                    View all notifications
                  </button>
                </div>
              )}
            </div>
          </Popover.Panel>
        </Transition>
      </Popover>

      <div className="hidden px-2 md:flex md:flex-shrink-0 md:items-center">
        <Popover as="div" className="relative ml-3">
          <div>
            <Popover.Button
              onClick={onOpenUserPopover}
              className="flex rounded-full bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            >
              <span className="sr-only">Open user menu</span>
              {pfp ? (
                <img
                  className="h-10 w-10 rounded-full border border-white bg-neutral-900"
                  src={pfp}
                  loading="lazy"
                  alt={username ? `${username} avatar` : 'User avatar'}
                />
              ) : (
                <span className="block h-10 w-10 rounded-full border border-white bg-neutral-900" />
              )}
            </Popover.Button>
          </div>
          <Transition
            as={Fragment}
            enter="transition ease-out duration-200"
            enterFrom="transform opacity-0 scale-95"
            enterTo="transform opacity-100 scale-100"
            leave="transition ease-in duration-75"
            leaveFrom="transform opacity-100 scale-100"
            leaveTo="transform opacity-0 scale-95"
          >
            <Popover.Panel className="absolute right-0 z-40 mt-2 w-48 origin-top-right overflow-hidden rounded-md bg-neutral-800 text-sm shadow-md shadow-black/30 ring-1 ring-black ring-opacity-5 focus:outline-none">
              <div className="flex w-full items-center">
                <Link
                  href={`/users/${username}`}
                  className="flex w-full px-4 py-3 text-neutral-50 hover:bg-neutral-700"
                >
                  <UserCircleIcon className="mr-4 block h-6 w-6" aria-hidden="true" />
                  Profile
                </Link>
              </div>
              <div className="flex w-full items-center">
                <Link
                  href="/settings"
                  className="flex w-full px-4 py-3 text-neutral-50 hover:bg-neutral-700"
                >
                  <Cog6ToothIcon className="mr-4 block h-6 w-6" aria-hidden="true" />
                  Settings
                </Link>
              </div>
              <a
                href="https://ctfguide.hellonext.co/b/feedback"
                className="hidden flex w-full px-4 py-3 text-neutral-50 hover:bg-neutral-700"
              >
                <PencilSquareIcon className="mr-4 block h-6 w-6" aria-hidden="true" />
                Feedback
              </a>
              <Link
                href="/report"
                className="hidden flex w-full px-4 py-3 text-neutral-50 hover:bg-neutral-700"
              >
                <ShieldExclamationIcon className="mr-4 block h-6 w-6" aria-hidden="true" />
                Report
              </Link>

              <Link
                href="/report"
                className="flex w-full px-4 py-3 text-neutral-50 hover:bg-neutral-700"
              >
                <ShieldExclamationIcon className="mr-4 block h-6 w-6" aria-hidden="true" />
                Report an Issue
              </Link>

              {role === 'ADMIN' && (
                <Link
                  href="/moderation"
                  className="flex w-full px-4 py-3 text-neutral-50 hover:bg-neutral-700"
                >
                  <ShieldCheckIcon className="mr-4 block h-6 w-6" aria-hidden="true" />
                  Moderation
                </Link>
              )}

              <button
                type="button"
                onClick={onLogout}
                className="flex w-full cursor-pointer px-4 py-3 text-neutral-50 hover:bg-neutral-700"
              >
                <ArrowRightIcon className="mr-4 block h-6 w-6" aria-hidden="true" />
                Sign out
              </button>
            </Popover.Panel>
          </Transition>
        </Popover>
      </div>
    </div>
  );
}
