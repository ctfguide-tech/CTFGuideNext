import { Fragment } from 'react';
import { Dialog, Transition } from '@headlessui/react';

export function LoadLessonModal({
  showModal,
  onClose,
  jsonInput,
  setJsonInput,
  loadError,
  onLoadLesson,
}) {
  return (
    <Transition.Root show={showModal} as={Fragment}>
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
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" />
        </Transition.Child>

        <div className="fixed inset-0 z-10 flex items-center justify-center overflow-y-auto p-4">
          <Dialog.Panel className="w-full max-w-2xl rounded-xl border border-neutral-700 bg-neutral-800 p-6">
            <div className="-mx-6 -mt-6 flex items-center justify-between rounded-t-xl bg-gradient-to-r from-blue-800/80 to-blue-600/50 px-6 py-4">
              <Dialog.Title as="h3" className="text-lg font-medium text-white">
                Load Lesson
              </Dialog.Title>
              <button
                type="button"
                aria-label="Close modal"
                onClick={onClose}
                className="text-neutral-400 transition-colors hover:text-white"
              >
                <i className="fas fa-times" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-6 space-y-4">
              <div className="relative">
                <label
                  htmlFor="load-lesson-json-input"
                  className="mb-1 block text-sm font-medium text-neutral-300"
                >
                  Lesson JSON
                </label>
                <textarea
                  id="load-lesson-json-input"
                  value={jsonInput}
                  onChange={(e) => setJsonInput(e.target.value)}
                  className="h-64 w-full rounded-xl border border-neutral-700/30 bg-neutral-900/50 p-4 font-mono text-sm text-white transition-colors focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20"
                  placeholder="Paste your lesson JSON here..."
                />
              </div>

              {loadError && (
                <div className="flex items-center space-x-2 text-sm text-red-400">
                  <i className="fas fa-exclamation-circle" aria-hidden="true" />
                  <span>{loadError}</span>
                </div>
              )}

              <div className="flex justify-end space-x-2 pt-4">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-neutral-400 transition-colors hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={onLoadLesson}
                  disabled={!jsonInput.trim()}
                  className="flex items-center space-x-2 rounded-lg bg-blue-500 px-4 py-2 text-white transition-colors hover:bg-blue-600 disabled:opacity-50"
                >
                  <i className="fas fa-file-import" aria-hidden="true" />
                  <span>Load Lesson</span>
                </button>
              </div>
            </div>
          </Dialog.Panel>
        </div>
      </Dialog>
    </Transition.Root>
  );
}
