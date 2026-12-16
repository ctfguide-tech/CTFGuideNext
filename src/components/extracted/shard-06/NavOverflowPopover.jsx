import { Fragment } from 'react';
import Link from 'next/link';
import { Popover, Transition } from '@headlessui/react';
import {
  PencilSquareIcon,
  EllipsisVerticalIcon,
  UserGroupIcon,
} from '@heroicons/react/24/outline';

export function NavOverflowPopover() {
  return (
    <Popover className="relative hidden md:block lg:inline-flex xl:block 2xl:hidden">
      <Popover.Button
        aria-label="More navigation links"
        className="ring-none inline-flex items-center p-2 text-gray-400 outline-none hover:text-white"
      >
        <EllipsisVerticalIcon className="mt-3 h-6 w-6" aria-hidden="true" />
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
        <Popover.Panel
          className="absolute z-[9999] w-64 transform px-4 sm:px-0"
          style={{ position: 'fixed' }}
        >
          <div className="overflow-hidden rounded-xl shadow-lg ring-1 ring-black/5">
            <div className="relative bg-neutral-900 p-3">
              <Link
                href="/create"
                className="flex items-center space-x-3 rounded-lg px-4 py-3 text-base text-gray-300 transition-colors hover:bg-neutral-800 hover:text-white"
              >
                <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-neutral-800 text-white">
                  <PencilSquareIcon className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="font-medium">Create</p>
                  <p className="text-sm text-gray-500">Design your own challenges</p>
                </div>
              </Link>

              <Link
                href="/groups"
                className="mt-2 flex items-center space-x-3 rounded-lg px-4 py-3 text-base text-gray-300 transition-colors hover:bg-neutral-800 hover:text-white"
              >
                <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-neutral-800 text-white">
                  <UserGroupIcon className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="font-medium">Classrooms</p>
                  <p className="text-sm text-gray-500">Join or manage your classes</p>
                </div>
              </Link>
            </div>
          </div>
        </Popover.Panel>
      </Transition>
    </Popover>
  );
}
