import { Fragment } from 'react';
import { Dialog, Transition } from '@headlessui/react';

export function PublishWriteupDialog({ open, onClose, onPublish }) {
  return (
    <Transition appear show={open} as={Fragment}>
      <Dialog as="div" className="relative z-50" onClose={onClose}>
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-black bg-opacity-70 backdrop-blur-sm" />
        </Transition.Child>

        <div className="fixed inset-0 overflow-y-auto">
          <div className="bg-neutral-900 bg-opacity-70 w-full min-h-full py-24 sm:py-32">
            <div className="mx-auto max-w-7xl px-6 lg:px-8">
              <div className="mx-auto max-w-md">
                <Dialog.Panel className="pb-10 pt-4 px-4 shadow sm:px-10 bg-neutral-800">
                  <i className="fas fa-globe text-3xl text-white mt-10" aria-hidden="true" />
                  <Dialog.Title as="h1" className="text-white text-xl font-semibold mt-2">
                    Publish your writeup
                  </Dialog.Title>

                  <p className="text-white mt-2">
                    Ready to publish your hard work?
                    <br />
                    <br />
                    Before publishing make sure you&apos;re following these rules:
                  </p>

                  <ul className="text-white ml-10 text-sm mb-10 mt-3 list-disc space-y-1">
                    <li>No profanity or offensive language.</li>
                    <li>No content that violates DMCA regulations.</li>
                    <li>No content that breaks any laws.</li>
                    <li>Ensure your writeup is clear and easy to understand.</li>
                    <li>Do not plagiarize. All writeups should be your own work.</li>
                    <li>
                      Respect the privacy of others. Do not share personal information without consent.
                    </li>
                  </ul>

                  <button
                    type="button"
                    onClick={onPublish}
                    className="px-4 py-1 mb-10 bg-green-600 hover:bg-green-500 text-white"
                  >
                    Let&apos;s do it!
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className="ml-2 px-4 py-1 bg-yellow-600 hover:bg-yellow-500 text-white"
                  >
                    Nevermind.
                  </button>
                </Dialog.Panel>
              </div>
            </div>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
}

export function DeleteWriteupDialog({ open, onClose, onConfirmDelete }) {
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
              <Dialog.Panel className="w-full max-w-md transform overflow-hidden rounded-2xl bg-neutral-800 p-6 text-left align-middle shadow-xl transition-[opacity,transform]">
                <Dialog.Title as="h3" className="text-lg font-medium leading-6 text-white">
                  Confirm Deletion
                </Dialog.Title>
                <div className="mt-2">
                  <p className="text-sm text-gray-300">
                    Are you sure you want to delete this writeup? This action cannot be undone.
                  </p>
                </div>

                <div className="mt-4">
                  <button
                    type="button"
                    className="transition-colors duration-100 inline-flex justify-center rounded-md border border-transparent bg-red-900 px-4 py-2 text-sm font-medium text-white hover:bg-red-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
                    onClick={onConfirmDelete}
                  >
                    Yes, Delete
                  </button>
                  <button
                    type="button"
                    className="transition-colors duration-100 ml-2 inline-flex justify-center rounded-md border border-transparent bg-blue-900 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
                    onClick={onClose}
                  >
                    Cancel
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

export function YoutubeVideoDialog({
  open,
  onClose,
  videoDraft,
  onVideoDraftChange,
  onInsertVideo,
}) {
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
              <Dialog.Panel className="w-full max-w-md transform overflow-hidden rounded-2xl bg-neutral-800 p-6 text-left align-middle shadow-xl transition-[opacity,transform]">
                <Dialog.Title as="h3" className="text-lg font-medium leading-6 text-white">
                  Enter YouTube Video Link
                </Dialog.Title>
                <div className="mt-2">
                  <label
                    htmlFor="youtube-video-link"
                    className="block text-sm font-medium text-neutral-300 mb-1.5"
                  >
                    YouTube Video Link
                  </label>
                  <input
                    id="youtube-video-link"
                    type="text"
                    value={videoDraft}
                    onChange={(event) => onVideoDraftChange(event.target.value)}
                    className="w-full px-3 py-2 bg-neutral-900 border border-neutral-800/50 text-white rounded-md"
                    placeholder="YouTube Video Link"
                  />
                </div>

                <div className="mt-4">
                  <button
                    type="button"
                    className="transition-colors duration-100 inline-flex justify-center rounded-md border border-transparent bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
                    onClick={onInsertVideo}
                  >
                    Insert Video
                  </button>
                  <button
                    type="button"
                    className="transition-colors duration-100 ml-2 inline-flex justify-center rounded-md border border-transparent bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
                    onClick={onClose}
                  >
                    Cancel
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
