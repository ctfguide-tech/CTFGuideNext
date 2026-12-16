import { useContext, useEffect, useState } from 'react';
import { Context } from '@/context';
import { studioApi } from '@/components/create/studioApi';

function useResource(path, key) {
  const [state, set] = useState({ loading: true });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!path) return;
    const controller = new AbortController();
    set({ loading: true });
    studioApi(path, { signal: controller.signal })
      .then((response) => {
        const data = key ? response?.[key] : response;
        if (data == null || (key && !Array.isArray(data)))
          throw new Error('Invalid response');
        if (!controller.signal.aborted) set({ data });
      })
      .catch(() => {
        if (!controller.signal.aborted) set({ error: true });
      });
    return () => controller.abort();
  }, [path, key, attempt]);
  return { ...state, retry: () => setAttempt((n) => n + 1) };
}

export function useCreatorStudio() {
  const { username, loadingAccount } = useContext(Context);
  const user = username ? '/users/' + encodeURIComponent(username) : null;
  const account = useResource('/account');
  const stats = useResource('/stats/creator');
  const challenges = useResource('/account/challenges?state=all');
  const modules = useResource('/lessons', 'lessons');
  const writeups = useResource(user && user + '/writeups');
  const solved = useResource(user && user + '/solvedChallenges');
  const [mode, setMode] = useState(null);
  const [updating, setUpdating] = useState(false);
  const [modeError, setModeError] = useState('');
  const enabled = mode ?? account.data?.creatorMode ?? false;
  const toggle = async () => {
    if (updating || !account.data) return;
    setUpdating(true);
    setModeError('');
    try {
      const saved = await studioApi('/account/creatorMode', {
        method: 'POST',
        data: { creatorMode: !enabled },
      });
      if (!saved?.success) throw new Error();
      setMode(!enabled);
    } catch {
      setModeError('Could not update creator mode. Try again.');
    } finally {
      setUpdating(false);
    }
  };
  const userMissing = !loadingAccount && !user;
  return {
    stats,
    account,
    enabled,
    toggle,
    updating,
    modeError,
    lists: {
      challenges,
      modules,
      writeups: userMissing ? { error: true } : writeups,
    },
    solved: userMissing ? { error: true } : solved,
  };
}
