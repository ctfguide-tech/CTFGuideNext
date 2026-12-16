import { useCallback, useEffect, useRef, useState } from 'react';
import { jwtDecode } from 'jwt-decode';
import { toast } from 'react-toastify';
import api from '@/utils/terminal-api';
import { getCookie, hydrateAuthSession } from '@/utils/request';

async function getUserIdFromSession() {
  const token = (await hydrateAuthSession()) || getCookie('idToken');
  if (!token) return null;
  try {
    const decoded = jwtDecode(token);
    return decoded?.id || null;
  } catch {
    return null;
  }
}

export function useTeacherTerminal(challenge) {
  const [terminalPopup, setTerminalPopup] = useState(false);
  const [useDiffTerminal, setUseDiffTerminal] = useState(false);
  const [terminalUrl, setTerminalUrl] = useState('');
  const [password, setPassword] = useState('...');
  const [userName, setUserName] = useState('...');
  const [minutesRemaining, setMinutesRemaining] = useState(-1);
  const [foundTerminal, setFoundTerminal] = useState(false);
  const [fetchingTerminal, setFetchingTerminal] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');

  const serviceNameRef = useRef('');
  const foundTerminalRef = useRef(false);
  const pollTimerRef = useRef(null);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (pollTimerRef.current) {
        clearTimeout(pollTimerRef.current);
      }
    };
  }, []);

  const applyTerminalMetadata = useCallback((data) => {
    setPassword(data.password);
    serviceNameRef.current = data.serviceName;
    setUserName(data.userName);
    setMinutesRemaining(data.minutesRemaining);
    if (data.url) {
      setTerminalUrl(data.url);
    }
  }, []);

  const waitForPollInterval = () =>
    new Promise((resolve) => {
      pollTimerRef.current = setTimeout(resolve, 5000);
    });

  const pollTerminalStatus = useCallback(
    async (terminalId, userId) => {
      setLoadingMessage('Terminal is pending ');
      while (isMountedRef.current && !foundTerminalRef.current) {
        const [data, isActive] = await api.getStatus(terminalId, userId);
        if (!isMountedRef.current) return;

        if (isActive) {
          applyTerminalMetadata(data);
          foundTerminalRef.current = true;
          setFoundTerminal(true);
          return;
        }

        if (data) {
          applyTerminalMetadata(data);
        }

        await waitForPollInterval();
      }
    },
    [applyTerminalMetadata]
  );

  const fetchTerminal = useCallback(async () => {
    if (!challenge) return;
    setLoadingMessage('Fetching terminal ');
    setFetchingTerminal(true);

    try {
      const userId = await getUserIdFromSession();
      if (!userId || !isMountedRef.current) return;

      const data = await api.checkUserTerminal(userId, challenge.id);
      if (!isMountedRef.current) return;

      if (data !== null) {
        applyTerminalMetadata(data);
        await pollTerminalStatus(data.id, userId);
      } else {
        const [created, termId] = await api.buildTerminal(challenge, userId);
        if (!isMountedRef.current) return;
        if (created) {
          await pollTerminalStatus(termId, userId);
        } else {
          toast.error('Unable to create the terminal, please try again');
        }
      }
    } catch {
      if (isMountedRef.current) {
        toast.error('Unable to fetch the terminal, please try again');
      }
    } finally {
      setFetchingTerminal(false);
    }
  }, [applyTerminalMetadata, challenge, pollTerminalStatus]);

  const createTerminal = useCallback(
    async (skipToCheckStatus) => {
      if (!challenge) return;
      setLoadingMessage('Creating terminal ');
      setFetchingTerminal(true);

      try {
        const userId = await getUserIdFromSession();
        if (!userId || !isMountedRef.current) return;

        const [created, termId] = await api.buildTerminal(challenge, userId);
        if (!isMountedRef.current) return;

        if (!created) {
          toast.error('Unable to create the terminal, please try again');
          return;
        }

        if (skipToCheckStatus) {
          await pollTerminalStatus(termId, userId);
        } else {
          const existing = await api.checkUserTerminal(userId, challenge.id);
          if (!isMountedRef.current) return;
          if (existing) {
            applyTerminalMetadata(existing);
            await pollTerminalStatus(existing.id, userId);
          }
        }
      } catch {
        if (isMountedRef.current) {
          toast.error('Unable to create the terminal, please try again');
        }
      } finally {
        setFetchingTerminal(false);
      }
    },
    [applyTerminalMetadata, challenge, pollTerminalStatus]
  );

  const checkIfTerminalExists = useCallback(async () => {
    if (!challenge) return;
    setFetchingTerminal(true);

    try {
      const userId = await getUserIdFromSession();
      if (!userId || !isMountedRef.current) return;

      const data = await api.checkUserTerminal(userId, challenge.id);
      if (!isMountedRef.current) return;

      if (data === null) {
        setLoadingMessage('Creating terminal ');
        const [created, termId] = await api.buildTerminal(challenge, userId);
        if (!isMountedRef.current) return;
        if (created) {
          await pollTerminalStatus(termId, userId);
        } else {
          toast.error('Unable to create the terminal, please try again');
        }
        return;
      }

      if (data.challengeID !== challenge.id) {
        setUseDiffTerminal(true);
        setTerminalPopup(true);
        return;
      }

      applyTerminalMetadata(data);
      await pollTerminalStatus(data.id, userId);
    } catch {
      if (isMountedRef.current) {
        toast.error('Unable to check terminal status, please try again');
      }
    } finally {
      setFetchingTerminal(false);
    }
  }, [applyTerminalMetadata, challenge, pollTerminalStatus]);

  return {
    terminalPopup,
    setTerminalPopup,
    useDiffTerminal,
    terminalUrl,
    password,
    userName,
    minutesRemaining,
    foundTerminal,
    fetchingTerminal,
    loadingMessage,
    createTerminal,
    fetchTerminal,
    checkIfTerminalExists,
  };
}
