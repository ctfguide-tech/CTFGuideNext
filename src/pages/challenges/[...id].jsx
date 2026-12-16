import { useContext, useEffect, useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { ToastContainer } from 'react-toastify';
import 'react-loading-skeleton/dist/skeleton.css';
import 'react-toastify/dist/ReactToastify.css';
import { StandardNav } from '@/components/StandardNav';
import WriteupModal from '@/components/WriteupModal';
import { Context } from '@/context';
import {
  LockedContent,
  PublicNav,
  useAuthentication,
  useCountingAnimation,
} from '@/components/extracted/shard-01/useChallengeAuth';
import { useChallengeData } from '@/components/extracted/shard-01/useChallengeData';
import { ChallengeTerminalPane } from '@/components/extracted/shard-01/ChallengeTerminalPane';
import { PointsModal, TabLink } from '@/components/extracted/shard-01/ChallengeModals';
import { DescriptionPage } from '@/components/extracted/shard-01/ChallengeDescriptionTab';
import { HintsPage } from '@/components/extracted/shard-01/ChallengeHintsTab';
import { WriteUpPage } from '@/components/extracted/shard-01/ChallengeWriteupsTab';
import { LeaderboardPage } from '@/components/extracted/shard-01/ChallengeLeaderboardTab';
import { CommentsPage } from '@/components/extracted/shard-01/ChallengeCommentsTab';
import { AIPage } from '@/components/extracted/shard-01/ChallengeAITab';

const TABS = {
  description: { text: 'Description', element: DescriptionPage, requiresAuth: false },
  hints: { text: 'Hints', element: HintsPage, requiresAuth: true },
  comments: { text: 'Comments', element: CommentsPage, requiresAuth: true },
  'write-up': { text: 'Writeups', element: WriteUpPage, requiresAuth: true },
  leaderboard: { text: 'Leaderboard', element: LeaderboardPage, requiresAuth: false },
  AI: { text: 'AI', element: AIPage, requiresAuth: true },
};

function ChallengeLoadingView() {
  return (
    <>
      <Head>
        <title>Challenge - CTFGuide</title>
        <meta name="description" content="Cybersecurity made easy for everyone" />
      </Head>
      <div className="flex flex-col text-white overflow-x-auto overflow-y-hidden min-h-0 h-screen md:min-w-[64rem]">
        <StandardNav alignCenter={false} />
        <main className="flex flex-grow items-center justify-center">
          <div className="text-center">
            <div className="text-4xl mb-4" aria-hidden="true">
              <i className="fas fa-spinner fa-spin text-blue-400" />
            </div>
            <p className="text-gray-300">Loading challenge...</p>
          </div>
        </main>
      </div>
    </>
  );
}

function FlagSubmissionBar({ isAuthenticated, loadingFlagSubmit, onSubmitFlag }) {
  if (!isAuthenticated) {
    return (
      <div className="shrink-0 bg-neutral-800 h-12 w-full flex items-center justify-center">
        <div className="bg-blue-600/20 border border-blue-500/50 rounded px-4 py-2 text-blue-400 text-sm">
          <i className="fas fa-lock mr-2" aria-hidden="true" />
          <Link href="/login" className="text-blue-400 hover:text-blue-300 underline">
            Login to CTFGuide
          </Link>{' '}
          to submit flags and track your progress
        </div>
      </div>
    );
  }

  return (
    <div className="shrink-0 bg-neutral-800 h-12 w-full">
      <form onSubmit={onSubmitFlag} className="flex items-center p-1 gap-2 h-full">
        <label
          htmlFor="flag-submission-input"
          className="text-xs font-medium text-neutral-300 px-1 shrink-0"
        >
          Flag
        </label>
        <input
          id="flag-submission-input"
          name="flag"
          type="text"
          required
          placeholder="Enter flag submission here"
          className="text-white bg-neutral-900 border-neutral-600 h-full p-0 rounded-sm grow px-2 w-1/2 text-sm md:text-base"
        />
        <input
          name="submitFlag"
          type="submit"
          value="Submit Flag"
          disabled={loadingFlagSubmit}
          className="h-full border border-green-500/50 hover:border-green-200/50 bg-green-600 hover:bg-green-500 disabled:bg-neutral-800 disabled:text-neutral-400 disabled:border-neutral-500/50 transition-colors text-green-50 cursor-pointer disabled:cursor-default px-2 rounded-sm text-sm md:text-base"
        />
      </form>
    </div>
  );
}

export default function Challenge() {
  const router = useRouter();
  const [isChallengeFullscreen, setIsChallengeFullscreen] = useState(true);
  const [isPointsModalOpen, setIsPointsModalOpen] = useState(false);
  const [awardedPoints, setAwardedPoints] = useState(0);
  const [disqualifiedByAi, setDisqualifiedByAi] = useState(false);
  const [solveMessage, setSolveMessage] = useState('');
  const { isAuthenticated, authLoading } = useAuthentication();
  const { points, setPoints } = useContext(Context);
  const navbarPointsAnimation = useCountingAnimation(points, 1500);
  const startPointsAnimation = navbarPointsAnimation.startAnimation;

  useEffect(() => {
    if (points > 0) {
      startPointsAnimation(points);
    }
  }, [points, startPointsAnimation]);

  const [urlChallengeId, urlSelectedTab, urlWriteupId] = (router ?? {})?.query?.id ?? [
    undefined,
    undefined,
    undefined,
  ];

  const normalizedTabKey = urlSelectedTab === 'writeups' ? 'write-up' : urlSelectedTab;
  const selectedTab = TABS[normalizedTabKey] ?? TABS.description;
  const SelectedTabComponent = selectedTab.element;

  const {
    cache,
    challengeError,
    setCache,
    selectedWriteup,
    setSelectedWriteup,
    loadingFlagSubmit,
    onSubmitFlag,
  } = useChallengeData({
    urlChallengeId,
    urlSelectedTab,
    urlWriteupId,
    isAuthenticated,
    authLoading,
    onFlagSuccess: (payload) => {
      const earned = typeof payload === 'object' ? (payload?.points ?? 0) : (payload ?? 0);
      setAwardedPoints(earned);
      setDisqualifiedByAi(Boolean(typeof payload === 'object' && payload?.disqualifiedByAi));
      setSolveMessage(typeof payload === 'object' && payload?.message ? payload.message : '');
      setIsPointsModalOpen(true);
      if (earned > 0) {
        const newTotalPoints = points + earned;
        setPoints(newTotalPoints);
        startPointsAnimation(newTotalPoints);
      }
    },
  });

  const handleWriteupSelect = (writeup) => {
    setSelectedWriteup(writeup);
    router.push(`/challenges/${urlChallengeId}/write-up/${writeup.id}`);
  };

  if (authLoading) {
    return <ChallengeLoadingView />;
  }

  if (challengeError) {
    const archived = challengeError.status === 410;
    return (
      <div className="min-h-screen text-white">
        <Head><title>{archived ? 'Challenge archived' : 'Challenge unavailable'} | CTFGuide</title></Head>
        {isAuthenticated ? <StandardNav /> : <PublicNav />}
        <main className="mx-auto max-w-xl px-6 py-20 text-center">
          <h1 className="text-2xl font-medium">{archived ? 'Challenge archived' : 'Challenge unavailable'}</h1>
          <p className="mt-3 text-neutral-300" role="status">
            {archived
              ? 'This challenge is no longer available for practice.'
              : 'We couldn’t load this challenge. Check the link or try again later.'}
          </p>
          <Link href="/practice" className="mt-6 inline-flex rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-500">
            Browse challenges
          </Link>
        </main>
      </div>
    );
  }

  return (
    <>
      <Head>
        <title>Challenge - CTFGuide</title>
        <meta name="description" content="Cybersecurity made easy for everyone" />
      </Head>
      <PointsModal
        isOpen={isPointsModalOpen}
        setIsOpen={setIsPointsModalOpen}
        points={awardedPoints}
        disqualifiedByAi={disqualifiedByAi}
        message={solveMessage}
      />
      <div className="flex flex-col text-white overflow-x-auto overflow-y-hidden min-h-0 h-screen md:min-w-[64rem]">
        {isAuthenticated ? (
          <StandardNav
            alignCenter={false}
            animatedPoints={navbarPointsAnimation.count}
            isPointsAnimating={navbarPointsAnimation.isAnimating}
          />
        ) : (
          <PublicNav />
        )}
        <main className="flex flex-grow p-2 gap-2 overflow-y-hidden flex-col md:flex-row">
          {isChallengeFullscreen && (
            <div className="flex flex-col flex-1 bg-neutral-800 overflow-y-hidden rounded-md">
              <div className="flex shrink-0 p-2 items-center gap-2 bg-neutral-700 h-12 w-full overflow-x-auto">
                {Object.entries(TABS).map(([url, tab]) => (
                  <TabLink
                    tabName={tab.text}
                    selected={selectedTab === tab}
                    url={`/challenges/${urlChallengeId}/${url}`}
                    key={url}
                    requiresAuth={tab.requiresAuth}
                    isAuthenticated={isAuthenticated}
                    onSelect={() => setSelectedWriteup(null)}
                  />
                ))}
              </div>
              {selectedWriteup ? (
                <WriteupModal
                  isOpen
                  onClose={() => setSelectedWriteup(null)}
                  writeup={selectedWriteup}
                />
              ) : selectedTab.requiresAuth && !isAuthenticated ? (
                <LockedContent tabName={selectedTab.text} />
              ) : (
                <SelectedTabComponent
                  cache={cache}
                  setCache={setCache}
                  onWriteupSelect={handleWriteupSelect}
                />
              )}
              {normalizedTabKey !== 'AI' && <div className="flex w-full h-full grow basis-0" />}
              <FlagSubmissionBar
                isAuthenticated={isAuthenticated}
                loadingFlagSubmit={loadingFlagSubmit}
                onSubmitFlag={onSubmitFlag}
              />
              <button
                type="button"
                onClick={() => setIsChallengeFullscreen(false)}
                className="bg-neutral-700/50 hover:bg-neutral-700 text-white px-4 py-1 rounded mt-2 md:hidden"
              >
                <i className="fas fa-exchange-alt" aria-hidden="true" /> Switch to Terminal
              </button>
            </div>
          )}
          <ChallengeTerminalPane
            mobileVisible={!isChallengeFullscreen}
            isAuthenticated={isAuthenticated}
            challenge={cache.challenge?.id === urlChallengeId ? cache.challenge : null}
            onSwitchToChallenge={() => setIsChallengeFullscreen(true)}
          />
        </main>
      </div>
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
    </>
  );
}
