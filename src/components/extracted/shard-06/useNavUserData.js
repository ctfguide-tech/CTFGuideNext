import { useEffect, useState } from 'react';
import request from '@/utils/request';
import timeTracker from '@/utils/timeTracker';

function formatNotificationAgo(value) {
  const age = (Date.now() - new Date(value).getTime()) / 1000;
  if (!Number.isFinite(age)) return '';
  const date = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
  for (const [unit, size] of [
    ['day', 86400],
    ['hour', 3600],
    ['minute', 60],
  ]) {
    if (age >= size) return date.format(-Math.floor(age / size), unit);
  }
  return 'Just now';
}

export function useNavUserData({ guestAllowed, username }) {
  const [notificationData, setNotifications] = useState([]);
  useEffect(() => {
    if (guestAllowed || !username) return;
    const controller = new AbortController();
    request(
      process.env.NEXT_PUBLIC_API_URL + '/account/notifications',
      'GET',
      null,
      { signal: controller.signal },
    ).then((items) => {
      if (!controller.signal.aborted && Array.isArray(items)) {
        setNotifications(
          items.map((item) => ({
            ...item,
            receivedTime: formatNotificationAgo(item.createdAt),
          })),
        );
      }
    });
    timeTracker.startTracking();
    const sync = () => {
      if (document.hidden) timeTracker.syncWithServer();
    };
    document.addEventListener('visibilitychange', sync);
    return () => {
      controller.abort();
      document.removeEventListener('visibilitychange', sync);
      timeTracker.stopTracking();
    };
  }, [guestAllowed, username]);
  return { notificationData };
}
