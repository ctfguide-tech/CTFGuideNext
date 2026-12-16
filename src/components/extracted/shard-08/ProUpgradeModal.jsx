import Link from 'next/link';
import { Dialog } from '@headlessui/react';
import { CheckIcon } from '@heroicons/react/20/solid';

const INCLUDED_FEATURES = [
  'Priority machine access',
  'Machines with GUI',
  'Access to more operating systems',
  'Longer machine times',
  'CTFGuide Pro flair on your profile, comments, and created content',
];

export function ProUpgradeModal({ open, onClose }) {
  return (
    <Dialog as="div" className="fixed inset-0 z-50 overflow-y-auto" open={open} onClose={onClose}>
      <div className="fixed inset-0 bg-black bg-opacity-70 backdrop-blur-sm" aria-hidden="true" />
      <div className="relative flex min-h-screen items-center justify-center p-4">
        <Dialog.Panel className="w-full max-w-5xl rounded-3xl bg-neutral-800 text-white shadow-2xl">
          <div className="p-8 sm:p-10">
            <Dialog.Title as="h2" className="text-center text-3xl font-bold tracking-tight sm:text-4xl">
              Upgrade to CTFGuide <span className="text-yellow-500">Pro</span>
            </Dialog.Title>

            <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-3">
              <div className="lg:col-span-2">
                <h3 className="text-2xl font-bold tracking-tight">Monthly Subscription</h3>
                <p className="mt-4 text-base leading-7 text-neutral-200">
                  Enjoy our core features for free and upgrade to get perks like priority
                  access to terminals, custom container images, customization perks, and more!
                </p>

                <div className="mt-8 flex items-center gap-x-4">
                  <h4 className="flex-none text-lg font-semibold leading-6 text-blue-500">
                    What&apos;s included
                  </h4>
                  <div className="h-px flex-auto bg-neutral-600" />
                </div>

                <ul className="mt-6 grid grid-cols-1 gap-4 text-sm leading-6 sm:grid-cols-2">
                  {INCLUDED_FEATURES.map((feature) => (
                    <li key={feature} className="flex gap-x-3">
                      <CheckIcon className="h-6 w-5 flex-none text-blue-500" aria-hidden="true" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>

                <button
                  type="button"
                  onClick={onClose}
                  className="mt-6 rounded bg-neutral-900 px-4 py-1.5 text-white hover:bg-neutral-700"
                >
                  No, thanks.
                </button>
              </div>

              <div className="flex flex-col justify-center rounded-2xl bg-neutral-700 p-8 text-center">
                <p className="text-base font-semibold">Billed monthly</p>
                <p className="mt-4 flex items-baseline justify-center gap-x-2">
                  <span className="text-5xl font-bold tracking-tight">$5</span>
                  <span className="text-sm font-semibold tracking-wide">USD</span>
                </p>
                <Link
                  href="/settings/billing"
                  className="mt-8 block w-full rounded-md bg-blue-600 px-3 py-2 text-center text-sm font-semibold text-white shadow-sm hover:bg-blue-500"
                >
                  Subscribe
                </Link>
                <p className="mt-4 text-xs leading-5 text-neutral-200">
                  Invoices and receipts available for easy company reimbursement
                </p>
              </div>
            </div>
          </div>
        </Dialog.Panel>
      </div>
    </Dialog>
  );
}
