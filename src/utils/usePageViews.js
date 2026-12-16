import { useEffect, useRef } from 'react';
import { useRouter } from 'next/router';
import { fetchJson } from './request';

// Match Next's route templates. New pages are excluded until explicitly added.
const groups = {
  home: ['/'],
  dashboard: ['/dashboard', '/dashboard/badges', '/dashboard/likes', '/dashboard/my-challenges'],
  practice: ['/practice', '/practice/explore', '/practice/getting-started', '/practice/hub', '/practice/problems'],
  challenges: ['/challenges/[...id]'],
  learn: ['/learn/modules', '/learn/paths/[pathId]', '/learn/lessons/[id]', '/learn/[lessonId]', '/tutorials/welcome-to-ctfguide'],
  guides: ['/guides', '/guides/about', '/guides/create', '/guides/solve'],
  leaderboards: ['/leaderboards'],
  competitions: ['/competitions'],
  profiles: ['/users/[user]', '/dashboard/profile'],
  community: ['/friends', '/dashboard/friends', '/dashboard/my-friends', '/explorers'],
  groups: [
    '/groups', '/groups/create', '/groups/[group]/home', '/groups/[group]/settings',
    '/groups/[group]/gradebook', '/groups/[group]/student-gradebook',
    '/groups/[group]/view-all-announcements', '/groups/[group]/view-all-members',
    '/groups/[group]/new-assignment', '/groups/[group]/view-all-assignments', '/groups/[group]/edit-assignment/[id]',
    '/groups/admin/class', '/groups/admin/create', '/groups/admin/home',
  ],
  assignments: ['/assignments/[code]/submissions/[id]', '/assignments/student/[code]', '/assignments/teacher/[code]'],
  create: ['/create', '/create/compute', '/create/edit', '/create/editor', '/create/learn/editor', '/create/new', '/create/settings'],
  settings: ['/settings', '/settings/general', '/settings/preferences'],
  terminal: ['/terminal'],
  live: ['/live'],
  education: ['/education'],
  enterprise: ['/enterprise'],
};

const pageByRoute = new Map(
  Object.entries(groups).flatMap(([group, routes]) => routes.map((route) => [route, group])),
);

export function usePageViews(signedIn) {
  const { isReady, pathname, asPath } = useRouter();
  const lastPath = useRef(null);
  // React runs this effect for the committed page, not for prefetches or aborted
  // navigation. The path distinguishes two visits under one dynamic template.
  const path = asPath.split(/[?#]/, 1)[0];
  useEffect(() => {
    const page = pageByRoute.get(pathname);
    if (!signedIn || !isReady || !page || navigator.globalPrivacyControl || navigator.doNotTrack === '1') {
      lastPath.current = null;
      return;
    }
    if (lastPath.current === path) return;
    lastPath.current = path;

    // Send only the category, even when the browser is using same-origin APIs.
    void fetchJson(`${process.env.NEXT_PUBLIC_API_URL}/activity/page-view`, {
      method: 'POST',
      includeAuth: true,
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ page }),
    }).catch(() => {
      // A missed view must never interrupt navigation or trigger a retry.
    });
  }, [signedIn, isReady, pathname, path]);
}
