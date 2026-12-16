import React from 'react';
import FriendCard from '../social/FriendCard';

const Followers = ({ followers, pageData, userData }) => {
  const { user } = userData;
  const { setDisplayMode, page, totalPages, prevPage, nextPage } = pageData;
  const followerList = Array.isArray(followers) ? followers : [];

  return (
    <div className="bg-neutral-800 px-4 py-4 border-t-2 border-blue-600">
      <div className="flex items-start">
        <button
          type="button"
          aria-label="Back to profile overview"
          onClick={() => setDisplayMode('default')}
          className="mr-2 py-1.5 text-2xl text-white hover:text-gray-400 cursor-pointer"
        >
          <i className="fas fa-angle-double-left" aria-hidden="true" />
        </button>
        <h1 className="mb-4 text-2xl font-bold uppercase text-white">
          {user && user.username}&apos;s Followers
        </h1>
      </div>

      {followerList.length > 0 ? (
        <div className="gap-4">
          <div className="flex justify-center p-4">
            <div className="grid max-w-7xl grid-cols-1 gap-1 md:grid-cols-2 lg:grid-cols-3">
              {followerList.map((follower) => (
                <FriendCard
                  key={follower.id || follower.username}
                  data={follower}
                  mutual={true}
                />
              ))}
            </div>
          </div>
        </div>
      ) : (
        <p className="text-neutral-400">No followers yet.</p>
      )}
      {totalPages > 0 && (
        <div className="flex items-center justify-center gap-x-5 py-4">
          <button
            type="button"
            onClick={prevPage}
            className="w-24 rounded-sm bg-neutral-600 px-4 py-2 font-bold text-white hover:bg-neutral-500 disabled:opacity-50"
            disabled={page === 0}
          >
            Previous
          </button>
          <span className="text-white">
            Page {page + 1} of {totalPages}
          </span>
          <button
            type="button"
            onClick={nextPage}
            className="w-24 rounded-sm bg-neutral-600 px-4 py-2 font-bold text-white hover:bg-neutral-500 disabled:opacity-50"
            disabled={page + 1 >= totalPages}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

export default Followers;
