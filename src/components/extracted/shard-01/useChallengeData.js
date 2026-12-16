import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'react-toastify';
import request, { fetchJson } from '@/utils/request';

function buildPlaceholderChallenge(challengeId) {
  return {
    id: challengeId,
    title: 'Challenge Preview',
    content: `
## Access Required

This challenge requires you to **login to CTFGuide** to view the full content, access hints, submit flags, and track your progress.

### What you'll get with a free account:
- Full challenge descriptions and content
- Progressive hints system
- Interactive Linux terminals
- Progress tracking and leaderboards
- Community discussions and writeups
- Points and achievement system

**Ready to start your cybersecurity journey?**
`,
    difficulty: 'PREVIEW',
    category: ['Preview'],
    creator: 'CTFGuide',
    views: 0,
    upvotes: 0,
    downvotes: 0,
  };
}

export function useChallengeData({
  urlChallengeId,
  urlSelectedTab,
  urlWriteupId,
  isAuthenticated,
  authLoading,
  onFlagSuccess,
}) {
  const [cache, _setCache] = useState({});
  const [selectedWriteup, setSelectedWriteup] = useState(null);
  const [loadingFlagSubmit, setLoadingFlagSubmit] = useState(false);
  const loadedChallengeKeyRef = useRef('');

  const setCache = useCallback((name, value) => {
    _setCache((prev) => ({ ...prev, [name]: value }));
  }, []);

  useEffect(() => {
    if (!urlChallengeId || authLoading) return undefined;

    const fetchKey = `${urlChallengeId}:${isAuthenticated ? 'auth' : 'pub'}`;
    if (loadedChallengeKeyRef.current === fetchKey) return undefined;

    let cancelled = false;
    const controller = new AbortController();

    async function loadChallenge() {
      try {
        if (isAuthenticated) {
          const endpoint = `${process.env.NEXT_PUBLIC_API_URL}/challenges/${urlChallengeId}`;
          const result = await request(endpoint, 'GET', null, { signal: controller.signal });
          if (!cancelled && result?.success) {
            loadedChallengeKeyRef.current = fetchKey;
            setCache('challenge', result.body);
          }
        } else {
          const publicEndpoint = `${process.env.NEXT_PUBLIC_API_URL}/public/challenges/${urlChallengeId}`;
          const response = await fetchJson(publicEndpoint, {
            method: 'GET',
            credentials: 'omit',
            headers: { 'Content-Type': 'application/json' },
            signal: controller.signal,
          });
          if (cancelled) return;
          if (response.ok && response.data?.success && response.data?.challenge) {
            loadedChallengeKeyRef.current = fetchKey;
            setCache('challenge', response.data.challenge);
          } else if (!response.ok) {
            loadedChallengeKeyRef.current = fetchKey;
            setCache('challenge', buildPlaceholderChallenge(urlChallengeId));
          }
        }
      } catch (error) {
        if (!cancelled && error?.name !== 'AbortError') {
          console.error(`Failed to fetch challenge: ${error}`);
        }
      }
    }

    loadChallenge();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [urlChallengeId, isAuthenticated, authLoading, setCache]);

  useEffect(() => {
    if (urlSelectedTab !== 'writeups' || !urlWriteupId) return undefined;

    let cancelled = false;
    const controller = new AbortController();

    async function loadWriteup() {
      try {
        const response = await request(
          `${process.env.NEXT_PUBLIC_API_URL}/writeups/${urlWriteupId}`,
          'GET',
          null,
          { signal: controller.signal }
        );
        if (!cancelled && response?.success) {
          setSelectedWriteup(response.writeup);
        }
      } catch (error) {
        if (!cancelled && error?.name !== 'AbortError') {
          console.error('Error fetching writeup:', error);
        }
      }
    }

    loadWriteup();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [urlSelectedTab, urlWriteupId]);

  const onSubmitFlag = async (e) => {
    e.preventDefault();
    if (loadingFlagSubmit) return;

    const flag = e.target.elements.flag.value;
    setLoadingFlagSubmit(true);
    try {
      const endpoint = `${process.env.NEXT_PUBLIC_API_URL}/challenges/${urlChallengeId}/submissions`;
      const result = await request(endpoint, 'POST', { keyword: flag });
      const { incorrect, error, points: earnedPoints } = result ?? {};
      if (error || !result) {
        toast.error(error || 'Failed to submit flag.');
        return;
      }
      if (incorrect) {
        toast.error(incorrect);
        return;
      }
      onFlagSuccess(earnedPoints);
    } catch (error) {
      console.error(error);
      toast.error('An unexpected error occurred.');
    } finally {
      setLoadingFlagSubmit(false);
    }
  };

  return {
    cache,
    setCache,
    selectedWriteup,
    setSelectedWriteup,
    loadingFlagSubmit,
    onSubmitFlag,
  };
}
