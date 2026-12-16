import { Fragment } from 'react';
import { Dialog, Transition } from '@headlessui/react';

export function ConfirmActionDialog({
  open,
  onClose,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  onConfirm,
  tone = 'neutral',
}) {
  const isAccentTone = tone === 'accent';

  return (
    <Transition.Root appear show={open} as={Fragment}>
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

        <div className="fixed inset-0 z-10 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4 text-center">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 scale-95"
              enterTo="opacity-100 scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 scale-100"
              leaveTo="opacity-0 scale-95"
            >
              <Dialog.Panel
                style={isAccentTone ? undefined : { backgroundColor: '#161716' }}
                className="w-full max-w-md transform overflow-hidden rounded-2xl bg-neutral-800 p-6 text-left align-middle shadow-xl transition-[opacity,transform]"
              >
                <Dialog.Title as="h3" className="text-lg font-medium leading-6 text-white">
                  {title}
                </Dialog.Title>
                {message && (
                  <div className="mt-2">
                    <p className="text-sm text-gray-300">{message}</p>
                  </div>
                )}

                <div className="mt-4 flex gap-2">
                  <button
                    type="button"
                    className={
                      isAccentTone
                        ? 'inline-flex justify-center rounded-md border border-transparent bg-blue-900 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2'
                        : 'rounded-lg bg-neutral-800 px-4 py-2 text-white hover:bg-neutral-600/50'
                    }
                    onClick={onConfirm}
                  >
                    {confirmLabel}
                  </button>
                  <button
                    type="button"
                    className={
                      isAccentTone
                        ? 'inline-flex justify-center rounded-md border border-transparent bg-red-900 px-4 py-2 text-sm font-medium text-white hover:bg-red-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2'
                        : 'rounded-lg bg-neutral-800 px-4 py-2 text-white hover:bg-neutral-600/50'
                    }
                    onClick={() => onClose(false)}
                  >
                    {cancelLabel}
                  </button>
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition.Root>
  );
}

export function TerminalChoiceDialog({
  open,
  onClose,
  useDiffTerminal,
  onUseExisting,
  onCreateNew,
}) {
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
              <Dialog.Panel className="border w-full max-w-6xl relative transform overflow-hidden rounded-lg shadow-lg shadow-neutral-800 bg-gradient-to-r from-neutral-900 to-black px-4 text-left transition-[opacity,transform]">
                <div className="mt-3 sm:mt-5 w-full pb-14 px-10">
                  <Dialog.Title as="h2" className="text-2xl mb-2 text-white text-center mt-12">
                    {useDiffTerminal
                      ? 'Continuing with this challenge will delete your previous terminal.'
                      : 'Would you like to use your existing terminal or create a new one?'}
                  </Dialog.Title>

                  <div className="mx-auto text-center mt-10 flex justify-center gap-4">
                    {!useDiffTerminal && (
                      <button
                        type="button"
                        onClick={onUseExisting}
                        className="bg-blue-600 text-xl text-white px-4 py-1 rounded-lg"
                      >
                        Use Existing Terminal
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={onCreateNew}
                      className="bg-blue-600 text-xl text-white px-4 py-1 rounded-lg"
                    >
                      {useDiffTerminal ? 'Continue' : 'Create New Terminal'}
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

export function EnvironmentInfoDialog({ open, onClose }) {
  return (
    <Transition appear show={open} as={Fragment}>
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
          <div className="fixed inset-0 bg-black bg-opacity-25" />
        </Transition.Child>

        <div className="fixed inset-0 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4 text-center">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 scale-95"
              enterTo="opacity-100 scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 scale-100"
              leaveTo="opacity-0 scale-95"
            >
              <Dialog.Panel className="w-full max-w-3xl transform overflow-hidden rounded-2xl bg-neutral-800 p-6 text-left align-middle shadow-xl transition-[opacity,transform]">
                <Dialog.Title as="h3" className="text-xl font-bold leading-6 text-white">
                  Environment Container Configuration
                </Dialog.Title>
                <div className="mt-4">
                  <img
                    src="/cycle.png"
                    alt="Container configuration execution lifecycle"
                    className="w-2/3 mx-auto"
                  />
                  <p className="text-lg text-white mt-4">
                    When we spin up your container, we will run the commands in this configuration
                    file. If you are modifying a fork, you should assume their configuration file
                    will be run first, then yours is run afterwards.
                    <br />
                    <br />
                    If you still have questions, please join our{' '}
                    <a
                      href="https://discord.gg/bH6gu3HCFF"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-500 hover:text-blue-700"
                    >
                      Discord
                    </a>{' '}
                    server.
                  </p>
                </div>

                <div className="mt-4">
                  <button
                    type="button"
                    className="inline-flex justify-center rounded-md border border-transparent bg-blue-900 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
                    onClick={onClose}
                  >
                    Got it, thanks!
                  </button>
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
}
