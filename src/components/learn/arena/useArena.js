import { useEffect, useRef, useState, useCallback } from 'react';
import { fetchJson } from '@/utils/request';

const endpoint = process.env.NEXT_PUBLIC_API_URL + '/learning/arena';

export default function useArena(enabled) {
  const [snapshot, setSnapshot] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [denied, setDenied] = useState(false);
  const [now, setNow] = useState(0);
  const [queued, setQueued] = useState(null);
  const nextRefresh = useRef(null);
  const current = useRef();
  const offset = useRef(0);
  const request = useCallback(async function send(action = '', body) {
    const movement = action === 'move';
    if (current.current && !action) return;
    if (current.current?.action) return;
    clearTimeout(nextRefresh.current);
    current.current?.controller.abort();
    const operation = { action, controller: new AbortController() };
    current.current = operation;
    const timeout = setTimeout(() => operation.controller.abort(), 6000);
    if (movement) setQueued(body.cell);
    else if (action) setBusy(true);
    let delay;
    try {
      const { data, ok, status } = await fetchJson(
        endpoint + (action ? '/' + action : ''),
        {
          includeAuth: true,
          cache: 'no-store',
          signal: operation.controller.signal,
          ...(action && {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
          }),
        },
      );
      if (current.current !== operation) return;
      if (status === 401 || status === 403) {
        setDenied(true);
        setSnapshot(null);
        return;
      }
      if (!data?.board) throw Error('No game state');
      const { match } = data;
      offset.current = data.now - Date.now();
      setNow(data.now);
      setSnapshot(data);
      setError(ok ? '' : data.error);
      if (match?.phase === 'waiting') delay = 1100;
      if (match?.phase === 'playing')
        delay = Math.max(70, Math.min(1300, match.nextAt - data.now + 40));
      return ok;
    } catch {
      if (current.current !== operation) return;
      setError('Connection interrupted. Checking the board again…');
      delay = 1800;
    } finally {
      clearTimeout(timeout);
      if (current.current === operation) {
        current.current = null;
        setBusy(false);
        setQueued(null);
        if (delay) nextRefresh.current = setTimeout(() => send(), delay);
      }
    }
  }, []);
  useEffect(() => {
    if (!enabled) {
      setSnapshot(null);
      setBusy(false);
      setError('');
      setQueued(null);
      return;
    }
    setDenied(false);
    request();
    const refresh = () => {
      if (!document.hidden) request();
    };
    document.addEventListener('visibilitychange', refresh);
    return () => {
      document.removeEventListener('visibilitychange', refresh);
      clearTimeout(nextRefresh.current);
      current.current?.controller.abort();
      current.current = null;
    };
  }, [request, enabled]);
  const match = snapshot?.match;
  useEffect(() => {
    if (match?.phase !== 'playing' && match?.phase !== 'waiting') return;
    const timer = setInterval(() => setNow(Date.now() + offset.current), 100);
    return () => clearInterval(timer);
  }, [match?.phase]);
  const move = useCallback(
    (cell) => {
      if (
        match?.phase !== 'playing' ||
        (cell !== match[match.side] && !match.options.includes(cell))
      )
        return;
      request('move', { id: match.id, turn: match.turn, cell });
    },
    [match, request],
  );
  useEffect(() => {
    if (match?.phase !== 'playing') return;
    function keydown(event) {
      if (event.altKey || event.ctrlKey || event.metaKey || event.repeat)
        return;
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(event.target.tagName))
        return;
      const delta = {
        ArrowUp: -7,
        ArrowDown: 7,
        ArrowLeft: -1,
        ArrowRight: 1,
        w: -7,
        a: -1,
        s: 7,
        d: 1,
      };
      if (!Object.hasOwn(delta, event.key)) return;
      event.preventDefault();
      move(match[match.side] + delta[event.key]);
    }
    window.addEventListener('keydown', keydown);
    return () => window.removeEventListener('keydown', keydown);
  }, [match, move]);
  return {
    match,
    board: snapshot?.board,
    loaded: !!snapshot,
    denied,
    busy,
    error,
    now,
    choice: queued ?? match?.choice,
    move,
    request,
  };
}
