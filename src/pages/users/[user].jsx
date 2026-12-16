import Head from 'next/head';
import { useContext, useRef, useState } from 'react';
import { useRouter } from 'next/router';
import { ToastContainer } from 'react-toastify';
import { useSwipeable } from 'react-swipeable';
import 'react-loading-skeleton/dist/skeleton.css';
import 'react-circular-progressbar/dist/styles.css';
import 'react-toastify/dist/ReactToastify.css';
import { Context } from '@/context';
import { StandardNav } from '@/components/StandardNav';
import { Footer } from '@/components/Footer';
import Followers from '@/components/profile/Followers';
import Following from '@/components/profile/Following';
import { useUserProfileData } from '@/components/extracted/shard-06/useUserProfileData';
import { ProfileHeader } from '@/components/extracted/shard-06/ProfileHeader';
import {
  DifficultyBreakdownCard,
  ProfileSidebar,
} from '@/components/extracted/shard-06/ProfileSidebar';
import { SkillRadarChart } from '@/components/extracted/shard-06/SkillRadarChart';
import { ProfileBioCard } from '@/components/extracted/shard-06/ProfileBioCard';
import { ProfileContentTabs } from '@/components/extracted/shard-06/ProfileContentTabs';

export default function Create() {
  const saveRef = useRef(null);
  const router = useRouter();
  const { username: contextUsername } = useContext(Context);

  const [isBioExpanded, setIsBioExpanded] = useState(false);
  const [banner, setBanner] = useState(false);
  const [displayMode, setDisplayMode] = useState('default');
  const [currentSwipeView, setCurrentSwipeView] = useState('skillChart');

  const {
    user,
    activeTab,
    setActiveTab,
    followerNum,
    followingNum,
    activityData,
    totalCompletedChallenges,
    currentUsersBio,
    setCurrentUsersBio,
    completionData,
    ownUser,
    followedUser,
    followers,
    followerPage,
    setFollowerPage,
    totalFollowerPages,
    following,
    followingPage,
    setFollowingPage,
    totalFollowingPages,
    categoryChallenges,
    rank,
    selectedYear,
    handleYearChange,
    handleFollowUser,
    handleUnfollowUser,
    saveBio,
  } = useUserProfileData(router.query.user);

  const swipeHandlers = useSwipeable({
    onSwipedLeft: () => setCurrentSwipeView('difficultyBreakdown'),
    onSwipedRight: () => setCurrentSwipeView('skillChart'),
  });

  const isOwnBio = Boolean(contextUsername && user && contextUsername === user.username);

  const closeUnsavedNotif = () => {
    setBanner(false);
    setIsBioExpanded(false);
  };

  const handleSaveBio = async () => {
    await saveBio();
    closeUnsavedNotif();
  };

  const userData = { user, ownUser: true };

  const followerPageData = {
    setDisplayMode,
    page: followerPage,
    totalPages: totalFollowerPages,
    prevPage: () => followerPage > 0 && setFollowerPage(followerPage - 1),
    nextPage: () =>
      followerPage + 1 < totalFollowerPages && setFollowerPage(followerPage + 1),
  };

  const followingPageData = {
    setDisplayMode,
    page: followingPage,
    totalPages: totalFollowingPages,
    prevPage: () => followingPage > 0 && setFollowingPage(followingPage - 1),
    nextPage: () =>
      followingPage + 1 < totalFollowingPages && setFollowingPage(followingPage + 1),
  };

  return (
    <>
      <Head>
        <title>
          {user?.username ? `${user.username}'s Profile - CTFGuide` : 'Profile - CTFGuide'}
        </title>
      </Head>
      <StandardNav />

      <ProfileHeader
        user={user}
        ownUser={ownUser}
        rank={rank}
        followedUser={followedUser}
        onFollow={handleFollowUser}
        onUnfollow={handleUnfollowUser}
        followerNum={followerNum}
        followingNum={followingNum}
        displayMode={displayMode}
        setDisplayMode={setDisplayMode}
      />

      <main className="mx-auto mb-20 mt-10 max-w-7xl px-6 md:px-0">
        <div className="mt-10 grid grid-cols-1 gap-y-4 md:grid-cols-4 md:gap-x-4">
          <div className="hidden md:block">
            <ProfileSidebar
              user={user}
              categoryChallenges={categoryChallenges}
              completionData={completionData}
              solvedChallenges={totalCompletedChallenges}
            />
          </div>

          <div className="border-t-2 border-blue-600 md:col-span-3">
            {displayMode === 'followers' && (
              <Followers
                followers={followers}
                pageData={followerPageData}
                userData={userData}
              />
            )}
            {displayMode === 'following' && (
              <Following
                followings={following}
                pageData={followingPageData}
                userData={userData}
              />
            )}

            {displayMode === 'default' && (
              <>
                <ProfileBioCard
                  user={user}
                  isOwnBio={isOwnBio}
                  isBioExpanded={isBioExpanded}
                  setIsBioExpanded={setIsBioExpanded}
                  currentUsersBio={currentUsersBio}
                  setCurrentUsersBio={setCurrentUsersBio}
                  onBioModified={setBanner}
                  saveRef={saveRef}
                />

                <div
                  className="mt-4 w-full border-t-4 border-blue-600 bg-neutral-800 px-4 pt-4 md:hidden"
                  {...swipeHandlers}
                >
                  {currentSwipeView === 'skillChart' ? (
                    <div>
                      <h2 className="text-xl font-bold text-white">SKILL CHART</h2>
                      <SkillRadarChart
                        categoryChallenges={categoryChallenges}
                        username={user?.username}
                      />
                    </div>
                  ) : (
                    <DifficultyBreakdownCard
                      completionData={completionData}
                      solvedChallenges={totalCompletedChallenges}
                      username={user?.username}
                    />
                  )}
                  <hr className="mt-4 border-neutral-700 px-4" />
                </div>

                <ProfileContentTabs
                  user={user}
                  activeTab={activeTab}
                  setActiveTab={setActiveTab}
                  selectedYear={selectedYear}
                  onYearChange={handleYearChange}
                  activityData={activityData}
                />
              </>
            )}

            <ToastContainer
              position="top-right"
              autoClose={5000}
              hideProgressBar={false}
              newestOnTop={false}
              closeOnClick
              rtl={false}
              pauseOnFocusLoss
              draggable
              pauseOnHover
              theme="dark"
            />
          </div>
        </div>
      </main>

      <div className="mt-4" />
      <div className="flex h-full w-full grow basis-0" />
      <Footer />

      {banner && (
        <div
          ref={saveRef}
          style={{ backgroundColor: '#212121' }}
          id="savebanner"
          className="fixed inset-x-0 bottom-0 flex flex-col justify-between gap-x-8 gap-y-4 p-6 ring-1 ring-gray-900/10 md:flex-row md:items-center lg:px-8"
        >
          <p className="max-w-4xl text-2xl leading-6 text-white">
            You have unsaved changes.
          </p>
          <div className="flex flex-none items-center gap-x-5">
            <button
              onClick={handleSaveBio}
              type="button"
              className="rounded-sm bg-green-700 px-3 py-2 text-xl font-semibold text-white shadow-sm hover:bg-gray-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-900"
            >
              Save Changes
            </button>
            <button
              onClick={closeUnsavedNotif}
              type="button"
              className="text-xl font-semibold leading-6 text-white"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </>
  );
}
