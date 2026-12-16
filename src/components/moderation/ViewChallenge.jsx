import React, { Fragment, useEffect, useState } from 'react';
import { Dialog, Transition } from '@headlessui/react';
import { XMarkIcon } from '@heroicons/react/24/outline';
import { fetchJson } from '@/utils/request';
import ViewChallengeDetails from '@/components/extracted/shard-07/ViewChallengeDetails';

const ViewChallenge = ({ open, setOpen, selected, onReviewed }) => {
  const [challenge, setChallenge] = useState(null);
  const [pending, setPending] = useState('');
  const [error, setError] = useState('');
  const [moderatorNotes, setModeratorNotes] = useState('');
  const [basePoints, setBasePoints] = useState('');
  const endpoint = `${process.env.NEXT_PUBLIC_API_URL}/challenges/${encodeURIComponent(selected)}`;

  useEffect(() => {
    if (!open || !selected) return;
    const controller = new AbortController();
    const { signal } = controller;
    setChallenge(null);
    setError('');
    setBasePoints('');
    setModeratorNotes('');

    async function load() {
      try {
        const { ok, data } = await fetchJson(endpoint, { includeAuth: true, signal });
        if (signal.aborted) return;
        if (!ok || !data?.body) throw new Error();
        setChallenge(data.body);
        setModeratorNotes(data.body.snote || '');
        setBasePoints(data.body.basePoints || '');
      } catch {
        if (!signal.aborted) setError('Couldn’t load this challenge. Close the panel and try again.');
      }
    }

    load();
    return () => controller.abort();
  }, [endpoint, open, selected]);

  function close() {
    if (!pending) setOpen(false);
  }

  async function review(action) {
    if (!challenge || pending) return;
    const approve = action === 'approve';
    const reason = moderatorNotes.trim();
    if (!approve && !reason) {
      setError('Add moderator notes so the creator knows what to change.');
      return;
    }
    if (approve && (basePoints === '' || !Number.isInteger(Number(basePoints)))) {
      setError('Set the base points to a whole number before approving.');
      return;
    }
    setPending(action);
    setError('');
    try {
      const { ok, data } = await fetchJson(endpoint + '/' + action, {
        method: 'POST',
        includeAuth: true,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(approve ? { basePoints: Number(basePoints) } : { reason }),
      });
      if (!ok || !data?.success) {
        setError(data?.error || 'Couldn’t save this review. Please try again.');
        return;
      }
      setOpen(false);
      onReviewed?.(selected);
    } catch {
      setError('Couldn’t confirm this review. Refresh the queue before trying again.');
    } finally {
      setPending('');
    }
  }

  return (
    <Transition.Root show={open} as={Fragment}>
      <Dialog className="relative z-50" onClose={close}>
        <div className="fixed inset-0 bg-black/60" />
        <div className="fixed inset-0 overflow-hidden">
          <div className="absolute inset-0 overflow-hidden">
            <div className="pointer-events-none fixed inset-y-0 right-0 flex max-w-full sm:pl-10">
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
                            {challenge?.title || (error ? 'Challenge review' : 'Loading…')}
                          </Dialog.Title>
                          <div className="ml-3 flex h-7 items-center">
                            <button
                              type="button"
                              className="relative rounded-md text-neutral-400 focus:outline-none focus:ring-2"
                              onClick={close}
                              disabled={Boolean(pending)}
                            >
                              <span className="absolute -inset-2.5" />
                              <span className="sr-only">Close panel</span>
                              <XMarkIcon className="h-6 w-6" aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                      </div>
                      {challenge && <ViewChallengeDetails
                        challenge={challenge}
                        moderatorNotes={moderatorNotes}
                        onModeratorNotesChange={setModeratorNotes}
                        basePoints={basePoints}
                        onBasePointsChange={setBasePoints}
                      />}
                    </div>
                    {error && <p role="alert" className="px-4 py-3 text-sm text-red-300 sm:px-6">{error}</p>}
                    <div className="flex shrink-0 flex-wrap justify-end gap-2 px-4 py-4 text-sm font-medium text-white sm:px-6">
                      <button type="button" className="rounded-lg border border-neutral-700 px-3 py-2 hover:bg-neutral-800" onClick={close} disabled={Boolean(pending)}>
                        Cancel
                      </button>
                      <a href={`/challenges/${encodeURIComponent(selected)}`} target="_blank" rel="noopener noreferrer" className="rounded-lg border border-neutral-700 px-3 py-2 hover:bg-neutral-800">View challenge</a>
                      <a href={`/create/edit?id=${encodeURIComponent(selected)}`} target="_blank" rel="noopener noreferrer" className="rounded-lg border border-neutral-700 px-3 py-2 hover:bg-neutral-800">Edit challenge</a>
                      <button
                        type="button"
                        className="rounded-lg border border-amber-400/30 bg-amber-400/10 px-3 py-2 text-amber-200 hover:bg-amber-400/20 disabled:opacity-50"
                        disabled={!challenge || Boolean(pending)}
                        onClick={() => review('deny')}
                      >
                        {pending === 'deny' ? 'Sending…' : 'Request changes'}
                      </button>
                      <button
                        type="button"
                        className="rounded-lg bg-blue-600 px-3 py-2 hover:bg-blue-500 disabled:opacity-50"
                        onClick={() => review('approve')}
                        disabled={!challenge || Boolean(pending)}
                      >
                        {pending === 'approve' ? 'Approving…' : 'Approve'}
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
