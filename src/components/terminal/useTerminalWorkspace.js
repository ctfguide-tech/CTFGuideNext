import { useCallback, useEffect, useRef, useState } from 'react';
import { hydrateAuthSession } from '@/utils/request';
import api, { findSession } from '@/utils/terminal-api';

const EMPTY_LIST = { sessions: [], multiSession: false, limit: 1 };

export function useTerminalWorkspace({ challengeId, autoLaunch, resumeAny }) {
  const [catalog, setCatalog] = useState(EMPTY_LIST);
  const [session, setSession] = useState(null);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState('');
  const [confirmation, setConfirmation] = useState(null);
  const [now, setNow] = useState(Date.now);
  const task = useRef(null);
  const lastRead = useRef(null);

  const refresh = useCallback(async (token) => {
    const read = Symbol();
    lastRead.current = read;
    const result = await api.listSessions(token);
    if (read !== lastRead.current) return;
    setCatalog(result);
    setSession((current) => {
      if (!current || result.sessions.some((s) => s.sessionId === current.sessionId)) {
        return current;
      }
      return null;
    });
    return result;
  }, []);

  // Keep a single action in flight. Polling must never replace an active socket
  // ticket or switch sessions while the user is entering commands.
  const run = useCallback(async (action, newSession = false) => {
    if (task.current) return;
    const operation = Symbol();
    task.current = operation;
    lastRead.current = null;
    setBusy(true);
    setError('');
    try {
      const token = await hydrateAuthSession();
      if (task.current !== operation) return;
      if (!token) throw new Error('Sign in to use the terminal.');
      const result = await action(token);
      if (task.current !== operation) return;
      if (result?.wsUrl) {
        setNow(Date.now());
        setSession(result);
      }
      return result;
    } catch (err) {
      if (task.current !== operation) return;
      if (err.conflict) {
        setCatalog(err.conflict);
        setConfirmation({ kind: 'replace', choices: err.conflict.sessions, newSession });
      } else {
        setError(err.message || 'Could not connect to the terminal. Try again.');
      }
    } finally {
      if (task.current === operation) {
        task.current = null;
        setBusy(false);
      }
    }
  }, []);

  const sync = useCallback(() => {
    if (task.current || document.hidden) return;
    setNow(Date.now());
    hydrateAuthSession().then((token) => {
      if (token && !task.current) refresh(token).catch(() => {});
    });
  }, [refresh]);

  useEffect(() => {
    if (!challengeId) return;
    let cancelled = false;
    run(async (token) => {
      const result = await refresh(token);
      if (!result || cancelled) return;
      const current = findSession(result.sessions, challengeId) ||
        (resumeAny && result.sessions.find((item) => !item.desktop));
      if (current) return api.getSession(current.sessionId, token);
      if (autoLaunch) {
        const created = await api.createSession(challengeId, token);
        if (!cancelled) await refresh(token).catch(() => {});
        return created;
      }
    });
    const interval = setInterval(sync, 30000);
    window.addEventListener('focus', sync);
    return () => {
      cancelled = true;
      task.current = null;
      lastRead.current = null;
      clearInterval(interval);
      window.removeEventListener('focus', sync);
    };
  }, [challengeId, autoLaunch, resumeAny, run, refresh, sync]);

  const attach = (id) => run(async (token) => {
    try {
      return await api.getSession(id, token);
    } catch (err) {
      if (err.status === 404) await refresh(token).catch(() => {});
      throw err;
    }
  });

  const launch = (newSession = false, replaceId) => run(async (token) => {
    // The server prepares the next workspace before stopping the confirmed ID.
    // Never split replacement into an unconditional DELETE followed by POST.
    try {
      return await api.createSession(challengeId, token, newSession, replaceId);
    } finally {
      await refresh(token).catch(() => {});
    }
  }, newSession);

  const confirm = (id) => {
    const { kind, choices, newSession } = confirmation;
    if (!choices.some((s) => s.sessionId === id)) return;
    setConfirmation(null);
    if (kind === 'replace') return launch(newSession, id);
    return run(async (token) => {
      if (kind === 'restart') {
        try {
          return await api.restartSession(id, token);
        } finally {
          await refresh(token).catch(() => {});
        }
      }
      await api.terminateSession(id, token);
      if (session?.sessionId === id) setSession(null);
      const remaining = await refresh(token);
      if (session?.sessionId === id && remaining?.sessions.length) {
        const next = findSession(remaining.sessions, challengeId) ||
          (resumeAny && remaining.sessions.find((item) => !item.desktop));
        if (next) return api.getSession(next.sessionId, token);
      }
    });
  };

  const expiresAt = Date.parse(session?.expiresAt);
  const minutes = Number.isFinite(expiresAt)
    ? Math.max(0, Math.ceil((expiresAt - now) / 60000))
    : session?.minutesRemaining;

  return {
    catalog, session, busy, error, confirmation, minutes,
    attach, launch, confirm,
    dismiss: () => setConfirmation(null),
    askToStop: (item) => setConfirmation({ kind: 'stop', choices: [item] }),
    askToRestart: () => setConfirmation({ kind: 'restart', choices: [session] }),
  };
}
