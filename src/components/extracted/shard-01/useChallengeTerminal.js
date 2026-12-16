import { useCallback, useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { getCookie, hydrateAuthSession } from '@/utils/request';
import api from '@/utils/terminal-api';

async function resolveAuthToken() {
  return (await hydrateAuthSession()) || getCookie();
}

export function useChallengeTerminal(challenge) {
  const [terminalSession, setTerminalSession] = useState(null);
  const [minutesRemaining, setMinutesRemaining] = useState(60);
  const [fetchingTerminal, setFetchingTerminal] = useState(false);
  const [isTerminalBooted, setIsTerminalBooted] = useState(false);
  const [fileIDName, setFileIDName] = useState('');
  const [fileIDLink, setFileIDLink] = useState('');

  const applySessionState = useCallback((data) => {
    setTerminalSession(data);
    if (data.fileIDs) {
      setFileIDName(data.fileIDs.split('#')[0]);
      setFileIDLink(data.fileIDs.split('#')[1] || 'https://ctfguide.com');
    } else {
      setFileIDName('This challenge does not have any associated files.');
      setFileIDLink('https://ctfguide.com');
    }
    setMinutesRemaining(typeof data.minutesRemaining === 'number' ? data.minutesRemaining : 60);
    setIsTerminalBooted(true);
  }, []);

  const challengeId = challenge?.id;

  useEffect(() => {
    if (!challengeId) return undefined;

    let cancelled = false;

    async function checkExistingSession() {
      const token = await resolveAuthToken();
      if (!token || cancelled) return;

      const data = await api.getActiveSession(challengeId, token);
      if (!cancelled && data && data.challengeID === challengeId) {
        applySessionState(data);
      }
    }

    checkExistingSession();

    return () => {
      cancelled = true;
    };
  }, [challengeId, applySessionState]);

  useEffect(() => {
    const interval = setInterval(() => {
      setMinutesRemaining((prev) => (prev > 0 ? prev - 1 : 0));
    }, 60000);

    return () => {
      clearInterval(interval);
    };
  }, []);

  const handleBootTerminal = useCallback(async () => {
    if (!challengeId) return;
    setFetchingTerminal(true);
    try {
      const token = await resolveAuthToken();
      const data = await api.createSession(challengeId, token);
      if (data && (data.wsUrl || data.url)) {
        applySessionState(data);
      } else {
        toast.error('Unable to create the terminal, please try again');
      }
    } catch {
      toast.error('Unable to create the terminal, please try again');
    } finally {
      setFetchingTerminal(false);
    }
  }, [challengeId, applySessionState]);

  const handleReconnectTerminal = useCallback(async () => {
    if (!terminalSession?.sessionId) return null;
    const token = await resolveAuthToken();
    const refreshed = await api.getSession(terminalSession.sessionId, token);
    if (refreshed?.wsUrl) {
      applySessionState(refreshed);
      return refreshed;
    }
    return null;
  }, [terminalSession?.sessionId, applySessionState]);

  const handleRestartTerminal = useCallback(async () => {
    if (!terminalSession?.sessionId) return;
    setFetchingTerminal(true);
    try {
      const token = await resolveAuthToken();
      const restarted = await api.restartSession(terminalSession.sessionId, token);
      if (restarted?.wsUrl) {
        applySessionState(restarted);
        toast.success('Workspace reset');
      } else {
        toast.error('Failed to reset workspace');
      }
    } catch {
      toast.error('Failed to reset workspace');
    } finally {
      setFetchingTerminal(false);
    }
  }, [terminalSession?.sessionId, applySessionState]);

  const handleTerminateTerminal = useCallback(async () => {
    if (!terminalSession?.sessionId) return;
    const token = await resolveAuthToken();
    await api.terminateSession(terminalSession.sessionId, token);
    setTerminalSession(null);
    setIsTerminalBooted(false);
    toast.info('Terminal stopped');
  }, [terminalSession?.sessionId]);

  return {
    terminalSession,
    minutesRemaining,
    fetchingTerminal,
    isTerminalBooted,
    fileIDName,
    fileIDLink,
    handleBootTerminal,
    handleReconnectTerminal,
    handleRestartTerminal,
    handleTerminateTerminal,
  };
}
