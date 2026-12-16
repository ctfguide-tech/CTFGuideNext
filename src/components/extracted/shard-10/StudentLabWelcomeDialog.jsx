import { Fragment } from 'react';
import { Dialog, Transition } from '@headlessui/react';

export function StudentLabWelcomeDialog({ open, onClose }) {
  return (
    <Transition.Root show={open} as={Fragment}>
      <Dialog as="div" className="relative z-10" onClose={onClose}>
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
              <Dialog.Panel className="relative w-full max-w-6xl transform overflow-hidden rounded-lg border bg-gradient-to-r from-neutral-900 to-black px-4 text-left shadow-lg shadow-neutral-800 transition-[opacity,transform]">
                <div className="mt-3 w-full px-10 pb-14 sm:mt-5">
                  <Dialog.Title as="h2" className="mb-2 mt-12 text-center text-2xl text-white">
                    Welcome to your CTFGuide Lab enviroment!
                  </Dialog.Title>
                  <div className="space-y-4 text-white">
                    <div>
                      <b className="text-xl">Introduction</b>
                      <p className="mt-1">
                        CTFGuide Labs are a safe enviroment for you to practice your skills in a
                        real world enviroment. When you&apos;re ready to start working on your
                        assignment, click the green &quot;Launch Terminal&quot; button. This will
                        boot up a computer for you in the cloud. This can take around 30 seconds to
                        a minute depending on the configuration.
                      </p>
                    </div>

                    <div>
                      <b className="text-xl">Environment Rules</b>
                      <ul className="ml-10 mt-1 list-disc">
                        <li>
                          Modifying the .disregard directory will rest your session. This directory
                          holds important files for your session to run.
                        </li>
                        <li>
                          Attempting to modify with any of our recording/streaming mechanisms will
                          cause your session to reset.
                        </li>
                        <li>Interfering with background tasks will result in a session reset.</li>
                        <li>Do not attempt to brute force or DOS any of the machines.</li>
                        <li>Do not attempt to attack CTFGuide infrastructure.</li>
                        <li>
                          Long intensive jobs that aren&apos;t related to the challenge are
                          prohibited.
                        </li>
                        <li>
                          Doing things that are obviously unrelated to the challenge will result in
                          a warning and if it occurs again will result in a session reset.
                        </li>
                      </ul>
                    </div>

                    <p>
                      We realize these rules may sound intimidating, but ideally if you just normally
                      work on the problem you will not experience any issues.
                    </p>

                    <div>
                      <b className="text-xl text-white">Transparency Notice</b>
                      <p className="mt-1">
                        CTFGuide will use AI to automatically grade your assignment. Your teacher
                        has specified parameters for us to grade you on. We will only use footage
                        from your terminal when making a decision. Your terminal is constantly
                        talking with our servers.
                      </p>
                    </div>
                  </div>

                  <div className="mx-auto mt-10 text-center">
                    <button
                      type="button"
                      onClick={() => onClose(false)}
                      className="mx-auto rounded-lg bg-blue-600 px-2 py-1 text-center text-xl text-white"
                    >
                      Start Hacking!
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
