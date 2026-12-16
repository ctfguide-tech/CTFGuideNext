import Link from 'next/link';
import Skeleton from 'react-loading-skeleton';

const DEFAULT_BANNER =
  'https://images.unsplash.com/photo-1633259584604-afdc243122ea?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1770&q=80';

function getNameColor(role) {
  if (role === 'PRO') {
    return 'mt-8 flex items-center truncate text-2xl text-transparent font-bold bg-clip-text bg-gradient-to-br from-amber-600 via-yellow-400 via-75% to-amber-600';
  }
  if (role === 'ADMIN') {
    return 'mt-8 font-bold flex items-center truncate text-2xl text-red-600';
  }
  return 'mt-8 flex items-center truncate text-2xl font-bold text-white';
}

function getRankColor(rank) {
  if (rank === 1) {
    return 'ml-2 text-transparent text-2xl font-bold bg-clip-text bg-gradient-to-br from-amber-600 via-yellow-400 via-75% to-amber-600';
  }
  if (rank === 2) {
    return 'ml-2 text-transparent text-2xl font-bold bg-clip-text bg-gradient-to-br from-gray-600 via-gray-400 via-65% to-gray-600';
  }
  if (rank === 3) {
    return 'ml-2 text-transparent text-2xl font-bold bg-clip-text bg-gradient-to-br from-orange-900 via-orange-400 via-65% to-orange-900';
  }
  return 'text-2xl ml-2 text-white';
}

function UserRoleBadge({ role }) {
  if (role === 'ADMIN') {
    return (
      <span className="ml-2 rounded-sm bg-red-600 px-1 text-sm text-white">
        <i className="fas fa-code fa-fw" aria-hidden="true" /> Developer
      </span>
    );
  }
  if (role === 'PRO') {
    return (
      <span className="ml-2 rounded-sm bg-gradient-to-br from-orange-400 to-yellow-600 px-1 text-sm text-white">
        <i className="fas fa-crown fa-fw" aria-hidden="true" /> Pro
      </span>
    );
  }
  return null;
}

function FollowActionButton({ ownUser, followedUser, onFollow, onUnfollow }) {
  if (ownUser) {
    return null;
  }

  return (
    <button
      type="button"
      className="ml-2 rounded-sm border border-neutral-500 px-1 text-sm text-white hover:bg-neutral-600"
      onClick={followedUser ? onUnfollow : onFollow}
    >
      <i
        className={`fas ${followedUser ? 'fa-user-slash' : 'fa-user-plus'} text-xs`}
        aria-hidden="true"
      />{' '}
      {followedUser ? 'Unfollow' : 'Follow'}
    </button>
  );
}

function ProfileFollowCounts({ followerNum, followingNum, displayMode, setDisplayMode }) {
  return (
    <div className="mt-4 flex justify-center text-white sm:ml-auto sm:mt-14 sm:justify-end">
      <div className="w-full text-center sm:w-auto sm:text-right">
        <button
          type="button"
          className={`cursor-pointer rounded-sm border border-neutral-500 px-2 py-1 font-bold hover:bg-neutral-600 ${
            displayMode === 'followers' ? 'bg-neutral-500' : ''
          }`}
          onClick={() => setDisplayMode('followers')}
        >
          Followers {followerNum || '0'}
        </button>
        <button
          type="button"
          className={`ml-4 cursor-pointer rounded-sm border border-neutral-500 px-2 py-1 font-bold hover:bg-neutral-600 ${
            displayMode === 'following' ? 'bg-neutral-500' : ''
          }`}
          onClick={() => setDisplayMode('following')}
        >
          Following {followingNum || '0'}
        </button>
      </div>
    </div>
  );
}

export function ProfileHeader({
  user,
  ownUser,
  rank,
  followedUser,
  onFollow,
  onUnfollow,
  followerNum,
  followingNum,
  displayMode,
  setDisplayMode,
}) {
  const avatarContent = user ? (
    <img
      className="h-24 w-24 rounded-full hover:bg-[#212121] sm:h-32 sm:w-32"
      src={user.profileImage || `https://robohash.org/${user.username}`}
      alt={user.username ? `${user.username} avatar` : 'User avatar'}
    />
  ) : (
    <Skeleton circle={true} height={128} width={128} baseColor="#262626" highlightColor="#3a3a3a" />
  );

  const bannerImage = user?.bannerImage || DEFAULT_BANNER;

  return (
    <div>
      <div>
        <div
          style={{
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundImage: `url(${bannerImage})`,
          }}
          className="h-20 w-full object-cover lg:h-56"
        />
      </div>
      <div className="mx-auto max-w-7xl">
        <div className="-mt-12 justify-center text-center sm:-mt-16 sm:flex sm:items-end sm:justify-start sm:space-x-5 sm:text-left">
          <div className="mx-auto flex w-40 justify-center sm:mx-0">
            {ownUser ? <Link href="/settings">{avatarContent}</Link> : avatarContent}
          </div>
          <div className="w-full sm:mt-12">
            <div className="flex w-full flex-col items-center sm:flex-row sm:items-start">
              <div>
                <h1 className={getNameColor(user?.role)}>
                  {user?.username || (
                    <Skeleton baseColor="#262626" highlightColor="#3a3a3a" width="15rem" />
                  )}
                  {user && rank && <span className={getRankColor(rank)}>#{rank}</span>}
                  <UserRoleBadge role={user?.role} />
                  <FollowActionButton
                    ownUser={ownUser}
                    followedUser={followedUser}
                    onFollow={onFollow}
                    onUnfollow={onUnfollow}
                  />
                </h1>
                <p className="text-white">
                  <i className="fas fa-map-marker-alt mt-2" aria-hidden="true" />{' '}
                  {user?.location || (
                    <Skeleton width="25rem" baseColor="#262626" highlightColor="#3a3a3a" />
                  )}
                </p>
              </div>
              {user && (
                <ProfileFollowCounts
                  followerNum={followerNum}
                  followingNum={followingNum}
                  displayMode={displayMode}
                  setDisplayMode={setDisplayMode}
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
