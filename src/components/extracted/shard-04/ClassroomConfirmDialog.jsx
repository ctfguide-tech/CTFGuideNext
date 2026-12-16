import { Fragment } from 'react';
import { Dialog, Transition } from '@headlessui/react';

export function ClassroomConfirmDialog({ open, onClose, message, loading, onConfirm }) {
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
            <Dialog.Panel
              style={{
                fontFamily: 'Poppins, sans-serif',
                backgroundColor: '#161716',
              }}
              className="transform overflow-hidden rounded-lg bg-neutral-700 px-40 pb-4 pt-5 text-left shadow-xl transition-[opacity,transform] sm:my-8 sm:align-middle"
            >
              <div className="w-full">
                <div className="mx-auto mt-3 text-center sm:mt-5" style={{ width: '350px' }}>
                  <Dialog.Title as="h2" className="text-center text-xl text-white">
                    {message}
                  </Dialog.Title>
                  <div className="mx-auto mt-8 w-full pb-5 text-center">
                    <button
                      type="button"
                      disabled={loading}
                      onClick={onConfirm}
                      className="rounded-lg bg-neutral-800 px-4 py-2 text-white hover:bg-neutral-600/50"
                    >
                      Confirm{' '}
                      {loading ? <i className="fas fa-spinner fa-spin" aria-hidden="true" /> : null}
                    </button>
                    <button
                      type="button"
                      onClick={() => onClose(false)}
                      className="ml-4 rounded-lg bg-neutral-800 px-4 py-2 text-white hover:bg-neutral-600/50"
                    >
                      Cancel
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
