import { useContext, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { toast } from 'react-toastify';
import { Context } from '@/context';
import { formatUtcDateTime } from '@/utils/formatters';
import request from '@/utils/request';
import { DeleteCommentModal } from './ChallengeModals';

function organizeComments(comments) {
  const commentMap = {};
  const cloned = comments.map((item) => {
    const copy = { ...item, replies: [] };
    commentMap[copy.id] = copy;
    return copy;
  });

  const rootComments = [];
  cloned.forEach((item) => {
    if (item.parentId && commentMap[item.parentId]) {
      commentMap[item.parentId].replies.push(item);
    } else {
      rootComments.push(item);
    }
  });

  return rootComments;
}

function CommentItem({
  comment,
  currentUsername,
  expandedComments,
  onUpvote,
  onDownvote,
  onDeleteRequest,
  onReply,
  onToggleReplies,
}) {
  const isExpanded = expandedComments[comment.id] || false;

  return (
    <div className="my-2 p-2 bg-neutral-800 group transition-colors duration-300">
      <div className="flex">
        <div className="flex items-center">
          <div className="mr-2 text-md text-center text-neutral-400 bg-neutral-700/10 px-1 rounded-md">
            <button
              type="button"
              aria-label={`Upvote comment (${comment.upvotes})`}
              className="hover:text-neutral-600"
              onClick={() => onUpvote(comment.id)}
            >
              <i className="fas fa-arrow-up" aria-hidden="true" /> <span>{comment.upvotes}</span>
            </button>
            <br />
            <button
              type="button"
              aria-label={`Downvote comment (${comment.downvotes})`}
              className="hover:text-neutral-600"
              onClick={() => onDownvote(comment.id)}
            >
              <i className="fas fa-arrow-down" aria-hidden="true" />{' '}
              <span>{comment.downvotes}</span>
            </button>
          </div>

          <img
            src={
              comment.profilePicture ||
              `https://robohash.org/${comment.username}.png?set=set1&size=150x150`
            }
            className="w-8 h-8 rounded-full"
            alt={`${comment.username} avatar`}
          />
          <span className="ml-2 text-lg font-semibold text-white">
            <Link
              href={`/users/${comment.username}`}
              className={`hover:text-neutral-10 ${
                comment.role === 'PRO'
                  ? 'bg-gradient-to-br from-orange-300 to-yellow-300 bg-clip-text text-transparent'
                  : ''
              }`}
            >
              {comment.username}
            </Link>
            {comment.role === 'ADMIN' && (
              <span className="bg-red-600 px-1 text-sm ml-2">
                <i className="fas fa-code fa-fw" aria-hidden="true" /> admin
              </span>
            )}
            {comment.role === 'PRO' && (
              <span className="ml-2 bg-gradient-to-br from-orange-400 to-yellow-600 px-1 text-sm">
                <i className="fas fa-crown fa-fw" aria-hidden="true" /> pro
              </span>
            )}
            <span className="ml-2 text-sm font-medium">
              {' '}
              {formatUtcDateTime(comment.createdAt)}
            </span>

            {currentUsername && currentUsername === comment.username && (
              <button
                type="button"
                aria-label="Delete comment"
                onClick={() => onDeleteRequest(comment.id)}
                className="ml-2 text-sm text-red-500"
              >
                <i className="fas fa-trash-alt" aria-hidden="true" />
              </button>
            )}
          </span>
        </div>
      </div>
      <p className="text-neutral-200 pl-12">{comment.content}</p>
      {isExpanded && comment.replies.length > 0 && (
        <div className="pl-4 border-l-2 border-neutral-700">
          {comment.replies.map((reply) => (
            <CommentItem
              key={reply.id}
              comment={reply}
              currentUsername={currentUsername}
              expandedComments={expandedComments}
              onUpvote={onUpvote}
              onDownvote={onDownvote}
              onDeleteRequest={onDeleteRequest}
              onReply={onReply}
              onToggleReplies={onToggleReplies}
            />
          ))}
        </div>
      )}
      <div className="ml-12 flex">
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
            onClick={() => onToggleReplies(comment.id)}
            className="ml-2 text-sm text-blue-500"
          >
            {isExpanded ? 'Hide Replies' : 'Show Replies'}
          </button>
        )}
      </div>
    </div>
  );
}

function CommentsSection({
  comments,
  currentUsername,
  expandedComments,
  onUpvote,
  onDownvote,
  onDeleteRequest,
  onReply,
  onToggleReplies,
}) {
  const organizedComments = organizeComments(comments);

  return (
    <div>
      {organizedComments.length > 0 ? (
        organizedComments.map((comment) => (
          <CommentItem
            key={comment.id}
            comment={comment}
            currentUsername={currentUsername}
            expandedComments={expandedComments}
            onUpvote={onUpvote}
            onDownvote={onDownvote}
            onDeleteRequest={onDeleteRequest}
            onReply={onReply}
            onToggleReplies={onToggleReplies}
          />
        ))
      ) : (
        <p className="text-neutral-400">No comments yet. Be the first to comment!</p>
      )}
    </div>
  );
}

function CommentComposerForm({
  newComment,
  onCommentChange,
  onSubmit,
  hasReply,
  replyingPerson,
  onCancelReply,
  isSubmitting,
  inputRef,
}) {
  return (
    <form onSubmit={onSubmit} className="mb-4 bottom-0 left-0">
      <p className="text-red-500 hidden">
        Hmm, that doesn&apos;t seem very nice. Please read our terms of service.
      </p>
      <label htmlFor="new-comment-input" className="block text-sm text-neutral-300 mb-1">
        Add a comment
      </label>
      <div className="flex w-full">
        <div className="w-full">
          <input
            id="new-comment-input"
            onKeyDown={(e) => {
              if (e.key === 'Enter') e.preventDefault();
            }}
            type="text"
            value={newComment}
            onChange={(e) => onCommentChange(e.target.value)}
            placeholder="Write a comment..."
            className="p-2 w-full bg-neutral-700 border-none text-white placeholder-white"
            ref={inputRef}
          />
          {hasReply && (
            <div className="flex w-full text-left px-2 bg-neutral-500/10 border-none py-1">
              Replying to <span className="text-yellow-500 ml-1">{replyingPerson}</span>
              <button
                type="button"
                aria-label="Cancel reply"
                className="ml-auto text-right"
                onClick={onCancelReply}
              >
                <i className="fas fa-times" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
        <button
          type="submit"
          aria-label="Post comment"
          className="bg-neutral-600 hover:bg-blue-500 border-none text-white px-4 text-xl h-10"
        >
          {isSubmitting ? (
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
            <i className="fas fa-paper-plane" aria-hidden="true" />
          )}
        </button>
      </div>
    </form>
  );
}

export function CommentsPage({ cache }) {
  const { challenge } = cache;
  const challengeId = challenge?.id;
  const { username: currentUsername } = useContext(Context);

  const [newComment, setNewComment] = useState('');
  const [hasReply, setHasReply] = useState(false);
  const [replyingPerson, setReplyingPerson] = useState('');
  const replyingIdRef = useRef('');
  const [comments, setComments] = useState([]);
  const [expandedComments, setExpandedComments] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const commentToDeleteRef = useRef(null);
  const commentBoxRef = useRef(null);

  useEffect(() => {
    if (!challengeId) return undefined;

    let cancelled = false;
    const controller = new AbortController();

    async function fetchComments() {
      try {
        const result = await request(
          `${process.env.NEXT_PUBLIC_API_URL}/challenges/${challengeId}/comments`,
          'GET',
          null,
          { signal: controller.signal }
        );
        if (!cancelled && Array.isArray(result?.result)) {
          setComments(result.result);
        }
      } catch (error) {
        if (!cancelled && error?.name !== 'AbortError') {
          console.error(`Failed to fetch comments: ${error}`);
        }
      }
    }

    fetchComments();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [challengeId]);

  const handleReplyStart = (commentId, targetUsername) => {
    setHasReply(true);
    setReplyingPerson(targetUsername);
    replyingIdRef.current = commentId;
    commentBoxRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const cancelReply = () => {
    setHasReply(false);
    replyingIdRef.current = '';
  };

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!newComment.trim() || !challengeId) return;

    setIsSubmitting(true);
    try {
      const parentId = replyingIdRef.current;
      const payload = hasReply ? { content: newComment, parent: parentId } : { content: newComment };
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
      if (response?.success && hasReply && parentId) {
        setExpandedComments((prev) => ({ ...prev, [parentId]: true }));
      }
    } catch (error) {
      console.error('Error submitting comment:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVote = async (commentId, direction) => {
    try {
      const response = await request(
        `${process.env.NEXT_PUBLIC_API_URL}/challenges/comments/${commentId}/${direction}`,
        'POST',
        {}
      );
      if (response?.success) {
        setComments((prev) =>
          prev.map((item) =>
            item.id === commentId
              ? { ...item, upvotes: response.upvotes, downvotes: response.downvotes }
              : item
          )
        );
      }
    } catch (error) {
      console.error(`Error ${direction} comment:`, error);
    }
  };

  const toggleReplies = (commentId) => {
    setExpandedComments((prev) => ({
      ...prev,
      [commentId]: !prev[commentId],
    }));
  };

  const openDeleteModal = (commentId) => {
    commentToDeleteRef.current = commentId;
    setIsDeleteModalOpen(true);
  };

  const closeDeleteModal = () => {
    setIsDeleteModalOpen(false);
    commentToDeleteRef.current = null;
  };

  const deleteComment = async () => {
    const commentId = commentToDeleteRef.current;
    if (!commentId || !challengeId) {
      closeDeleteModal();
      return;
    }
    try {
      await request(
        `${process.env.NEXT_PUBLIC_API_URL}/challenges/${challengeId}/comments/${commentId}`,
        'DELETE',
        {}
      );
      const refreshed = await request(
        `${process.env.NEXT_PUBLIC_API_URL}/challenges/${challengeId}/comments`,
        'GET',
        null
      );
      if (Array.isArray(refreshed?.result)) {
        setComments(refreshed.result);
      }
      toast.success('Comment deleted successfully.');
    } catch (error) {
      console.error('Error deleting comment:', error);
      toast.error('An unexpected error occurred.');
    } finally {
      closeDeleteModal();
    }
  };

  return (
    <>
      <div className="grow bg-neutral-800 text-gray-50 p-3 overflow-y-auto">
        <div className="flex items-center">
          <h1 className="text-2xl font-semibold py-2 line-clamp-1">Comments</h1>
          <span className="bg-neutral-600 px-1 text-sm ml-2">
            <i className="fas fa-flask" aria-hidden="true" /> Experimental Feature
          </span>
        </div>

        <CommentComposerForm
          newComment={newComment}
          onCommentChange={setNewComment}
          onSubmit={handleCommentSubmit}
          hasReply={hasReply}
          replyingPerson={replyingPerson}
          onCancelReply={cancelReply}
          isSubmitting={isSubmitting}
          inputRef={commentBoxRef}
        />
        {challenge && comments && (
          <CommentsSection
            comments={comments}
            currentUsername={currentUsername}
            expandedComments={expandedComments}
            onUpvote={(id) => handleVote(id, 'upvote')}
            onDownvote={(id) => handleVote(id, 'downvote')}
            onDeleteRequest={openDeleteModal}
            onReply={handleReplyStart}
            onToggleReplies={toggleReplies}
          />
        )}
      </div>
      <div className="shrink-0 bg-neutral-800 h-10 w-full" />
      <DeleteCommentModal
        isOpen={isDeleteModalOpen}
        onClose={closeDeleteModal}
        onConfirm={deleteComment}
      />
    </>
  );
}
