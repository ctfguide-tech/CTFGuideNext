import React, { Fragment, useEffect, useState } from 'react';
import { Dialog, Transition } from '@headlessui/react';
import { XMarkIcon } from '@heroicons/react/24/outline';
import request from '@/utils/request';
import { getFileName } from '@/utils/file-api';
import ViewChallengeDetails from '@/components/extracted/shard-07/ViewChallengeDetails';

const INITIAL_CHALLENGE = {
  title: 'Loading...',
  content: 'Loading...',
  solution: 'Loading...',
  difficulty: 'Loading...',
  snote: 'No previous notes',
};

const ViewChallenge = ({ open, setOpen, selected }) => {
  const [challenge, setChallenge] = useState(INITIAL_CHALLENGE);
  const [isLoading, setIsLoading] = useState(false);
  const [files, setFiles] = useState([]);
  const [moderatorNotes, setModeratorNotes] = useState('');
  const [basePoints, setBasePoints] = useState('');

  useEffect(() => {
    if (!selected) return undefined;
    let cancelled = false;

    const fetchChallengeData = async () => {
      try {
        const response = await request(
          `${process.env.NEXT_PUBLIC_API_URL}/challenges/${selected}`,
          'GET'
        );
        if (cancelled) return;
        if (!response?.body) return;

        setChallenge(response.body);
        setModeratorNotes(response.body.snote || '');

        const fileIds = response.body.fileIds || [];
        if (fileIds.length > 0) {
          const fileInfo = await Promise.all(
            fileIds.map(async (fileId) => ({
              id: fileId,
              name: await getFileName(fileId),
              url: `${process.env.NEXT_PUBLIC_TERM_URL}files/get?fileID=${fileId}`,
            }))
          );
          if (cancelled) return;
          setFiles(fileInfo);
        } else {
          if (cancelled) return;
          setFiles([]);
        }
      } catch (error) {
        console.error(error);
      }
    };

    fetchChallengeData();
    return () => {
      cancelled = true;
    };
  }, [selected]);

  const handleRequestChanges = async () => {
    const reason = moderatorNotes.trim();
    if (!reason) {
      alert('Please provide a reason in the moderator notes.');
      return;
    }

    try {
      await request(
        `${process.env.NEXT_PUBLIC_API_URL}/challenges/${selected}/deny`,
        'POST',
        { reason }
      );
      alert('Challenge denied successfully!');
    } catch (error) {
      console.error(error);
      alert('Failed to deny challenge!');
    }
  };

  const handleApprove = async () => {
    setIsLoading(true);
    try {
      await request(
        `${process.env.NEXT_PUBLIC_API_URL}/challenges/${selected}/approve`,
        'POST',
        { basePoints }
      );
      window.location.reload();
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Transition.Root show={open} as={Fragment}>
      <Dialog className="relative z-10" onClose={setOpen}>
        <div className="fixed inset-0" />
        <div className="fixed inset-0 overflow-hidden">
          <div className="absolute inset-0 overflow-hidden">
            <div className="pointer-events-none fixed inset-y-0 right-0 flex max-w-full pl-10">
              <Transition.Child
                as={Fragment}
                enter="transform transition ease-in-out duration-100 sm:duration-700"
                enterFrom="translate-x-full"
                enterTo="translate-x-0"
                leave="transform transition ease-in-out duration-100 sm:duration-700"
                leaveFrom="translate-x-0"
                leaveTo="translate-x-full"
              >
                <Dialog.Panel className="pointer-events-auto w-screen max-w-6xl">
                  <div className="flex h-full flex-col divide-y divide-neutral-800 bg-neutral-900 border-l-2 border-neutral-800 shadow-xl">
                    <div className="flex min-h-0 flex-1 flex-col overflow-y-scroll py-6">
                      <div className="px-4 sm:px-6">
                        <div className="flex items-start justify-between">
                          <Dialog.Title className="font-semibold leading-6 text-xl text-white">
                            {challenge?.title || 'Loading...'}
                          </Dialog.Title>
                          <div className="ml-3 flex h-7 items-center">
                            <button
                              type="button"
                              className="relative rounded-md text-neutral-400 focus:outline-none focus:ring-2"
                              onClick={() => setOpen(false)}
                            >
                              <span className="absolute -inset-2.5" />
                              <span className="sr-only">Close panel</span>
                              <XMarkIcon className="h-6 w-6" aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                      </div>
                      <ViewChallengeDetails
                        challenge={challenge}
                        files={files}
                        moderatorNotes={moderatorNotes}
                        onModeratorNotesChange={setModeratorNotes}
                        basePoints={basePoints}
                        onBasePointsChange={setBasePoints}
                      />
                    </div>
                    <div className="flex flex-shrink-0 justify-end px-4 py-4">
                      <button
                        type="button"
                        className="rounded-md px-3 py-2 text-sm font-semibold text-white shadow-sm ring-1 ring-inset ring-gray-300 hover:ring-gray-400"
                        onClick={() => setOpen(false)}
                      >
                        <XMarkIcon className="h-5 w-5 inline mr-2" aria-hidden="true" />
                        Cancel
                      </button>
                      <button
                        type="button"
                        className="ml-4 rounded-md bg-blue-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500"
                        onClick={() =>
                          window.open(
                            `../../challenges/${selected}`,
                            '_blank',
                            'noopener,noreferrer'
                          )
                        }
                      >
                        <i className="fas fa-external-link-alt mr-2" aria-hidden="true" />
                        Go to Challenge Page
                      </button>
                      <button
                        type="button"
                        className="ml-4 w-auto rounded-md bg-blue-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500"
                        onClick={() =>
                          window.open(
                            `../../create/edit?id=${selected}`,
                            '_blank',
                            'noopener,noreferrer'
                          )
                        }
                      >
                        <i className="fas fa-edit mr-2" aria-hidden="true" />
                        Edit Challenge
                      </button>
                      <button
                        type="button"
                        onClick={handleRequestChanges}
                        className="ml-4 justify-center rounded-md bg-yellow-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-yellow-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-500"
                      >
                        <i className="fas fa-exclamation-triangle mr-2" aria-hidden="true" />
                        Request Changes
                      </button>
                      <button
                        type="button"
                        onClick={handleApprove}
                        disabled={isLoading}
                        className="ml-4 justify-center rounded-md bg-green-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-green-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-500"
                      >
                        {isLoading ? (
                          <svg
                            className="animate-spin h-5 w-5 text-white"
                            xmlns="http://www.w3.org/2000/svg"
                            fill="none"
                            viewBox="0 0 24 24"
                            aria-hidden="true"
                          >
                            <circle
                              className="opacity-25"
                              cx="12"
                              cy="12"
                              r="10"
                              stroke="currentColor"
                              strokeWidth="4"
                            />
                            <path
                              className="opacity-75"
                              fill="currentColor"
                              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                            />
                          </svg>
                        ) : (
                          <>
                            <i className="fas fa-check mr-2" aria-hidden="true" />
                            Approve
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </Dialog.Panel>
              </Transition.Child>
            </div>
          </div>
        </div>
      </Dialog>
    </Transition.Root>
  );
};

export default ViewChallenge;
