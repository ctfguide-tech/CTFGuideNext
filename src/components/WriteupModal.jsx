import React, { useEffect, useState } from 'react';
import { Dialog } from '@headlessui/react';
import request from '@/utils/request';
import { extractSafeYoutubeId } from '@/utils/formatters';
import { MarkdownViewer } from '@/components/MarkdownViewer';
import {
  WriteupAuthorByline,
  WriteupVideoEmbed,
} from '@/components/extracted/shard-07/WriteupModalParts';
import {
  buildAuthorAvatar,
  submitWriteupVote,
} from '@/components/extracted/shard-07/writeupModalHelpers';

const WriteupModal = ({ isOpen, onClose, writeup }) => {
  const [upvotes, setUpvotes] = useState(writeup?.upvotes || 0);
  const [downvotes, setDownvotes] = useState(writeup?.downvotes || 0);
  const [authorPfp, setAuthorPfp] = useState('');

  const authorUsername = writeup?.user?.username || '';

  useEffect(() => {
    if (!authorUsername) return undefined;
    let cancelled = false;

    async function fetchAuthorPfp() {
      try {
        const endPoint = `${process.env.NEXT_PUBLIC_API_URL}/users/${authorUsername}/pfp`;
        const result = await request(endPoint, 'GET', null);
        if (cancelled) return;
        setAuthorPfp(buildAuthorAvatar(result, authorUsername));
      } catch {
        // ignore profile avatar lookup failure
      }
    }

    fetchAuthorPfp();
    return () => {
      cancelled = true;
    };
  }, [authorUsername]);

  const handleVote = async (action) => {
    const counts = await submitWriteupVote(writeup.id, action);
    if (counts) {
      setUpvotes(counts.upvotes);
      setDownvotes(counts.downvotes);
    }
  };

  if (!writeup || !writeup.challenge) {
    return null;
  }

  const youtubeId = writeup.hasVideo
    ? extractSafeYoutubeId(writeup.videoUrl || writeup.videoLink || '')
    : '';
  const avatarSrc = buildAuthorAvatar(authorPfp, authorUsername);

  return (
    <Dialog
      open={isOpen}
      onClose={onClose}
      className="fixed inset-0 z-10 overflow-y-auto"
    >
      <div className="flex items-center justify-center min-h-screen px-4">
        <Dialog.Overlay className="fixed inset-0 bg-black opacity-30" />
        <div className="relative bg-neutral-800 text-white w-full rounded max-w-3xl mx-auto p-6">
          <h1 className="text-3xl">
            {writeup.title}{' '}
            <span className="text-lg text-white">
              for {writeup.challenge.title}
            </span>
          </h1>
          <WriteupAuthorByline
            avatarSrc={avatarSrc}
            username={authorUsername}
            role={writeup.user?.role}
          />
          <div className="mt-4">
            <WriteupVideoEmbed youtubeId={youtubeId} title={writeup.title} />
            <MarkdownViewer content={writeup.content} />
          </div>
          <div className="mt-4 text-right">
            <button
              type="button"
              aria-label="Upvote writeup"
              className="px-2 rounded-full bg-green-700 hover:bg-green-600"
              onClick={() => handleVote('upvote')}
            >
              <i className="fas fa-arrow-up" aria-hidden="true" /> {upvotes}
            </button>
            <button
              type="button"
              aria-label="Downvote writeup"
              className="px-2 rounded-full bg-red-700 hover:bg-red-600 ml-2"
              onClick={() => handleVote('downvote')}
            >
              <i className="fas fa-arrow-down" aria-hidden="true" /> {downvotes}
            </button>
          </div>
          <button
            type="button"
            className="mt-6 bg-neutral-700 hover:bg-neutral-600 px-4 py-2 rounded-sm"
            onClick={onClose}
          >
            Close
          </button>
        </div>
      </div>
    </Dialog>
  );
};

export default WriteupModal;
