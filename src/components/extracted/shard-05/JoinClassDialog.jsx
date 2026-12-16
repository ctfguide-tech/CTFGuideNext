import { Fragment } from 'react';
import { Dialog, Transition } from '@headlessui/react';

export default function JoinClassDialog({
  open,
  onClose,
  joinCode,
  onJoinCodeChange,
  message,
  color,
  onJoinClass,
}) {
  return (
    <Transition.Root show={open} as={Fragment}>
      <Dialog as="div" className="fixed inset-0 z-10 overflow-y-auto" onClose={onClose}>
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="z-2 fixed inset-0 bg-black bg-opacity-75 transition-opacity" aria-hidden="true" />
        </Transition.Child>
        <div className="flex min-h-screen items-center justify-center">
          <Transition.Child
            as={Fragment}
            enter="ease-out duration-300"
            enterFrom="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
            enterTo="opacity-100 translate-y-0 sm:scale-100"
            leave="ease-in duration-200"
            leaveFrom="opacity-100 translate-y-0 sm:scale-100"
            leaveTo="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
          >
            <Dialog.Panel className="transform overflow-hidden rounded-lg bg-neutral-800/90 border border-neutral-700/50 px-8 pb-6 pt-5 text-left shadow-xl transition-[opacity,transform] sm:my-8 sm:align-middle max-w-md w-full backdrop-blur-xl">
              <div className="w-full">
                <div className="mx-auto mt-3">
                  <button
                    type="button"
                    aria-label="Close join class modal"
                    onClick={onClose}
                    className="absolute right-4 top-4 text-neutral-400 hover:text-white transition-colors"
                  >
                    <i className="fas fa-times text-lg" aria-hidden="true" />
                  </button>

                  <div className="text-center mb-6">
                    <div className="mx-auto w-12 h-12 bg-blue-500/10 rounded-full flex items-center justify-center mb-4">
                      <i className="fas fa-sign-in-alt text-blue-500 text-xl" aria-hidden="true" />
                    </div>
                    <Dialog.Title as="h3" className="text-2xl font-semibold text-white">
                      Join a Class
                    </Dialog.Title>
                    <p className="text-neutral-400 text-sm mt-2">
                      Enter the class code provided by your teacher
                    </p>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label htmlFor="joinCode" className="block text-sm font-medium text-neutral-300 mb-1.5">
                        Class code
                      </label>
                      <input
                        id="joinCode"
                        value={joinCode}
                        onChange={(event) => onJoinCodeChange(event.target.value)}
                        placeholder="Enter class code"
                        className="w-full px-4 py-3 rounded-lg bg-neutral-900/50 text-white placeholder-neutral-400 border border-neutral-700 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-colors"
                      />
                    </div>
                    {message && (
                      <p className={`text-sm ${color === 'green' ? 'text-green-400' : 'text-red-400'}`}>
                        {message}
                      </p>
                    )}
                  </div>

                  <div className="mt-6 flex flex-col-reverse sm:flex-row gap-3 sm:gap-4">
                    <button
                      type="button"
                      onClick={onClose}
                      className="w-full sm:w-1/2 px-4 py-2.5 rounded-lg bg-neutral-700/50 text-white hover:bg-neutral-700 transition-colors border border-neutral-600"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={onJoinClass}
                      className="w-full sm:w-1/2 px-4 py-2.5 rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
                    >
                      <i className="fas fa-sign-in-alt" aria-hidden="true" />
                      Join Class
                    </button>
                  </div>
                </div>
              </div>
            </Dialog.Panel>
          </Transition.Child>
        </div>
      </Dialog>
    </Transition.Root>
  );
}
