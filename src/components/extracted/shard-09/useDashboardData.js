import { useCallback, useContext, useEffect, useState } from 'react';
import { Context } from '@/context';
import request from '@/utils/request';

const api = process.env.NEXT_PUBLIC_API_URL;

function read(path, signal) {
  return request(`${api}${path}`, 'GET', null, { signal });
}

function useSolveStreak() {
  // undefined is the initial load. null is an error, distinct from a real zero.
  const [streak, setStreak] = useState();
  const [reload, setReload] = useState(0);
  const retry = useCallback(() => {
    setStreak(undefined);
    setReload((count) => count + 1);
  }, []);

  useEffect(() => {
    let controller;
    let timer;

    async function refresh() {
      controller?.abort();
      controller = new AbortController();
      const { signal } = controller;
      const result = await read('/account/streak', signal);
      if (signal.aborted) return;
      const valid = ['current', 'best', 'todayCount', 'totalSolves'].every(
        (key) => Number.isSafeInteger(result?.[key]) && result[key] >= 0
      ) && typeof result?.solvedToday === 'boolean';
      setStreak(valid ? result : null);
    }

    function scheduleReset() {
      const now = new Date();
      const midnight = now.setUTCHours(24, 0, 0, 0);
      timer = window.setTimeout(() => {
        setStreak(undefined);
        refresh();
        scheduleReset();
      }, midnight - Date.now() + 500);
    }

    function onVisible() {
      // Returning from a challenge in a second tab can change today's goal.
      if (!document.hidden) refresh();
    }

    refresh();
    scheduleReset();
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      clearTimeout(timer);
      controller?.abort();
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [reload]);

  return { streak, retry };
}

export function useDashboardData() {
  const { setPoints } = useContext(Context);
  const [recommended, setRecommended] = useState();
  const [popular, setPopular] = useState();
  const [account, setAccount] = useState();
  const [activities, setActivities] = useState();
  const [isOnboardingOpen, setIsOnboardingOpen] = useState(false);
  const { streak, retry } = useSolveStreak();

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    async function loadChallenges(path, update) {
      const items = await read('/challenges/dash/' + path, signal);
      if (!signal.aborted) update(Array.isArray(items) ? items : []);
    }

    async function loadAccount() {
      const user = await read('/account', signal);
      if (signal.aborted) return;
      setAccount(user?.username ? user : null);
      if (user?.username && Number.isFinite(user.points)) setPoints(user.points);
      if (user?.username && user.hasCompletedOnboarding === false) {
        setIsOnboardingOpen(true);
      }
    }

    async function refreshFeed() {
      if (document.hidden) return;
      const data = await read('/activityFeed/', signal);
      if (signal.aborted) return;
      if (Array.isArray(data?.activityFeed)) {
        setActivities(data.activityFeed.slice().reverse());
      } else {
        setActivities((last) => last ?? null);
      }
    }

    loadChallenges('recommended', setRecommended);
    loadChallenges('popular', setPopular);
    loadAccount();
    refreshFeed();
    const interval = setInterval(refreshFeed, 30000);
    document.addEventListener('visibilitychange', refreshFeed);
    return () => {
      controller.abort();
      clearInterval(interval);
      document.removeEventListener('visibilitychange', refreshFeed);
    };
  }, [setPoints]);

  return {
    recommended,
    popular,
    account,
    activities,
    isOnboardingOpen,
    completeOnboarding: () => setIsOnboardingOpen(false),
    streak,
    retry,
  };
}
