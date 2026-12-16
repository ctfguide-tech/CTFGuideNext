import { Fragment } from 'react';
import Link from 'next/link';
import { Dialog, Transition } from '@headlessui/react';
import { CheckIcon } from '@heroicons/react/20/solid';

const INCLUDED_FEATURES = [
  'Priority machine access',
  'Machines with GUI',
  'Access to more operating systems',
  'Longer machine times',
  'CTFGuide Pro flair on your profile, comments, and created content',
];

export function DashboardUpgradeModal({ open, onClose }) {
  return (
    <Transition.Root show={open} as={Fragment}>
      <Dialog as="div" className="relative z-50" onClose={onClose}>
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-200"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-150"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-black bg-opacity-70 backdrop-blur-sm" />
        </Transition.Child>

        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="bg-neutral-900 bg-opacity-70 w-full min-h-full py-24 sm:py-32">
            <div className="mx-auto max-w-7xl px-6 lg:px-8">
              <Dialog.Panel>
                <div className="mx-auto max-w-3xl sm:text-center">
                  <Dialog.Title
                    as="h2"
                    className="text-3xl font-bold tracking-tight text-white sm:text-4xl"
                  >
                    Upgrade to CTFGuide <span className="text-yellow-500">Pro</span>
                  </Dialog.Title>
                </div>
                <div className="mx-auto mt-10 max-w-2xl rounded-3xl sm:mt-10 lg:mx-0 lg:flex lg:max-w-none bg-neutral-800 border-none">
                  <div className="p-8 sm:p-10 lg:flex-auto">
                    <h3 className="text-2xl font-bold tracking-tight text-white">
                      Monthly Subscription
                    </h3>
                    <p className="mt-6 text-base leading-7 text-white">
                      Enjoy our core features for free and upgrade to get perks like priority
                      access to terminals, custom container images, customization perks, and more!
                    </p>
                    <div className="mt-10 flex items-center gap-x-4">
                      <h4 className="flex-none text-lg font-semibold leading-6 text-blue-600">
                        What&apos;s included
                      </h4>
                      <div className="h-px flex-auto bg-gray-100" />
                    </div>
                    <ul className="mt-8 grid grid-cols-1 gap-4 text-sm leading-6 text-white sm:grid-cols-2 sm:gap-6">
                      {INCLUDED_FEATURES.map((feature) => (
                        <li key={feature} className="flex gap-x-3">
                          <CheckIcon
                            className="h-6 w-5 flex-none text-blue-600"
                            aria-hidden="true"
                          />
                          {feature}
                        </li>
                      ))}
                    </ul>

                    <button
                      type="button"
                      onClick={onClose}
                      className="mt-6 px-4 py-1 bg-neutral-900 hover:bg-neutral-700 text-white"
                    >
                      No, thanks.
                    </button>
                  </div>

                  <div className="-mt-2 p-2 lg:mt-0 lg:w-full lg:max-w-md lg:flex-shrink-0">
                    <div className="rounded-2xl bg-neutral-700 h-full text-center ring-1 ring-inset ring-gray-900/5 lg:flex lg:flex-col lg:justify-center">
                      <div className="mx-auto max-w-xs px-8">
                        <p className="text-base font-semibold text-white">Billed monthly</p>
                        <p className="mt-6 flex items-baseline justify-center gap-x-2">
                          <span className="text-5xl font-bold tracking-tight text-white">$5</span>
                          <span className="text-sm font-semibold leading-6 tracking-wide text-white">
                            USD
                          </span>
                        </p>
                        <Link
                          href="/settings/billing"
                          className="mt-10 block w-full rounded-md bg-blue-600 px-3 py-2 text-center text-sm font-semibold text-white shadow-sm hover:bg-blue-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                        >
                          Subscribe
                        </Link>
                        <p className="mt-6 text-xs leading-5 text-white">
                          Invoices and receipts available for easy company reimbursement
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </Dialog.Panel>
            </div>
          </div>
        </div>
      </Dialog>
    </Transition.Root>
  );
}
