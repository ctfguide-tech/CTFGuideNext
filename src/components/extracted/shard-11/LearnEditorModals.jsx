import { Fragment } from 'react';
import { Dialog, Transition } from '@headlessui/react';

export function NewLessonModal({
  showModal,
  onClose,
  title,
  setTitle,
  description,
  setDescription,
  category,
  setCategory,
  onCreateLesson,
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
          <Dialog.Panel className="w-full max-w-md rounded-xl border border-neutral-700 bg-neutral-800 p-6">
            <Dialog.Title as="h3" className="mb-4 text-lg font-medium text-white">
              Create New Lesson
            </Dialog.Title>
            <div className="space-y-4">
              <div>
                <label
                  htmlFor="new-lesson-title"
                  className="mb-1 block text-sm font-medium text-neutral-300"
                >
                  Title
                </label>
                <input
                  id="new-lesson-title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full rounded-lg border border-neutral-700 bg-neutral-900 px-3 py-2 text-white focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20"
                  placeholder="Enter lesson title"
                />
              </div>
              <div>
                <label
                  htmlFor="new-lesson-description"
                  className="mb-1 block text-sm font-medium text-neutral-300"
                >
                  Description
                </label>
                <textarea
                  id="new-lesson-description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="h-24 w-full rounded-lg border border-neutral-700 bg-neutral-900 px-3 py-2 text-white focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20"
                  placeholder="Enter lesson description"
                />
              </div>
              <div>
                <label
                  htmlFor="new-lesson-category"
                  className="mb-1 block text-sm font-medium text-neutral-300"
                >
                  Category
                </label>
                <select
                  id="new-lesson-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-lg border border-neutral-700 bg-neutral-900 px-3 py-2 text-white focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20"
                >
                  <option value="GENERAL">General</option>
                  <option value="PROGRAMMING">Programming</option>
                  <option value="CYBERSECURITY">Cybersecurity</option>
                  <option value="NETWORKING">Networking</option>
                </select>
              </div>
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
                  onClick={onCreateLesson}
                  disabled={!title.trim()}
                  className="rounded-lg bg-blue-500 px-4 py-2 text-white transition-colors hover:bg-blue-600 disabled:opacity-50"
                >
                  Create Lesson
                </button>
              </div>
            </div>
          </Dialog.Panel>
        </div>
      </Dialog>
    </Transition.Root>
  );
}

export function ImportLessonModal({
  showModal,
  onClose,
  fileInputRef,
  onFileSelect,
  projectJsonInput,
  setProjectJsonInput,
  importError,
  onImport,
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
          <Dialog.Panel className="w-full max-w-md rounded-xl border border-neutral-700 bg-neutral-800 p-6">
            <Dialog.Title as="h3" className="mb-4 text-lg font-medium text-white">
              Import Lesson
            </Dialog.Title>
            <div className="space-y-4">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full rounded-xl border-2 border-dashed border-neutral-700 p-4 text-neutral-400 transition-colors hover:border-blue-500/50 hover:bg-blue-500/5 hover:text-blue-400"
              >
                <i className="fas fa-file-upload mb-2 text-2xl" aria-hidden="true" />
                <p>Click to upload JSON file</p>
                <p className="text-sm opacity-75">or drag and drop</p>
              </button>
              <label htmlFor="import-lesson-file" className="sr-only">
                Upload lesson JSON file
              </label>
              <input
                id="import-lesson-file"
                ref={fileInputRef}
                type="file"
                accept="application/json"
                onChange={onFileSelect}
                className="hidden"
              />
              <div className="text-center">
                <span className="text-neutral-500">or</span>
              </div>
              <div>
                <label
                  htmlFor="import-lesson-json"
                  className="mb-1 block text-sm font-medium text-neutral-300"
                >
                  JSON Content
                </label>
                <textarea
                  id="import-lesson-json"
                  value={projectJsonInput}
                  onChange={(e) => setProjectJsonInput(e.target.value)}
                  placeholder="Paste JSON content here..."
                  className="h-32 w-full rounded-xl border border-neutral-700 bg-neutral-900 p-3 text-sm text-white"
                />
              </div>
              {importError && <p className="text-sm text-red-400">{importError}</p>}
              <div className="flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-neutral-400 transition-colors hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={onImport}
                  disabled={!projectJsonInput}
                  className="rounded-lg bg-blue-500 px-4 py-2 text-white disabled:opacity-50"
                >
                  Import
                </button>
              </div>
            </div>
          </Dialog.Panel>
        </div>
      </Dialog>
    </Transition.Root>
  );
}
