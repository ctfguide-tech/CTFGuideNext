import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import request from '@/utils/request';
import { formatUtcDateTime } from '@/utils/formatters';

function organizeComments(comments) {
  const commentMap = {};
  comments.forEach((comment) => {
    commentMap[comment.id] = { ...comment, replies: [] };
  });

  const rootComments = [];
  comments.forEach((comment) => {
    const node = commentMap[comment.id];
    if (comment.parentId && commentMap[comment.parentId]) {
      commentMap[comment.parentId].replies.push(node);
    } else {
      rootComments.push(node);
    }
  });

  return rootComments;
}

function CommentItem({ comment, onReply, onUpvote, onDownvote }) {
  const [showReplies, setShowReplies] = useState(false);
  const avatarSrc =
    comment.profilePicture ||
    `https://robohash.org/${comment.username}.png?set=set1&size=150x150`;

  return (
    <div className="my-2 p-2 bg-neutral-800">
      <div className="flex">
        <div className="flex items-center">
          <div className="mr-2 text-md text-center text-neutral-400 bg-neutral-700/50 px-1 rounded-md">
            <button
              type="button"
              aria-label="Upvote comment"
              className="hover:text-neutral-600"
              onClick={() => onUpvote(comment.id)}
            >
              <i className="fas fa-arrow-up" aria-hidden="true" />{' '}
              <span>{comment.upvotes}</span>
            </button>
            <br />
            <button
              type="button"
              aria-label="Downvote comment"
              className="hover:text-neutral-600"
              onClick={() => onDownvote(comment.id)}
            >
              <i className="fas fa-arrow-down" aria-hidden="true" />{' '}
              <span>{comment.downvotes}</span>
            </button>
          </div>
          <img
            src={avatarSrc}
            className="w-8 h-8 rounded-full"
            alt={`${comment.username} avatar`}
          />
          <span className="ml-2 text-lg font-semibold text-white">
            <Link
              href={`/users/${comment.username}`}
              className="hover:text-neutral-10"
            >
              {comment.username}
            </Link>
            {comment.username === 'laphatize' && (
              <>
                <span className="bg-red-600 px-1 text-sm ml-2">
                  <i className="fas fa-code fa-fw" aria-hidden="true" /> developer
                </span>
                <span className="ml-2 bg-orange-600 px-1 text-sm">
                  <i className="fas fa-crown fa-fw" aria-hidden="true" /> pro
                </span>
              </>
            )}
            <span className="ml-2 text-sm font-medium">
              {formatUtcDateTime(comment.createdAt, '')}
            </span>
          </span>
        </div>
      </div>
      <p className="text-neutral-200 pl-12">{comment.content}</p>
      {showReplies && comment.replies.length > 0 && (
        <div className="pl-4 border-l-2 border-neutral-700">
          {comment.replies.map((reply) => (
            <CommentItem
              key={reply.id}
              comment={reply}
              onReply={onReply}
              onUpvote={onUpvote}
              onDownvote={onDownvote}
            />
          ))}
        </div>
      )}
      <div className="ml-12">
        <button
          type="button"
          onClick={() => onReply(comment.id, comment.username)}
          className="text-sm text-blue-500"
        >
          Reply
        </button>
        {comment.replies.length > 0 && (
          <button
            type="button"
            onClick={() => setShowReplies(!showReplies)}
            className="ml-2 text-sm text-blue-500"
          >
            {showReplies ? 'Hide Replies' : 'Show Replies'}
          </button>
        )}
      </div>
    </div>
  );
}

function CommentsSection({ comments, onReply, onUpvote, onDownvote }) {
  const organizedComments = organizeComments(comments);

  return (
    <div>
      {organizedComments.map((comment) => (
        <CommentItem
          key={comment.id}
          comment={comment}
          onReply={onReply}
          onUpvote={onUpvote}
          onDownvote={onDownvote}
        />
      ))}
    </div>
  );
}

export function CommentsPage({ cache }) {
  const { challenge } = cache;
  const challengeId = challenge?.id;
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [hasReply, setHasReply] = useState(false);
  const [replyingPerson, setReplyingPerson] = useState('');
  const replyingIdRef = useRef('');

  useEffect(() => {
    if (!challengeId) return undefined;
    let cancelled = false;

    async function loadComments() {
      try {
        const result = await request(
          `${process.env.NEXT_PUBLIC_API_URL}/challenges/${challengeId}/comments`,
          'GET',
          null
        );
        if (cancelled) return;
        if (Array.isArray(result?.result)) {
          setComments(result.result);
        }
      } catch (error) {
        console.error('Failed to fetch comments:', error);
      }
    }

    loadComments();
    return () => {
      cancelled = true;
    };
  }, [challengeId]);

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!challengeId || !newComment.trim()) return;

    try {
      const payload = hasReply
        ? { content: newComment, parent: replyingIdRef.current }
        : { content: newComment };

      const response = await request(
        `${process.env.NEXT_PUBLIC_API_URL}/challenges/${challengeId}/comments`,
        'POST',
        payload
      );
      setNewComment('');
      const refreshed = await request(
        `${process.env.NEXT_PUBLIC_API_URL}/challenges/${challengeId}/comments`,
        'GET',
        null
      );
      if (Array.isArray(refreshed?.result)) {
        setComments(refreshed.result);
      }
      if (!response?.success) {
        console.error('Failed to submit comment:', response?.error);
      }
    } catch (error) {
      console.error('Error submitting comment:', error);
    }
  };

  const replyingTo = (commentId, username) => {
    setHasReply(true);
    setReplyingPerson(username);
    replyingIdRef.current = commentId;
  };

  const cancelReply = () => {
    setHasReply(false);
    replyingIdRef.current = '';
  };

  const handleVote = async (commentId, action) => {
    try {
      const response = await request(
        `${process.env.NEXT_PUBLIC_API_URL}/comments/${commentId}/${action}`,
        'POST',
        null
      );
      if (response?.success) {
        setComments((prev) =>
          prev.map((item) =>
            item.id === commentId
              ? { ...item, upvotes: response.upvotes, downvotes: response.downvotes }
              : item
          )
        );
      } else {
        console.error(`Failed to ${action} comment:`, response?.message);
      }
    } catch (error) {
      console.error(`Error ${action} comment:`, error);
    }
  };

  return (
    <>
      <div className="grow bg-neutral-800 text-gray-50 p-3 overflow-y-auto">
        <h1 className="text-2xl font-semibold py-2 line-clamp-1">Comments</h1>
        <form onSubmit={handleCommentSubmit} className="mb-4">
          <p className="text-red-500 hidden">
            Hmm, that doesn&apos;t seem very nice. Please read our terms of service.
          </p>
          <div className="flex w-full">
            <div className="w-full">
              <label htmlFor="terminal-comment-input" className="sr-only">
                Add a comment
              </label>
              <input
                id="terminal-comment-input"
                type="text"
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Add a comment..."
                className="p-2 w-full bg-neutral-700 border-none text-white placeholder-white"
              />
              {hasReply && (
                <div className="flex w-full text-left px-2 bg-neutral-500/10 border-none py-1">
                  Replying to{' '}
                  <span className="text-yellow-500 ml-1">{replyingPerson}</span>
                  <button
                    type="button"
                    aria-label="Cancel reply"
                    className="ml-auto text-right"
                    onClick={cancelReply}
                  >
                    <i className="fas fa-times" aria-hidden="true" />
                  </button>
                </div>
              )}
            </div>
            <button
              type="submit"
              aria-label="Send comment"
              className="bg-neutral-600 hover:bg-blue-500 border-none text-white px-4 text-xl h-10"
            >
              <i className="fas fa-paper-plane" aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label="Clear comment"
              onClick={() => setNewComment('')}
              className="bg-neutral-600 hover:bg-red-500 border-none text-white px-4 text-xl h-10"
            >
              <i className="fas fa-trash" aria-hidden="true" />
            </button>
          </div>
        </form>
        {comments.length > 0 && (
          <CommentsSection
            comments={comments}
            onReply={replyingTo}
            onUpvote={(id) => handleVote(id, 'upvote')}
            onDownvote={(id) => handleVote(id, 'downvote')}
          />
        )}
      </div>
      <div className="shrink-0 bg-neutral-800 h-10 w-full" />
    </>
  );
}
