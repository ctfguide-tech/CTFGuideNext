import { useEffect, useState } from 'react';
import { fetchJson } from '@/utils/request';

export async function profileRequest(path, options) {
  const response = await fetchJson(process.env.NEXT_PUBLIC_API_URL + path, {
    includeAuth: true,
    cache: 'no-store',
    ...options,
  });
  if (!response.ok || response.data == null) {
    throw Object.assign(new Error('Profile request failed'), { status: response.status });
  }
  return response.data;
}

// Every section can retry independently. Never render a prior URL's response
// while navigating between people or paging through a follower list.
export function useProfileResource(path) {
  const [request, setRequest] = useState(0);
  const [result, setResult] = useState({});
  useEffect(() => {
    if (!path) return;
    const controller = new AbortController();
    profileRequest(path, { signal: controller.signal })
      .then((data) => {
        if (!controller.signal.aborted) setResult({ path, request, data });
      })
      .catch((error) => {
        if (!controller.signal.aborted) setResult({ path, request, error });
      });
    return () => controller.abort();
  }, [path, request]);
  const current = result.path === path && result.request === request;
  return {
    data: current ? result.data : undefined,
    error: current ? result.error : undefined,
    loading: !current,
    reload: () => setRequest((n) => n + 1),
  };
}

export function useProfileData(username) {
  const base = '/users/' + encodeURIComponent(username);
  const profile = useProfileResource(base);
  const user = profile.data;
  const visible =
    user?.username === username && (!user.status || user.status === 'ACTIVE') && user.role !== 'DISABLED';
  const part = (name) => (visible ? base + '/' + name : null);
  const rank = useProfileResource(part('rank'));
  const points = useProfileResource(part('points'));
  const activity = useProfileResource(visible ? '/activity/' + encodeURIComponent(username) : null);
  const solved = useProfileResource(part('solvedChallenges'));
  const created = useProfileResource(part('challenges'));
  const writeups = useProfileResource(part('writeups'));
  const badges = useProfileResource(part('userBadges'));

  // Derive the counts and category chart from the same verified public set.
  // The older breakdown APIs also count private classroom copies.
  const published = (item) => item?.id && item.state === 'STANDARD_VERIFIED' && !item.private;
  const collections = {
    solved: {
      ...solved,
      items: Array.isArray(solved.data)
        ? solved.data.map((entry) => entry?.challenge).filter(published)
        : null,
    },
    created: { ...created, items: Array.isArray(created.data) ? created.data.filter(published) : null },
    writeups: {
      ...writeups,
      items: Array.isArray(writeups.data)
        ? writeups.data.filter((item) => item?.id && item.draft === false)
        : null,
    },
    badges: {
      ...badges,
      items: Array.isArray(badges.data?.badges) ? badges.data.badges.filter((item) => item?.badge) : null,
    },
  };
  return { profile, user, visible, rank, points, activity, collections };
}

export function label(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/[_-]+/g, ' ')
    .replace(/^\w/, (c) => c.toUpperCase());
}

export function categories(challenge) {
  return [
    ...new Set(
      [challenge.category]
        .flat()
        .filter(Boolean)
        .map((name) => {
          if (/^reverse.?engineering$/i.test(name)) return 'Reverse engineering';
          return label(name);
        }),
    ),
  ];
}
