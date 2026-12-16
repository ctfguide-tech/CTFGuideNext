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
  const [challengeError, setChallengeError] = useState(null);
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
    loadedChallengeKeyRef.current = '';
    _setCache({});
    setChallengeError(null);

    async function loadChallenge() {
      try {
        const route = isAuthenticated ? '/challenges/' : '/public/challenges/';
        const response = await fetchJson(
          `${process.env.NEXT_PUBLIC_API_URL}${route}${encodeURIComponent(urlChallengeId)}`,
          {
            includeAuth: isAuthenticated,
            credentials: isAuthenticated ? 'include' : 'omit',
            signal: controller.signal,
          }
        );
        if (cancelled) return;
        const challenge = isAuthenticated ? response.data?.body : response.data?.challenge;
        if (response.ok && response.data?.success && challenge) {
          loadedChallengeKeyRef.current = fetchKey;
          setCache('challenge', challenge);
        } else if (!isAuthenticated && [401, 403].includes(response.status)) {
          setCache('challenge', buildPlaceholderChallenge(urlChallengeId));
        } else {
          setChallengeError({ id: urlChallengeId, status: response.status });
        }
      } catch (error) {
        if (!cancelled && error?.name !== 'AbortError') {
          setChallengeError({ id: urlChallengeId, status: 0 });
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
      const {
        incorrect,
        error,
        points: earnedPoints,
        disqualifiedByAi,
        success: successMessage,
      } = result ?? {};
      if (error || !result) {
        toast.error(error || 'Failed to submit flag.');
        return;
      }
      if (incorrect) {
        toast.error(incorrect);
        return;
      }
      onFlagSuccess({
        points: earnedPoints ?? 0,
        disqualifiedByAi: Boolean(disqualifiedByAi),
        message: successMessage,
      });
    } catch (error) {
      console.error(error);
      toast.error('An unexpected error occurred.');
    } finally {
      setLoadingFlagSubmit(false);
    }
  };

  return {
    cache,
    challengeError: challengeError?.id === urlChallengeId ? challengeError : null,
    setCache,
    selectedWriteup,
    setSelectedWriteup,
    loadingFlagSubmit,
    onSubmitFlag,
  };
}
