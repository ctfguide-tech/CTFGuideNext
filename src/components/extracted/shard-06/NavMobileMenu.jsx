import Link from 'next/link';
import { Disclosure, Transition } from '@headlessui/react';
import { ShieldCheckIcon, Cog6ToothIcon, UserCircleIcon, ArrowRightIcon } from '@heroicons/react/24/outline';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSearch } from '@fortawesome/free-solid-svg-icons';
import { UpgradeProLink } from '@/components/nav/UpgradeProLink';

export function NavMobileMenu({ open, panelRef, username, guestAllowed, role, onLogout, onOpenSearch }) {
  return (
    <Transition
      show={open}
      enter="transition ease-out duration-200"
      enterFrom="opacity-0 transform -translate-y-1"
      enterTo="opacity-100 transform translate-y-0"
      leave="transition ease-in duration-150"
      leaveFrom="opacity-100 transform translate-y-0"
      leaveTo="opacity-0 transform -translate-y-1"
    >
      <Disclosure.Panel ref={panelRef} className="lg:hidden">
        <div className="space-y-1 bg-neutral-800/50 pb-3 pt-2">
          <Disclosure.Button
            as={Link}
            href="/dashboard"
            className="block border-l-4 border-transparent py-2 pl-3 pr-4 text-base font-medium text-gray-300 hover:border-gray-300 hover:text-gray-100 sm:pl-5 sm:pr-6"
          >
            Dashboard
          </Disclosure.Button>
          <Disclosure.Button
            as={Link}
            href="/learn/modules"
            className="block border-l-4 border-transparent py-2 pl-3 pr-4 text-base font-medium text-gray-300 hover:border-gray-300 hover:text-gray-100 sm:pl-5 sm:pr-6"
          >
            Learn
          </Disclosure.Button>
          <Disclosure.Button
            as={Link}
            href="/practice"
            className="block border-l-4 border-transparent py-2 pl-3 pr-4 text-base font-medium text-gray-300 hover:border-gray-300 hover:text-gray-100 sm:pl-5 sm:pr-6"
          >
            Practice
          </Disclosure.Button>
          {!guestAllowed && (
            <Disclosure.Button
              as={Link}
              href="/terminal"
              className="block border-l-4 border-transparent py-2 pl-3 pr-4 text-base font-medium text-gray-300 hover:border-gray-300 hover:text-gray-100 sm:pl-5 sm:pr-6"
            >
              Terminal sessions
            </Disclosure.Button>
          )}
          <Disclosure.Button
            as={Link}
            href="/leaderboards"
            className="block border-l-4 border-transparent py-2 pl-3 pr-4 text-base font-medium text-gray-300 hover:border-gray-300 hover:text-gray-100 sm:pl-5 sm:pr-6"
          >
            Leaderboards
          </Disclosure.Button>
          <Disclosure.Button
            as={Link}
            href="/groups"
            className="block border-l-4 border-transparent py-2 pl-3 pr-4 text-base font-medium text-gray-300 hover:border-gray-300 hover:text-gray-100 sm:pl-5 sm:pr-6"
          >
            Classes
          </Disclosure.Button>
        </div>

        <div className="border-t border-neutral-800 bg-neutral-800/50 pb-3 pt-4">
          <div className="space-y-1">
            {!guestAllowed && role === 'USER' && (
              <div className="px-4 py-2 sm:px-6">
                <UpgradeProLink role={role} />
              </div>
            )}
            <Disclosure.Button
              as={Link}
              href={`/users/${username}`}
              className="hover-bg-neutral-900 flex block px-4 py-2 text-base font-medium text-gray-300 hover:text-gray-100 sm:px-6"
            >
              <UserCircleIcon className="mr-4 block h-6 w-6" aria-hidden="true" />
              Profile
            </Disclosure.Button>
            <Disclosure.Button
              as={Link}
              href="/settings"
              className="hover-bg-neutral-900 flex block px-4 py-2 text-base font-medium text-gray-300 hover:text-gray-100 sm:px-6"
            >
              <Cog6ToothIcon className="mr-4 block h-6 w-6" aria-hidden="true" />
              Settings
            </Disclosure.Button>

            {role === 'ADMIN' && (
              <Disclosure.Button
                as={Link}
                href="/moderation"
                className="flex w-full items-center px-4 py-2 text-base font-medium text-gray-300 hover:bg-neutral-800 hover:text-white sm:px-6"
              >
                <ShieldCheckIcon className="mr-4 h-6 w-6" aria-hidden="true" />
                Moderation
              </Disclosure.Button>
            )}
            <Disclosure.Button
              as="button"
              type="button"
              onClick={onLogout}
              className="flex w-full cursor-pointer px-4 py-2 text-base font-medium text-red-500 hover:text-red-400 sm:px-6"
            >
              <ArrowRightIcon className="mr-4 block h-6 w-6" aria-hidden="true" />
              Sign out
            </Disclosure.Button>
          </div>
        </div>

        <div className="border-t border-neutral-800 bg-neutral-800/50 pb-3 pt-4">
          <div className="px-4">
            <button
              type="button"
              className="flex w-full items-center rounded-lg border border-transparent bg-neutral-800 px-4 py-2 text-sm text-neutral-500 placeholder-gray-300 hover:cursor-pointer hover:text-neutral-50 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-blue-500"
              onClick={onOpenSearch}
            >
              <FontAwesomeIcon icon={faSearch} className="mr-1 h-3 w-3" />
              <span>Search for anything</span>
            </button>
          </div>
        </div>
      </Disclosure.Panel>
    </Transition>
  );
}
