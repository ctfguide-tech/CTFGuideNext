import { useCallback, useEffect, useMemo, useState } from 'react';
import request from '@/utils/request';

const USER_ACTION_CONFIG = {
  disableAccount: { success: 'Account disabled successfully!', failure: 'Failed to disable account.', error: 'An error occurred while disabling the account.' },
  enableAccount: { success: 'Account enabled successfully!', failure: 'Failed to enable account.', error: 'An error occurred while enabling the account.' },
  warnUser: { success: 'User warned successfully!', failure: 'Failed to warn user.', error: 'An error occurred while warning the user.' },
  resetPFP: { success: 'Profile picture reset successfully!', failure: 'Failed to reset profile picture.', error: 'An error occurred while resetting the profile picture.' },
  resetBanner: { success: 'Banner reset successfully!', failure: 'Failed to reset banner.', error: 'An error occurred while resetting the banner.' },
  resetBio: { success: 'Bio reset successfully!', failure: 'Failed to reset bio.', error: 'An error occurred while resetting the bio.' },
};

const CHALLENGE_ACTION_CONFIG = {
  deleteChallenge: { success: 'Challenge deleted successfully!', failure: 'Failed to delete challenge.', error: 'An error occurred while deleting the challenge.' },
  unapproveChallenge: { success: 'Challenge unapproved successfully!', failure: 'Failed to unapprove challenge.', error: 'An error occurred while unapproving the challenge.' },
};

export function useModerationData() {
  const [selectedChallenges, setSelectedChallenges] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [pendingChallenges, setPendingChallenges] = useState([]);
  const [challengeIsOpen, setChallengeIsOpen] = useState(false);
  const [reports, setReports] = useState([]);
  const [selectedReport, setSelectedReport] = useState(null);
  const [reportIsOpen, setReportIsOpen] = useState(false);
  const [stats, setStats] = useState(null);

  const [targetUsername, setTargetUsername] = useState('');
  const [userReason, setUserReason] = useState('');
  const [challengeId, setChallengeId] = useState('');
  const [challengeReason, setChallengeReason] = useState('');

  const selectedChallengeSet = useMemo(
    () => new Set(selectedChallenges),
    [selectedChallenges]
  );

  const fetchPendingChallenges = useCallback(async (signal) => {
    try {
      const response = await request(
        `${process.env.NEXT_PUBLIC_API_URL}/pending`,
        'GET',
        null,
        signal ? { signal } : undefined
      );
      if (!signal?.aborted) {
        setPendingChallenges(response || []);
      }
    } catch (error) {
      if (!signal?.aborted) {
        console.error(error);
      }
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();
    const apiUrl = process.env.NEXT_PUBLIC_API_URL;
    const reqOpts = { signal: controller.signal };

    const loadInitial = async () => {
      const [reportsRes, pendingRes, statsRes] = await Promise.all([
        request(`${apiUrl}/reports`, 'GET', null, reqOpts),
        request(`${apiUrl}/pending`, 'GET', null, reqOpts),
        request(`${apiUrl}/admin/stats`, 'GET', null, reqOpts),
      ]);
      if (cancelled) return;
      if (reportsRes) setReports(reportsRes);
      if (pendingRes) setPendingChallenges(pendingRes);
      if (statsRes) setStats(statsRes);
    };

    loadInitial().catch((error) => {
      if (!cancelled) {
        console.error('Failed to load moderation data', error);
      }
    });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, []);

  const handleSelectChallenge = (id) => {
    setSelectedChallenges((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const runUserAction = async (actionKey) => {
    const config = USER_ACTION_CONFIG[actionKey];
    if (!config) return;
    if (!targetUsername) {
      alert('Please enter a username.');
      return;
    }

    try {
      const response = await request(
        `${process.env.NEXT_PUBLIC_API_URL}/admin/${targetUsername}/${actionKey}`,
        'POST',
        { reason: userReason }
      );
      alert(response?.success ? config.success : config.failure);
      setTargetUsername('');
      setUserReason('');
    } catch (error) {
      console.error(error);
      alert(config.error);
    }
  };

  const runChallengeAction = async (actionKey) => {
    const config = CHALLENGE_ACTION_CONFIG[actionKey];
    if (!config) return;

    try {
      const response = await request(
        `${process.env.NEXT_PUBLIC_API_URL}/admin/${challengeId}/${actionKey}`,
        'POST',
        { reason: challengeReason }
      );
      alert(response?.success ? config.success : config.failure);
      setChallengeId('');
      setChallengeReason('');
    } catch (error) {
      console.error(error);
      alert(config.error);
    }
  };

  const handleApproveChallenge = async () => {
    try {
      await request(
        `${process.env.NEXT_PUBLIC_API_URL}/admin/challenges/${selectedId}/approve`,
        'POST',
        { bonusPoints: 0 }
      );
      await fetchPendingChallenges();
    } catch (error) {
      console.error(error);
    }
  };

  const handleResyncLeaderboard = async () => {
    try {
      const response = await request(
        `${process.env.NEXT_PUBLIC_API_URL}/admin/syncLeaderboard`,
        'POST'
      );
      alert(response?.success ? 'Leaderboard resynced successfully!' : 'Failed to resync leaderboard.');
    } catch (error) {
      console.error(error);
      alert('An error occurred while resyncing the leaderboard.');
    }
  };

  const deleteBulk = async () => {
    if (selectedChallenges.length === 0) {
      alert('No challenges selected.');
      return;
    }
    if (!confirm('Are you sure you want to delete the selected challenges?')) {
      return;
    }
    try {
      const response = await request(
        `${process.env.NEXT_PUBLIC_API_URL}/admin/deleteChallenges`,
        'POST',
        { challengeIds: selectedChallenges }
      );
      if (response?.success) {
        alert('Selected challenges deleted successfully!');
        setSelectedChallenges([]);
        await fetchPendingChallenges();
      } else {
        alert('Failed to delete selected challenges.');
      }
    } catch (error) {
      console.error(error);
      alert('An error occurred while deleting the selected challenges.');
    }
  };

  return {
    selectedChallenges,
    selectedChallengeSet,
    selectedId,
    setSelectedId,
    pendingChallenges,
    challengeIsOpen,
    setChallengeIsOpen,
    reports,
    selectedReport,
    setSelectedReport,
    reportIsOpen,
    setReportIsOpen,
    stats,
    targetUsername,
    setTargetUsername,
    userReason,
    setUserReason,
    challengeId,
    setChallengeId,
    challengeReason,
    setChallengeReason,
    handleSelectChallenge,
    runUserAction,
    runChallengeAction,
    handleApproveChallenge,
    handleResyncLeaderboard,
    deleteBulk,
  };
}
