import { Fragment } from 'react';
import { Dialog, Transition } from '@headlessui/react';

export function AvatarUploadModal({
  open,
  onClose,
  pfp,
  previewUrl,
  onFileChange,
  onDrop,
  onSave,
}) {
  return (
    <Transition.Root show={open} as={Fragment}>
      <Dialog as="div" className="fixed z-10 inset-0 overflow-y-auto" onClose={onClose}>
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div
            className="fixed inset-0 bg-gray-900 bg-opacity-75 transition-opacity"
            aria-hidden="true"
          />
        </Transition.Child>

        <div className="flex items-end justify-center min-h-screen pt-4 px-4 text-center sm:block sm:p-0">
          <Transition.Child
            as={Fragment}
            enter="ease-out duration-300"
            enterFrom="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
            enterTo="opacity-100 translate-y-0 sm:scale-100"
            leave="ease-in duration-200"
            leaveFrom="opacity-100 translate-y-0 sm:scale-100"
            leaveTo="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
          >
            <Dialog.Panel
              style={{ backgroundColor: '#161716' }}
              className="max-w-6xl relative inline-block align-bottom w-5/6 bg-gray-900 border border-gray-700 rounded-lg px-20 pt-10 pb-10 text-left overflow-hidden shadow-xl transform transition-[opacity,transform] sm:my-8 sm:align-middle"
            >
              <div className="mt-3 sm:mt-5">
                <Dialog.Title as="h2" className="text-white text-4xl text-center pb-10">
                  Change Profile Picture
                </Dialog.Title>
                <div className="grid grid-cols-2 justify-center items-center">
                  <div className="mx-20 h-80 w-80 flex items-center justify-center">
                    <div className="mx-10">
                      {pfp && (
                        <img
                          className="h-48 w-48 border border-neutral-800 rounded-full sm:h-48 sm:w-48"
                          src={pfp}
                          alt="Current avatar"
                        />
                      )}
                      <p className="text-white text-xl text-center font-bold -mx-6 mt-7">
                        Current Profile Picture
                      </p>
                    </div>
                  </div>

                  <label
                    htmlFor="profileImageInput"
                    onDrop={onDrop}
                    onDragOver={(e) => e.preventDefault()}
                    className="h-72 w-80 border border-neutral-800 mx-20 relative rounded-lg p-4 text-center cursor-pointer flex items-center justify-center"
                  >
                    {previewUrl ? (
                      <div>
                        <img
                          src={previewUrl}
                          alt="Selected avatar preview"
                          className="mx-auto h-48 w-48 object-cover rounded-full"
                        />
                        <p className="text-white text-xl text-center font-bold -mx-6 mt-7">
                          New Profile Picture
                        </p>
                      </div>
                    ) : (
                      <div>
                        <svg
                          className="mx-auto h-12 w-12 text-gray-400"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                          aria-hidden="true"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M12 4v16m8-8H4"
                          />
                        </svg>
                        <p className="mt-5 text-sm text-gray-400">
                          Click here or Drag an item to upload
                        </p>
                      </div>
                    )}
                  </label>
                  <input
                    className="hidden"
                    type="file"
                    id="profileImageInput"
                    onChange={onFileChange}
                    accept="image/*"
                  />
                </div>
                <div className="grid grid-cols-2 pt-5">
                  <div className="flex items-center justify-end">
                    <button
                      type="button"
                      className="border border-neutral-700 mx-3 rounded-md w-20 text-white py-2 bg-neutral-800 hover:text-neutral-400"
                      onClick={onClose}
                    >
                      Close
                    </button>
                  </div>
                  <div className="flex items-center justify-start">
                    <button
                      type="button"
                      className="border border-neutral-700 mx-3 rounded-md w-20 text-white py-2 bg-green-900 hover:text-neutral-400"
                      onClick={onSave}
                    >
                      Save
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
