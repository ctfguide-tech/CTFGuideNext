import { Fragment, useEffect, useState } from 'react';
import { Dialog, Transition } from '@headlessui/react';
import Link from 'next/link';
import Confetti from 'react-confetti';

export function PointsModal({ isOpen, setIsOpen, points, disqualifiedByAi = false, message = '' }) {
  const [viewport, setViewport] = useState({ width: 0, height: 0 });

  useEffect(() => {
    const updateSize = () => {
      setViewport({ width: window.innerWidth, height: window.innerHeight });
    };
    updateSize();
    window.addEventListener('resize', updateSize);
    return () => {
      window.removeEventListener('resize', updateSize);
    };
  }, []);

  return (
    <Transition appear show={isOpen} as={Fragment}>
      <Dialog as="div" className="relative z-50" onClose={() => setIsOpen(false)}>
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-500"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-300"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-black/50" aria-hidden="true" />
        </Transition.Child>

        <div className="fixed inset-0 w-screen overflow-y-auto">
          {viewport.width > 0 && !disqualifiedByAi && points > 0 && (
            <Confetti
              width={viewport.width}
              height={viewport.height}
              recycle={false}
              numberOfPieces={800}
            />
          )}
          <div className="flex min-h-full items-center justify-center p-4">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-500"
              enterFrom="opacity-0 scale-95"
              enterTo="opacity-100 scale-100"
              leave="ease-in duration-300"
              leaveFrom="opacity-100 scale-100"
              leaveTo="opacity-0 scale-95"
            >
              <Dialog.Panel className="mx-auto px-20 py-14 max-w-6xl rounded bg-neutral-900 text-white">
                <div className="flex flex-col md:flex-row gap-x-10">
                  <div className="mb-4 md:mb-0">
                    <Dialog.Title className="text-3xl font-semibold">
                      {disqualifiedByAi ? 'Challenge Solved!' : 'Nice work!'}
                    </Dialog.Title>
                    <p className="text-xl mt-1">
                      {disqualifiedByAi
                        ? message ||
                          'Flag accepted! No points were awarded because CTFGuide AI was used on this challenge.'
                        : `You have been awarded ${points} points.`}
                    </p>
                    <button
                      type="button"
                      onClick={() => setIsOpen(false)}
                      className="mt-4 bg-blue-600 hover:bg-blue-400 text-white px-4 py-2 rounded"
                    >
                      Close
                    </button>
                  </div>
                  <div className="border-t md:border-t-0 md:border-l border-neutral-700 px-4">
                    <h2 className="mt-4 md:mt-0 text-xl font-semibold">BADGES</h2>
                    <p className="text-lg">You did not receive any new badges.</p>
                    <h2 className="text-xl mt-2 font-semibold">REWARD SUMMARY</h2>
                    <p className="text-lg">
                      {disqualifiedByAi ? (
                        <span className="text-amber-400">0 points (AI used)</span>
                      ) : (
                        <>
                          <span className="text-green-500">+{points}</span> points
                        </>
                      )}
                    </p>
                  </div>
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
}

export function DeleteCommentModal({ isOpen, onClose, onConfirm }) {
  return (
    <Dialog open={isOpen} onClose={onClose} className="relative z-50">
      <div className="fixed inset-0 bg-black/50" aria-hidden="true" />
      <div className="fixed inset-0 flex items-center justify-center p-4">
        <Dialog.Panel className="mx-auto max-w-sm rounded bg-neutral-900 text-white p-6">
          <Dialog.Title className="text-lg font-semibold">Delete Comment</Dialog.Title>
          <p className="mt-2">
            Are you sure you want to delete this comment? This action cannot be undone.
          </p>
          <div className="mt-4 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="bg-gray-600 hover:bg-gray-500 text-white px-4 py-2 rounded"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={onConfirm}
              className="bg-red-600 hover:bg-red-500 text-white px-4 py-2 rounded"
            >
              Delete
            </button>
          </div>
        </Dialog.Panel>
      </div>
    </Dialog>
  );
}

const TAB_ICONS = {
  Comments: 'fas fa-comments text-green-500',
  Leaderboard: 'fas fa-trophy text-yellow-500',
  Writeups: 'fas fa-book text-indigo-500',
  Hints: 'fas fa-question text-red-500',
  Description: 'fas fa-info-circle text-blue-500',
  AI: 'fas fa-robot text-orange-500',
};

export function TabLink({ tabName, selected, url, requiresAuth, isAuthenticated, onSelect }) {
  const isLocked = requiresAuth && !isAuthenticated;
  const selectedStyle = selected ? 'text-white bg-neutral-600' : 'text-neutral-400';
  const lockStyle = isLocked ? 'opacity-75 cursor-not-allowed' : '';
  const icon = TAB_ICONS[tabName] || 'fas fa-file-alt text-blue-500';

  const content = (
    <div
      className={`flex justify-center items-center ${selectedStyle} ${lockStyle} hover:text-white transition-colors duration-400 px-4 py-2 hover:bg-neutral-600 rounded-sm h-full text-base min-w-fit whitespace-nowrap`}
    >
      <i className={`${icon} mr-2`} aria-hidden="true" />
      <span>{tabName ?? 'This is a test button'}</span>
      {isLocked && <i className="fas fa-lock ml-2 text-xs" aria-hidden="true" />}
    </div>
  );

  if (isLocked) {
    return (
      <div title="Create a free account to access this feature" className="relative group">
        {content}
        <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-neutral-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap z-50">
          Create a free account to access this feature
        </div>
      </div>
    );
  }

  return (
    <Link href={url} onClick={onSelect}>
      {content}
    </Link>
  );
}
