import { useEffect, useRef, useState } from 'react';
import request from '@/utils/request';
import timeTracker from '@/utils/timeTracker';

const DEFAULT_NOTIFICATION = {
  id: 'default-empty-notification',
  image:
    'https://cutshort-data.s3.amazonaws.com/cloudfront/public/companies/5809d1d8af3059ed5b346ed1/logo-1615367026425-logo-v6.png',
  message: 'You have no notifications.',
  detailPage: '/events',
  receivedTime: '',
};

function formatNotificationAgo(createdAtValue) {
  const currentDate = new Date();
  const createdAt = new Date(createdAtValue);
  const timedelta = currentDate - createdAt;

  let seconds = Math.floor(timedelta / 1000);
  let minutes = Math.floor(seconds / 60);
  seconds %= 60;
  let hours = Math.floor(minutes / 60);
  minutes %= 60;
  const days = Math.floor(hours / 24);
  hours %= 24;

  if (days) return `${days} days`;
  if (hours) return `${hours} hours`;
  if (minutes) return `${minutes} minutes`;
  return `${seconds} seconds`;
}

export function useNavUserData({ guestAllowed, onCloseSearch }) {
  const [notificationData, setNotificationData] = useState([DEFAULT_NOTIFICATION]);
  const [username, setUsername] = useState(null);
  const [pfp, setPfp] = useState(null);
  const timeTrackerInitialized = useRef(false);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' || event.keyCode === 27) {
        onCloseSearch();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [onCloseSearch]);

  useEffect(() => {
    if (!username) {
      return;
    }

    let cancelled = false;
    const cachedPfp = localStorage.getItem('pfp');
    if (cachedPfp) {
      setPfp(cachedPfp);
    }

    const fetchData = async () => {
      try {
        const endPoint = `${process.env.NEXT_PUBLIC_API_URL}/users/${username}/pfp`;
        const result = await request(endPoint, 'GET', null);
        if (cancelled) {
          return;
        }
        if (result) {
          setPfp(result);
        } else {
          setPfp(`https://robohash.org/${username}.png?set=set1&size=150x150`);
        }
      } catch {
        console.log('failed to get profile picture');
      }
    };

    fetchData();

    return () => {
      cancelled = true;
    };
  }, [username]);

  useEffect(() => {
    let cancelled = false;

    const fetchNotification = async () => {
      const endPoint = `${process.env.NEXT_PUBLIC_API_URL}/account/notifications`;
      const result = await request(endPoint, 'GET', null);
      if (cancelled || !result || !result.length) {
        return;
      }

      setNotificationData(
        result.map((item) => ({
          id: item.id || `${item.message}-${item.createdAt}`,
          message: item.message,
          receivedTime: `${formatNotificationAgo(item.createdAt)} ago`,
          detailPage: '/events',
          image:
            'https://cutshort-data.s3.amazonaws.com/cloudfront/public/companies/5809d1d8af3059ed5b346ed1/logo-1615367026425-logo-v6.png',
        }))
      );
    };

    setUsername(localStorage.getItem('username') || null);
    fetchNotification();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!timeTrackerInitialized.current && !guestAllowed) {
      timeTracker.startTracking();
      timeTrackerInitialized.current = true;

      return () => {
        timeTracker.stopTracking();
      };
    }
    return undefined;
  }, [guestAllowed]);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        timeTracker.syncWithServer();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      timeTracker.syncWithServer();
    };
  }, []);

  return { notificationData, username, pfp };
}
