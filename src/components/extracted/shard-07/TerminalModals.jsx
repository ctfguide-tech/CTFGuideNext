import { Fragment, useState } from 'react';
import { Dialog, Transition } from '@headlessui/react';
import Confetti from 'react-confetti';

export function FlagDialog({ title, message }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Dialog
      open={isOpen}
      onClose={() => setIsOpen(false)}
      className="relative z-50"
    >
      <div className="fixed inset-0 bg-black/50" aria-hidden="true" />
      <div className="fixed inset-0 w-screen overflow-y-auto">
        <div className="flex min-h-full items-center justify-center p-4">
          <Dialog.Panel className="mx-auto p-8 max-w-sm rounded bg-neutral-900 text-white">
            <Dialog.Title>{title}</Dialog.Title>
            <p>{message}</p>
            <button type="button" onClick={() => setIsOpen(false)}>
              Close
            </button>
          </Dialog.Panel>
        </div>
      </div>
    </Dialog>
  );
}

export function PointsModal({ isOpen, setIsOpen, points }) {
  const confettiWidth = typeof window !== 'undefined' ? window.innerWidth : 1200;
  const confettiHeight = typeof window !== 'undefined' ? window.innerHeight : 800;

  return (
    <Transition show={isOpen} as={Fragment}>
      <Dialog
        onClose={() => setIsOpen(false)}
        className="relative z-50"
      >
        <Transition.Child
          as={Fragment}
          enter="transition-opacity duration-500"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="transition-opacity duration-300"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-black/50" aria-hidden="true" />
        </Transition.Child>
        <div className="fixed inset-0 w-screen overflow-y-auto">
          {isOpen && (
            <Confetti
              width={confettiWidth}
              height={confettiHeight}
              recycle={false}
              numberOfPieces={800}
            />
          )}
          <div className="flex min-h-full items-center justify-center p-4">
            <Dialog.Panel className="mx-auto px-32 py-14 max-w-6xl rounded bg-neutral-900 text-white">
              <div className="flex gap-x-10">
                <div>
                  <Dialog.Title className="text-3xl font-semibold">
                    Nice work!
                  </Dialog.Title>
                  <p className="text-xl">
                    You have been awarded {points} points.
                  </p>
                  <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    className="mt-4 bg-blue-600 hover:bg-blue-400 text-white px-4 py-2 rounded"
                  >
                    Close
                  </button>
                </div>
                <div className="border-l border-neutral-700 px-4">
                  <h2 className="text-xl font-semibold">BADGES</h2>
                  <p className="text-lg">You did not receive any new badges.</p>
                  <h2 className="text-xl mt-2 font-semibold">REWARD SUMMARY</h2>
                  <p className="text-lg">
                    <span className="text-green-500">+{points}</span> points
                  </p>
                </div>
              </div>
            </Dialog.Panel>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
}
