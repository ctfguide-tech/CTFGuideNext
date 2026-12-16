import { useCallback, useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import request from '@/utils/request';

export function useUserFollowData({ user, followedUser, setFollowedUser }) {
  const [followerNum, setFollowerNum] = useState(0);
  const [followingNum, setFollowingNum] = useState(0);
  const [followers, setFollowers] = useState([]);
  const [followerPage, setFollowerPage] = useState(0);
  const [totalFollowerPages, setTotalFollowerPages] = useState(0);
  const [following, setFollowing] = useState([]);
  const [followingPage, setFollowingPage] = useState(0);
  const [totalFollowingPages, setTotalFollowingPages] = useState(0);

  useEffect(() => {
    const username = user?.username;
    if (!username) {
      return;
    }

    let cancelled = false;

    const fetchFollowers = async () => {
      try {
        const endPoint = `${process.env.NEXT_PUBLIC_API_URL}/followers/${username}/followers?page=${followerPage}`;
        const result = await request(endPoint, 'GET');
        if (cancelled) return;
        if (result && result.followers) {
          setTotalFollowerPages(result.lastPage + 1);
          setFollowers(result.followers);
          setFollowerNum(result.totalEntries);
        }
      } catch (err) {
        console.error(err);
      }
    };

    fetchFollowers();

    return () => {
      cancelled = true;
    };
  }, [user, followerPage, followedUser]);

  useEffect(() => {
    const username = user?.username;
    if (!username) {
      return;
    }

    let cancelled = false;

    const fetchFollowing = async () => {
      try {
        const endPoint = `${process.env.NEXT_PUBLIC_API_URL}/followers/${username}/following?page=${followingPage}`;
        const result = await request(endPoint, 'GET');
        if (cancelled) return;
        if (result && result.following) {
          setTotalFollowingPages(result.lastPage + 1);
          setFollowing(result.following);
          setFollowingNum(result.totalEntries);
        }
      } catch (err) {
        console.error(err);
      }
    };

    fetchFollowing();

    return () => {
      cancelled = true;
    };
  }, [user, followingPage]);

  const handleFollowUser = useCallback(async () => {
    if (!user?.username) return;
    try {
      const endPoint = `${process.env.NEXT_PUBLIC_API_URL}/followers/${user.username}/follow`;
      await request(endPoint, 'POST');
      toast.success('You are now following this user.');
      setFollowedUser(true);
    } catch (err) {
      console.error(err);
    }
  }, [user, setFollowedUser]);

  const handleUnfollowUser = useCallback(async () => {
    if (!user?.username) return;
    try {
      const endPoint = `${process.env.NEXT_PUBLIC_API_URL}/followers/${user.username}/unfollow`;
      await request(endPoint, 'DELETE');
      toast.success('You are no longer following this user.');
      setFollowedUser(false);
    } catch (err) {
      console.error(err);
    }
  }, [user, setFollowedUser]);

  return {
    followerNum,
    followingNum,
    followers,
    followerPage,
    setFollowerPage,
    totalFollowerPages,
    following,
    followingPage,
    setFollowingPage,
    totalFollowingPages,
    handleFollowUser,
    handleUnfollowUser,
  };
}
