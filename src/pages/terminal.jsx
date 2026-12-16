import Head from 'next/head';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/router';
import { useEffect, useRef, useState } from 'react';
import { ToastContainer, toast } from 'react-toastify';
import 'react-loading-skeleton/dist/skeleton.css';
import 'react-toastify/dist/ReactToastify.css';
import { StandardNav } from '@/components/StandardNav';
import request, { getCookie, hydrateAuthSession } from '@/utils/request';
import api from '@/utils/terminal-api';
import {
  FlagDialog,
  PointsModal,
} from '@/components/extracted/shard-07/TerminalModals';
import {
  DescriptionPage,
  HintsPage,
} from '@/components/extracted/shard-07/TerminalChallengeInfo';
import { WriteUpPage } from '@/components/extracted/shard-07/TerminalWriteUpTab';
import { LeaderboardPage } from '@/components/extracted/shard-07/TerminalLeaderboardTab';
import { CommentsPage } from '@/components/extracted/shard-07/TerminalCommentsTab';

const TerminalViewport = dynamic(
  () => import('@/components/terminal/TerminalViewport'),
  { ssr: false }
);

const LOADING_MESSAGE = 'Connecting to terminal service...';

const CHALLENGE_TABS = {
  description: { text: 'Description', element: DescriptionPage },
  'write-up': { text: 'Write Up', element: WriteUpPage },
  hints: { text: 'Hints', element: HintsPage },
  leaderboard: { text: 'Leaderboard', element: LeaderboardPage },
  comments: { text: 'Comments', element: CommentsPage },
};

export default function Challenge() {
  const router = useRouter();
  const [urlChallengeId] = router?.query?.id ?? [undefined];
  const [cache, _setCache] = useState({});
  const fetchedChallengeIdRef = useRef(null);
  const loadingFlagSubmitRef = useRef(false);
  const [isPointsModalOpen, setIsPointsModalOpen] = useState(false);
  const [awardedPoints, setAwardedPoints] = useState(0);
  const [terminalSession, setTerminalSession] = useState(null);
  const [minutesRemaining, setMinutesRemaining] = useState(60);
  const [fetchingTerminal, setFetchingTerminal] = useState(true);

  useEffect(() => {
    if (!urlChallengeId || fetchedChallengeIdRef.current === urlChallengeId) {
      return undefined;
    }
    let cancelled = false;

    (async () => {
      try {
        const getChallengeByIdEndPoint = `${process.env.NEXT_PUBLIC_API_URL}/challenges/${urlChallengeId}`;
        const getChallengeResult = await request(
          getChallengeByIdEndPoint,
          'GET',
          null
        );
        if (cancelled) return;
        if (getChallengeResult?.success) {
          fetchedChallengeIdRef.current = urlChallengeId;
          _setCache((prev) => ({ ...prev, challenge: getChallengeResult.body }));
        }
      } catch (error) {
        console.error('Failed to fetch challenge:', error);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [urlChallengeId]);

  const showPointsModal = (points) => {
    setAwardedPoints(points);
    setIsPointsModalOpen(true);
  };

  const onSubmitFlag = async (e) => {
    e.preventDefault();
    if (loadingFlagSubmitRef.current) return;
    const flag = e.target.elements.flag.value;
    loadingFlagSubmitRef.current = true;
    try {
      const submitChallengeEndpoint = `${process.env.NEXT_PUBLIC_API_URL}/challenges/${urlChallengeId}/submissions`;
      const submitChallengeResult = await request(
        submitChallengeEndpoint,
        'POST',
        { keyword: flag }
      );
      const { incorrect, error, points } = submitChallengeResult ?? {};
      if (error || !submitChallengeResult) {
        toast.error(error);
        return;
      }
      if (incorrect) {
        toast.error(incorrect);
        return;
      }
      showPointsModal(points);
    } catch (error) {
      console.error(error);
      toast.error('An unexpected error occurred.');
    } finally {
      loadingFlagSubmitRef.current = false;
    }
  };

  const createTerminal = async () => {
    setFetchingTerminal(true);
    try {
      const token = (await hydrateAuthSession()) || getCookie();
      const data = await api.createSession('playground', token);
      if (data && data.wsUrl) {
        setTerminalSession(data);
        setMinutesRemaining(data.minutesRemaining ?? 60);
      } else {
        toast.error('Unable to create the terminal, please try again');
      }
    } finally {
      setFetchingTerminal(false);
    }
  };

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const token = (await hydrateAuthSession()) || getCookie();
        if (cancelled) return;
        const data = await api.createSession('playground', token);
        if (cancelled) return;
        if (data && data.wsUrl) {
          setTerminalSession(data);
          setMinutesRemaining(data.minutesRemaining ?? 60);
        } else {
          toast.error('Unable to create the terminal, please try again');
        }
      } finally {
        if (!cancelled) {
          setFetchingTerminal(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setMinutesRemaining((prev) => (prev > 0 ? prev - 1 : 0));
    }, 60000);

    return () => clearInterval(interval);
  }, []);

  const handleReconnect = async () => {
    if (!terminalSession?.sessionId) return null;
    const token = (await hydrateAuthSession()) || getCookie();
    const refreshed = await api.getSession(terminalSession.sessionId, token);
    if (refreshed?.wsUrl) {
      setTerminalSession(refreshed);
      if (typeof refreshed.minutesRemaining === 'number') {
        setMinutesRemaining(refreshed.minutesRemaining);
      }
      return refreshed;
    }
    return null;
  };

  const handleRestart = async () => {
    if (!terminalSession?.sessionId) return;
    setFetchingTerminal(true);
    try {
      const token = (await hydrateAuthSession()) || getCookie();
      const restarted = await api.restartSession(
        terminalSession.sessionId,
        token
      );
      if (restarted?.wsUrl) {
        setTerminalSession(restarted);
        setMinutesRemaining(restarted.minutesRemaining ?? 60);
        toast.success('Workspace reset');
      } else {
        toast.error('Failed to reset workspace');
      }
    } finally {
      setFetchingTerminal(false);
    }
  };

  const handleTerminate = async () => {
    if (!terminalSession?.sessionId) return;
    const token = (await hydrateAuthSession()) || getCookie();
    await api.terminateSession(terminalSession.sessionId, token);
    setTerminalSession(null);
    toast.info('Terminal session stopped');
  };

  void CHALLENGE_TABS;
  void cache;
  void onSubmitFlag;

  return (
    <>
      <Head>
        <title>Terminal - CTFGuide</title>
        <meta
          name="description"
          content="Cybersecurity made easy for everyone"
        />
      </Head>
      <FlagDialog />
      <PointsModal
        isOpen={isPointsModalOpen}
        setIsOpen={setIsPointsModalOpen}
        points={awardedPoints}
      />
      <div className="flex flex-col min-w-[64rem] text-white overflow-x-auto overflow-y-hidden min-h-0 h-screen">
        <StandardNav alignCenter={false} />
        <main className="flex flex-grow p-2 gap-2 overflow-y-hidden">
          <div className="flex flex-col flex-1 bg-neutral-800 overflow-hidden rounded-md">
            <div className="grow bg-neutral-950 w-full overflow-hidden">
              <div className="h-full">
                {fetchingTerminal ? (
                  <div className="flex mx-auto text-center justify-center items-center h-full">
                    <div>
                      <div className="text-white text-4xl" aria-hidden="true">
                        <i className="fas fa-spinner fa-spin" />
                      </div>
                      <span className="text-white text-xl" role="status">
                        {LOADING_MESSAGE}
                      </span>
                    </div>
                  </div>
                ) : terminalSession ? (
                  <TerminalViewport
                    session={terminalSession}
                    minutesRemaining={minutesRemaining}
                    onReconnect={handleReconnect}
                    onRestart={handleRestart}
                    onTerminate={handleTerminate}
                  />
                ) : (
                  <div className="flex mx-auto text-center justify-center items-center h-full">
                    <button
                      type="button"
                      onClick={createTerminal}
                      className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded font-semibold"
                    >
                      Launch Terminal
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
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
