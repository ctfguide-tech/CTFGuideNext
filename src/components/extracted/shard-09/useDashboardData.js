import { useEffect, useState } from 'react';
import request from '@/utils/request';
import timeTracker from '@/utils/timeTracker';

const EXAMPLE_OBJECTIVES = [
  { completed: false, description: 'Touch grass' },
  { completed: true, description: 'Eat McDonalds' },
];

export function useDashboardData() {
  const [likes, setLikes] = useState(null);
  const [objectives, setObjectives] = useState(null);
  const [activities, setActivities] = useState([]);
  const [popular, setPopular] = useState(null);
  const [loading, setLoading] = useState(false);
  const [role, setRole] = useState('');
  const [isOnboardingOpen, setIsOnboardingOpen] = useState(false);
  const [completedTasks, setCompletedTasks] = useState(null);
  const [timeProgress, setTimeProgress] = useState(null);

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();
    const apiUrl = process.env.NEXT_PUBLIC_API_URL;
    const reqOptions = { signal: controller.signal };

    const objectivesTimer = setTimeout(() => {
      if (!cancelled) {
        setObjectives(EXAMPLE_OBJECTIVES);
      }
    }, 500);

    const loadInitialDashboard = async () => {
      setLoading(true);
      try {
        const [recommendedRes, popularRes, accountRes, feedRes] = await Promise.all([
          request(`${apiUrl}/challenges/dash/recommended`, 'GET', null, reqOptions),
          request(`${apiUrl}/challenges/dash/popular`, 'GET', null, reqOptions),
          request(`${apiUrl}/account`, 'GET', null, reqOptions),
          request(`${apiUrl}/activityFeed/`, 'GET', null, reqOptions),
        ]);

        if (cancelled) return;

        if (recommendedRes) {
          setLikes(recommendedRes);
        }
        if (popularRes) {
          setPopular(popularRes);
        }
        if (accountRes) {
          setRole(accountRes.role || '');
          setCompletedTasks({
            profilePicture: accountRes.profileImage,
            firstChallenge: accountRes.points > 0,
          });
          if (!accountRes.hasCompletedOnboarding) {
            setIsOnboardingOpen(true);
          }
        }
        if (Array.isArray(feedRes?.activityFeed)) {
          setActivities(feedRes.activityFeed);
        }
      } catch (error) {
        if (!cancelled) {
          console.error('Failed to load dashboard data:', error);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    const checkTimeProgress = async () => {
      const progress = await timeTracker.getWeeklyProgress();
      if (!cancelled && progress) {
        setTimeProgress(progress);
      }
    };

    loadInitialDashboard();
    checkTimeProgress();

    const feedInterval = setInterval(async () => {
      try {
        const res = await request(`${apiUrl}/activityFeed/`, 'GET', null, reqOptions);
        if (!cancelled && Array.isArray(res?.activityFeed) && res.activityFeed.length > 0) {
          setActivities(res.activityFeed);
        }
      } catch (error) {
        if (!cancelled) {
          console.error('Error fetching feed data:', error);
        }
      }
    }, 5000);

    const timeInterval = setInterval(checkTimeProgress, 300000);

    return () => {
      cancelled = true;
      controller.abort();
      clearTimeout(objectivesTimer);
      clearInterval(feedInterval);
      clearInterval(timeInterval);
    };
  }, []);

  const completeOnboarding = () => {
    setIsOnboardingOpen(false);
  };

  return {
    likes,
    objectives,
    activities,
    popular,
    loading,
    role,
    isOnboardingOpen,
    completeOnboarding,
    completedTasks,
    timeProgress,
  };
}
