import { useEffect, useRef, useState } from 'react';
import { toast } from 'react-toastify';
import { jwtDecode } from 'jwt-decode';
import io from 'socket.io-client';
import { getCookie, hydrateAuthSession } from '@/utils/request';
import api from '@/utils/terminal-api';

async function getUserTerminalToken() {
  const cookie = getCookie() || (await hydrateAuthSession());
  if (!cookie) return '';
  try {
    const decoded = jwtDecode(cookie);
    return decoded?.id || '';
  } catch {
    return '';
  }
}

export function useStudentTerminal(challenge) {
  const [useDiffTerminal, setUseDiffTerminal] = useState(false);
  const [fetchingTerminal, setFetchingTerminal] = useState(false);
  const [terminalUrl, setTerminalUrl] = useState('');
  const [password, setPassword] = useState('...');
  const [userName, setUserName] = useState('...');
  const [minutesRemaining, setMinutesRemaining] = useState(-1);
  const [foundTerminal, setFoundTerminal] = useState(false);
  const [terminalPopup, setTerminalPopup] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');

  const serviceNameRef = useRef('');
  const socketRef = useRef(null);
  const statusTimerRef = useRef(null);
  const statusResolveRef = useRef(null);
  const cancelledRef = useRef(false);
  const foundTerminalRef = useRef(false);

  useEffect(() => {
    cancelledRef.current = false;
    const socket = io('https://kana-server.ctfguide.com');
    socketRef.current = socket;

    const handleConnect = () => {
      console.log('Connected to server');
    };
    const handleDisconnect = () => {
      console.log('Disconnected from server');
    };

    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);

    return () => {
      cancelledRef.current = true;
      if (statusTimerRef.current) {
        clearTimeout(statusTimerRef.current);
        statusTimerRef.current = null;
      }
      if (statusResolveRef.current) {
        statusResolveRef.current();
        statusResolveRef.current = null;
      }
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
      socket.disconnect();
      socketRef.current = null;
    };
  }, []);

  const applyTerminalData = (data) => {
    setPassword(data.password);
    serviceNameRef.current = data.serviceName;
    setTerminalUrl(data.url);
    setUserName(data.userName);
    setMinutesRemaining(data.minutesRemaining);
  };

  const waitForPollInterval = () =>
    new Promise((resolve) => {
      statusResolveRef.current = resolve;
      statusTimerRef.current = setTimeout(() => {
        statusTimerRef.current = null;
        statusResolveRef.current = null;
        resolve();
      }, 5000);
    });

  const pollTerminalStatus = async (id, token) => {
    setLoadingMessage('Terminal is pending ');
    while (!cancelledRef.current && !foundTerminalRef.current) {
      const [data, isActive] = await api.getStatus(id, token);
      if (cancelledRef.current) return;
      if (data) {
        applyTerminalData(data);
      }
      if (isActive) {
        foundTerminalRef.current = true;
        setFoundTerminal(true);
        return;
      }
      await waitForPollInterval();
    }
  };

  const runWithTerminalLoading = async (task) => {
    setFetchingTerminal(true);
    try {
      await task();
    } catch (err) {
      console.log(err);
    } finally {
      setFetchingTerminal(false);
    }
  };

  const executeFetchTerminal = async () => {
    if (!challenge) return;
    setLoadingMessage('Fetching terminal ');
    const token = await getUserTerminalToken();
    if (!token || cancelledRef.current) return;

    const existing = await api.checkUserTerminal(token, challenge.id);
    if (cancelledRef.current) return;

    if (existing !== null) {
      applyTerminalData(existing);
      await pollTerminalStatus(existing.id, token);
      return;
    }

    await executeCreateTerminal(false);
  };

  const executeCreateTerminal = async (skipToCheckStatus) => {
    if (!challenge) return;
    setLoadingMessage('Creating terminal ');
    const token = await getUserTerminalToken();
    if (!token || cancelledRef.current) return;

    const [created, termId] = await api.buildTerminal(challenge, token);
    if (cancelledRef.current) return;

    if (!created) {
      toast.error('Unable to create the terminal, please try again');
      return;
    }

    if (skipToCheckStatus) {
      await pollTerminalStatus(termId, token);
    } else {
      await executeFetchTerminal();
    }
  };

  const fetchTerminal = () => runWithTerminalLoading(executeFetchTerminal);

  const createTerminal = (skipToCheckStatus) =>
    runWithTerminalLoading(() => executeCreateTerminal(skipToCheckStatus));

  const checkIfTerminalExists = () =>
    runWithTerminalLoading(async () => {
      const token = await getUserTerminalToken();
      if (!challenge || !token || cancelledRef.current) return;

      const data = await api.checkUserTerminal(token, challenge.id);
      if (cancelledRef.current) return;

      if (data !== null) {
        if (data.challengeID !== challenge.id) {
          setUseDiffTerminal(true);
          setTerminalPopup(true);
          return;
        }
        applyTerminalData(data);
        await pollTerminalStatus(data.id, token);
        return;
      }

      await executeCreateTerminal(false);
    });

  const emitDataAsk = () => {
    socketRef.current?.emit('data_ask', { whoami: password });
  };

  return {
    useDiffTerminal,
    fetchingTerminal,
    terminalUrl,
    password,
    userName,
    minutesRemaining,
    foundTerminal,
    terminalPopup,
    setTerminalPopup,
    loadingMessage,
    fetchTerminal,
    createTerminal,
    checkIfTerminalExists,
    emitDataAsk,
  };
}
