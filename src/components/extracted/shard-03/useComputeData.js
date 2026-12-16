import { useState, useEffect, useCallback, useContext } from 'react';
import request, {
  fetchJson,
  getCookie,
  hydrateAuthSession,
} from '@/utils/request';
import { Context } from '@/context';

function transformImages(data) {
  if (!Array.isArray(data)) return [];
  return data.map((img) => {
    const name = img.name || 'Unnamed Image';
    const description = img.fullName
      ? `Image: ${img.fullName}`
      : `Created: ${img.created}`;
    return {
      id: img.id,
      name,
      description,
      ...img,
    };
  });
}

/** Manage container, image, and challenge fetching plus authenticated docket API mutations. */
export function useComputeData() {
  const { username, loadingAccount } = useContext(Context);
  const [available, setAvailable] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [containers, setContainers] = useState([]);
  const [userImages, setUserImages] = useState([]);
  const [challengeList, setChallengeList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const getDocketHeaders = useCallback(async (extra = {}) => {
    const token = (await hydrateAuthSession()) || getCookie();
    return {
      Authorization: `Bearer ${token}`,
      ...extra,
    };
  }, []);

  const refreshContainers = useCallback(
    async (signal) => {
      try {
        setLoading(true);
        const userId = username;
        const result = await fetchJson(
          `${process.env.NEXT_PUBLIC_DOCKET_URL}/api/challenge-containers?creatorId=${encodeURIComponent(userId)}`,
          { includeAuth: true, credentials: 'omit', signal },
        );
        if (!result.ok) {
          throw new Error('This service is temporarily disabled.');
        }
        setContainers(Array.isArray(result.data) ? result.data : []);
        setError(null);
      } catch (err) {
        if (err?.name !== 'AbortError') {
          console.error('This service is temporarily disabled', err);
          setError('Failed to load containers. Please try again later.');
        }
      } finally {
        setLoading(false);
      }
    },
    [username],
  );

  const refreshUserImages = useCallback(
    async (signal) => {
      try {
        const userId = username;
        const result = await fetchJson(
          `${process.env.NEXT_PUBLIC_DOCKET_URL}/api/challenge-containers/images/simple?creatorId=${encodeURIComponent(userId)}`,
          { includeAuth: true, credentials: 'omit', signal },
        );
        if (result.ok) {
          setUserImages(transformImages(result.data));
        }
      } catch (err) {
        if (err?.name !== 'AbortError') {
          console.error('Failed to fetch user images:', err);
        }
      }
    },
    [username],
  );

  useEffect(() => {
    if (loadingAccount) return;
    if (!username || !process.env.NEXT_PUBLIC_DOCKET_URL) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setAvailable(false);
    setError(null);
    let cancelled = false;
    const controller = new AbortController();

    const loadInitial = async () => {
      const userId = username;
      const docketBase = process.env.NEXT_PUBLIC_DOCKET_URL;
      const apiBase = process.env.NEXT_PUBLIC_API_URL;

      const [containersRes, imagesRes, challengesRes] = await Promise.all([
        fetchJson(
          `${docketBase}/api/challenge-containers?creatorId=${encodeURIComponent(userId)}`,
          { includeAuth: true, credentials: 'omit', signal: controller.signal },
        ).catch(() => ({ ok: false })),
        fetchJson(
          `${docketBase}/api/challenge-containers/images/simple?creatorId=${encodeURIComponent(userId)}`,
          { includeAuth: true, credentials: 'omit', signal: controller.signal },
        ).catch(() => ({ ok: false })),
        request(`${apiBase}/account/challenges?state=all`, 'GET', null, {
          signal: controller.signal,
        }),
      ]);

      if (cancelled) return;

      setAvailable(
        containersRes.ok && imagesRes.ok && Array.isArray(challengesRes),
      );
      if (containersRes.ok) {
        setContainers(
          Array.isArray(containersRes.data) ? containersRes.data : [],
        );
      } else {
        setError('Failed to load containers. Please try again later.');
      }

      if (imagesRes.ok) {
        setUserImages(transformImages(imagesRes.data));
      }

      setChallengeList(Array.isArray(challengesRes) ? challengesRes : []);
      setLoading(false);
    };

    const timer = setTimeout(() => controller.abort(), 15000);
    loadInitial()
      .catch(() => {
        if (!cancelled) setLoading(false);
      })
      .finally(() => clearTimeout(timer));
    return () => {
      clearTimeout(timer);
      cancelled = true;
      controller.abort();
    };
  }, [username, loadingAccount, attempt]);

  const deleteContainer = useCallback(
    async (id) => {
      const headers = await getDocketHeaders();
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_DOCKET_URL}/api/challenge-containers/${id}`,
        { method: 'DELETE', headers },
      );
      if (!response.ok) {
        throw new Error('Failed to delete container');
      }
      await refreshContainers();
    },
    [getDocketHeaders, refreshContainers],
  );

  const rebootContainer = useCallback(
    async (containerId) => {
      const headers = await getDocketHeaders({
        'Content-Type': 'application/json',
      });
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_DOCKET_URL}/api/challenge-containers/reboot`,
        {
          method: 'POST',
          headers,
          body: JSON.stringify({ id: containerId }),
        },
      );
      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || 'Failed to reboot container');
      }
    },
    [getDocketHeaders],
  );

  return {
    username,
    available,
    retry: () => setAttempt((value) => value + 1),
    containers,
    userImages,
    challengeList,
    loading,
    error,
    setError,
    getUserId: () => username,
    getDocketHeaders,
    refreshContainers,
    refreshUserImages,
    deleteContainer,
    rebootContainer,
  };
}
