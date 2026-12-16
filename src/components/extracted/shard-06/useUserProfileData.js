import { useCallback, useEffect, useRef, useState } from 'react';
import request from '@/utils/request';
import {
  MOCK_ACTIVITY_DATA,
  INITIAL_COMPLETION_DATA,
  buildYearActivityData,
  mapCategoryChallenges,
  mapCompletionBreakdown,
} from '@/components/extracted/shard-06/profileMappers';
import { useUserFollowData } from '@/components/extracted/shard-06/useUserFollowData';

export function useUserProfileData(targetUsername) {
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('LIKED CHALLENGES');
  const [activityData, setActivityData] = useState(MOCK_ACTIVITY_DATA);
  const [totalCompletedChallenges, setTotalCompletedChallenges] = useState(0);
  const [currentUsersBio, setCurrentUsersBio] = useState(null);
  const [completionData, setCompletionData] = useState(INITIAL_COMPLETION_DATA);
  const [ownUser, setOwnUser] = useState(false);
  const [followedUser, setFollowedUser] = useState(false);
  const [categoryChallenges, setCategoryChallenges] = useState([]);
  const [rank, setRank] = useState(null);
  const [selectedYear, setSelectedYear] = useState(() => new Date().getFullYear());
  const fullActivityDataRef = useRef([]);

  const followState = useUserFollowData({
    user,
    followedUser,
    setFollowedUser,
  });

  useEffect(() => {
    if (!targetUsername) {
      return;
    }

    let cancelled = false;

    const loadProfileAndRank = async () => {
      try {
        const data = await request(
          `${process.env.NEXT_PUBLIC_API_URL}/users/${targetUsername}`,
          'GET',
          null
        );
        if (cancelled) return;
        setUser(data);

        const storedUser = localStorage.getItem('username');
        if (storedUser && storedUser === targetUsername) {
          setOwnUser(true);
        } else {
          setOwnUser(false);
          const followRes = await request(
            `${process.env.NEXT_PUBLIC_API_URL}/followers/${targetUsername}/isFollowing`,
            'GET'
          );
          if (cancelled) return;
          if (followRes) {
            setFollowedUser(Boolean(followRes.isFollowing));
          }
        }
        if (cancelled) return;
        setActiveTab('SOLVED CHALLENGES');
      } catch (err) {
        console.log(err);
      }
    };

    const loadRank = async () => {
      try {
        const data = await request(
          `${process.env.NEXT_PUBLIC_API_URL}/users/${targetUsername}/rank`,
          'GET',
          null
        );
        if (cancelled) return;
        if (!data) return;
        setRank(data.rank == 'User not found in the ranking' ? '???' : data.rank);
      } catch (err) {
        console.log(err);
      }
    };

    loadProfileAndRank();
    loadRank();

    return () => {
      cancelled = true;
    };
  }, [targetUsername]);

  useEffect(() => {
    if (!targetUsername) {
      return;
    }

    let cancelled = false;

    const loadChallengesAndBio = async () => {
      try {
        const [challengesResp, categoriesResp, accountResp] = await Promise.all([
          request(
            `${process.env.NEXT_PUBLIC_API_URL}/users/${targetUsername}/completedChallenges`,
            'GET',
            null
          ),
          request(
            `${process.env.NEXT_PUBLIC_API_URL}/users/${targetUsername}/completedCategory`,
            'GET',
            null
          ),
          request(`${process.env.NEXT_PUBLIC_API_URL}/account`, 'GET', null),
        ]);

        if (cancelled) return;

        if (challengesResp) {
          const breakdown = mapCompletionBreakdown(challengesResp);
          setCompletionData(breakdown);
          setTotalCompletedChallenges(
            breakdown.reduce((sum, item) => sum + item.amount, 0)
          );
        }

        if (categoriesResp) {
          setCategoryChallenges(mapCategoryChallenges(categoriesResp));
        } else {
          setCategoryChallenges([]);
        }

        if (accountResp) {
          setCurrentUsersBio(accountResp.bio || 'Hmmm, this user has no bio yet.');
        }
      } catch (err) {
        console.error('Failed to load profile challenge data', err);
      }
    };

    loadChallengesAndBio();

    return () => {
      cancelled = true;
    };
  }, [targetUsername]);

  useEffect(() => {
    if (!targetUsername) {
      return;
    }

    let cancelled = false;

    const loadActivity = async () => {
      try {
        const response = await request(
          `${process.env.NEXT_PUBLIC_API_URL}/activity/${targetUsername}`,
          'GET',
          null
        );
        if (cancelled) return;
        const records = response?.body || [];
        fullActivityDataRef.current = records;
        setActivityData(buildYearActivityData(records, selectedYear));
      } catch (error) {
        console.error('Error loading activity data:', error);
        if (!cancelled) {
          setActivityData(buildYearActivityData([], selectedYear));
        }
      }
    };

    loadActivity();

    return () => {
      cancelled = true;
    };
  }, [targetUsername, selectedYear]);

  const handleYearChange = useCallback((year) => {
    setSelectedYear(year);
    setActivityData(buildYearActivityData(fullActivityDataRef.current, year));
  }, []);

  const saveBio = useCallback(async () => {
    try {
      await request(`${process.env.NEXT_PUBLIC_API_URL}/account`, 'PUT', {
        bio: currentUsersBio || '',
      });
    } catch (err) {
      console.error('Failed to save general information', err);
    }
  }, [currentUsersBio]);

  return {
    user,
    activeTab,
    setActiveTab,
    activityData,
    totalCompletedChallenges,
    currentUsersBio,
    setCurrentUsersBio,
    completionData,
    ownUser,
    followedUser,
    categoryChallenges,
    rank,
    selectedYear,
    handleYearChange,
    saveBio,
    ...followState,
  };
}
