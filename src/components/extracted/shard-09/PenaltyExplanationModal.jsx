import { Fragment, useState } from 'react';
import { Dialog, Transition } from '@headlessui/react';

export function PenaltyExplanationModal({ open, setOpen }) {
  const [feedback, setFeedback] = useState('');

  return (
    <Transition.Root show={open} as={Fragment}>
      <Dialog as="div" className="relative z-10" onClose={setOpen}>
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-black bg-opacity-75 transition-opacity" />
        </Transition.Child>

        <div className="fixed inset-0 z-10 w-screen overflow-y-auto">
          <div className="flex min-h-full items-end justify-center p-4 text-center sm:items-center sm:p-0">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
              enterTo="opacity-100 translate-y-0 sm:scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 translate-y-0 sm:scale-100"
              leaveTo="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
            >
              <Dialog.Panel className="max-w-6xl relative transform overflow-hidden rounded-lg bg-neutral-900 px-4 pb-4 pt-5 text-left shadow-xl transition-[opacity,transform] sm:my-8 sm:p-6">
                <div className="mt-3 sm:mt-5">
                  <Dialog.Title as="h3" className="font-semibold leading-6 text-xl text-white">
                    Penalty Explanation
                  </Dialog.Title>
                  <div className="mt-2 mb-5">
                    <p className="text-md text-white">
                      When configuring this assignment, you requested that attempting to guess
                      locations was prohibited. Typically, the student wouldn&apos;t have been
                      penalized for changing to a directory that doesn&apos;t exist. But, because
                      they attempted to cd into a folder that they knew wasn&apos;t there after
                      running <span className="bg-black px-4">ls</span>, it can be assumed that they
                      were attempting to guess the location. As a result I gave a 5 point penalty.
                    </p>

                    <h4 className="text-md font-semibold text-white mt-4">
                      Was my penalty appropriate?
                    </h4>
                    <button
                      type="button"
                      className="mt-3 text-white bg-green-700 px-4 py-1 rounded-lg"
                    >
                      Yes
                    </button>
                    <button
                      type="button"
                      className="ml-2 text-white bg-red-700 px-4 py-1 rounded-lg"
                    >
                      No
                    </button>

                    <h4 className="text-md font-semibold text-white mt-4">
                      Do you have any feedback? The AI will try to improve its grading strategy.
                    </h4>
                    <label htmlFor="penalty-feedback" className="sr-only">
                      Penalty feedback
                    </label>
                    <textarea
                      id="penalty-feedback"
                      value={feedback}
                      onChange={(e) => setFeedback(e.target.value)}
                      className="bg-neutral-800 text-white w-full rounded-lg px-4 py-2 mt-2 border-none"
                      placeholder="Enter feedback here..."
                    />
                    <button
                      type="button"
                      className="mt-3 text-white bg-blue-700 px-4 py-1 rounded-lg"
                    >
                      Submit Feedback
                    </button>
                  </div>
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition.Root>
  );
}
