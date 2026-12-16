import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchJson } from '@/utils/request';
import { statusLabels } from '@/components/moderation/reportFormat';

const api = process.env.NEXT_PUBLIC_API_URL;
const options = { includeAuth: true, cache: 'no-store' };

async function get(path, signal) {
  const { ok, data, status } = await fetchJson(api + path, { ...options, signal });
  if (!ok) throw Object.assign(new Error('Could not load moderation data.'), { status });
  return data;
}

async function post(path, body) {
  try {
    const { ok, data } = await fetchJson(api + '/admin/' + path, {
      ...options,
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body || {}),
    });
    return ok && data?.success ? { success: data.success } : { error: data?.error || data?.message || 'Action failed. Try again.' };
  } catch {
    return { error: 'Could not confirm the action. Refresh before trying again.' };
  }
}

export function useOverview(range, enabled) {
  const [overview, setOverview] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(false);
  const [revision, setRevision] = useState(0);
  const refresh = () => setRevision((count) => count + 1);

  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    const { signal } = controller;
    let timer;
    async function load() {
      setRefreshing(true);
      try {
        const data = await get('/admin/overview?range=' + range, signal);
        if (data?.range !== range || !data.metrics || !Array.isArray(data.series)) throw new Error();
        if (signal.aborted) return;
        setOverview(data);
        setError(false);
      } catch (failure) {
        if (signal.aborted) return;
        if ([401, 403].includes(failure.status)) setOverview(null);
        setError(true);
      } finally {
        if (!signal.aborted) {
          setRefreshing(false);
          schedule();
        }
      }
    }
    function schedule() {
      timer = setTimeout(() => {
        if (document.hidden) schedule();
        else load();
      }, 60000);
    }
    setError(false);
    load();
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [enabled, range, revision]);

  return { overview: overview?.range === range ? overview : null, error, refreshing, refresh };
}

export function useModerationData() {
  const [selectedChallenges, setSelectedChallenges] = useState([]);
  const [pendingChallenges, setPendingChallenges] = useState([]);
  const [reports, setReports] = useState([]);
  const [queueState, setQueueState] = useState('loading');
  const [notice, setNotice] = useState(null);
  const [targetUsername, setTargetUsername] = useState('');
  const [userReason, setUserReason] = useState('');
  const [challengeId, setChallengeId] = useState('');
  const [challengeReason, setChallengeReason] = useState('');
  const controller = useRef(null);

  const refreshQueues = useCallback(async () => {
    controller.current?.abort();
    controller.current = new AbortController();
    const { signal } = controller.current;
    setQueueState('loading');
    try {
      const [reports, pending] = await Promise.all([get('/reports', signal), get('/pending', signal)]);
      if (signal.aborted) return;
      if (!Array.isArray(reports) || !Array.isArray(pending)) throw new Error();
      setReports(reports);
      setPendingChallenges(pending);
      const ids = new Set(pending.map((item) => item.id));
      setSelectedChallenges((prev) => prev.filter((id) => ids.has(id)));
      setQueueState('ready');
    } catch {
      if (!signal.aborted) setQueueState('error');
    }
  }, []);

  useEffect(() => {
    refreshQueues();
    return () => controller.current?.abort();
  }, [refreshQueues]);

  function updateReportStatus(id, status) {
    setReports(previous => previous.map(row => row.id === id ? { ...row, status } : row));
    setNotice({ success: 'Request #' + id + ' marked ' + statusLabels[status].toLowerCase() + '.' });
  }

  function handleSelectChallenge(id) {
    setSelectedChallenges((prev) => prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]);
  }

  async function runUserAction(action) {
    const username = targetUsername.trim();
    if (!username) return;
    const result = await post(encodeURIComponent(username) + '/' + action, { reason: userReason.trim() });
    setNotice(result);
    if (result.success) {
      setTargetUsername('');
      setUserReason('');
    }
  }

  async function runChallengeAction(action) {
    const id = challengeId.trim();
    if (!id) return;
    const result = await post(encodeURIComponent(id) + '/' + action, { reason: challengeReason.trim() });
    setNotice(result);
    if (result.success) {
      setChallengeId('');
      setChallengeReason('');
      await refreshQueues();
    }
  }

  async function deleteBulk(reason) {
    const count = selectedChallenges.length;
    if (!count || !window.confirm(`Permanently delete ${count} selected challenge${count === 1 ? '' : 's'} and all associated scores, comments and write-ups?`)) return;
    // The API only supports individual deletes. Keep failures selected for review.
    const failed = [];
    for (const id of selectedChallenges) {
      const result = await post(encodeURIComponent(id) + '/deleteChallenge', {
        reason: reason || 'Removed during moderation review',
      });
      if (!result.success) failed.push(id);
    }
    setSelectedChallenges(failed);
    setNotice(failed.length
      ? { error: `Deleted ${count - failed.length} of ${count}. Review the remaining selections.` }
      : { success: `Deleted ${count} challenge${count === 1 ? '' : 's'}.` });
    await refreshQueues();
  }

  return {
    queueState, refreshQueues, updateReportStatus, notice, dismiss: () => setNotice(null),
    queues: {
      selectedChallenges, selectedChallengeSet: new Set(selectedChallenges),
      pendingChallenges, reports, onDeleteBulk: deleteBulk, onSelectChallenge: handleSelectChallenge,
    },
    actions: {
      targetUsername, setTargetUsername, userReason, setUserReason, challengeId, setChallengeId,
      challengeReason, setChallengeReason, onUserAction: runUserAction, onChallengeAction: runChallengeAction,
      onResyncLeaderboard: async () => setNotice(await post('syncLeaderboard')),
    },
  };
}
