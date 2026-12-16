import { useEffect, useRef, useState } from 'react';
import { safeJsonParse } from '@/utils/formatters';

function fitAndSendResize(fitAddonRef, termRef, wsRef) {
  if (!fitAddonRef.current || !termRef.current) return;
  try {
    fitAddonRef.current.fit();
    const socket = wsRef.current;
    if (socket && socket.readyState === WebSocket.OPEN) {
      socket.send(
        JSON.stringify({
          type: 'resize',
          cols: termRef.current.cols,
          rows: termRef.current.rows,
        })
      );
    }
  } catch {
    // ignore resize errors while hidden
  }
}

function attachSocketHandlers(socket, { termRef, fitAddonRef, wsRef, heartbeatRef, setStatus }) {
  socket.onopen = () => {
    setStatus('connected');
    fitAndSendResize(fitAddonRef, termRef, wsRef);
    heartbeatRef.current = setInterval(() => {
      if (socket.readyState === WebSocket.OPEN) {
        socket.send(JSON.stringify({ type: 'ping' }));
      }
    }, 25000);
  };

  socket.onmessage = (event) => {
    if (!termRef.current) return;
    const msg = safeJsonParse(event.data, null);
    if (!msg) {
      termRef.current.write(event.data);
      return;
    }
    if (msg.type === 'output' && typeof msg.data === 'string') {
      termRef.current.write(msg.data);
    } else if (msg.type === 'error' && msg.message) {
      termRef.current.writeln(`\r\n\x1b[31m[error] ${msg.message}\x1b[0m`);
    }
  };

  socket.onerror = () => {
    setStatus('error');
  };

  socket.onclose = () => {
    if (heartbeatRef.current) {
      clearInterval(heartbeatRef.current);
      heartbeatRef.current = null;
    }
    setStatus((prev) => (prev === 'error' ? 'error' : 'disconnected'));
  };
}

export function useTerminalSession({ session, onReconnect, onRestart, onTerminate }) {
  const containerRef = useRef(null);
  const termRef = useRef(null);
  const fitAddonRef = useRef(null);
  const wsRef = useRef(null);
  const heartbeatRef = useRef(null);
  const [status, setStatus] = useState('connecting');
  const [useIframeFallback, setUseIframeFallback] = useState(false);
  const [busyAction, setBusyAction] = useState(false);
  const [termReady, setTermReady] = useState(false);
  const [reconnectTarget, setReconnectTarget] = useState({
    baseWsUrl: '',
    wsUrl: '',
    nonce: 0,
  });

  const sessionId = session?.sessionId;
  const sessionWsUrl = session?.wsUrl || '';
  const activeWsUrl =
    reconnectTarget.baseWsUrl === sessionWsUrl && reconnectTarget.wsUrl
      ? reconnectTarget.wsUrl
      : sessionWsUrl;
  const socketNonce = reconnectTarget.baseWsUrl === sessionWsUrl ? reconnectTarget.nonce : 0;

  useEffect(() => {
    const containerEl = containerRef.current;
    if (useIframeFallback || !containerEl) return;

    const handleResize = () => fitAndSendResize(fitAddonRef, termRef, wsRef);
    window.addEventListener('resize', handleResize);
    if (typeof ResizeObserver === 'undefined') {
      return () => {
        window.removeEventListener('resize', handleResize);
      };
    }

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(containerEl);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener('resize', handleResize);
    };
  }, [sessionId, useIframeFallback]);

  useEffect(() => {
    const containerEl = containerRef.current;
    if (useIframeFallback || !containerEl || !sessionWsUrl) return;

    let cancelled = false;

    (async () => {
      const [{ Terminal }, { FitAddon }, { WebLinksAddon }] = await Promise.all([
        import('@xterm/xterm'),
        import('@xterm/addon-fit'),
        import('@xterm/addon-web-links'),
      ]);

      if (cancelled || !containerRef.current) return;

      const term = new Terminal({
        cursorBlink: true,
        fontSize: 14,
        fontFamily: 'Menlo, Monaco, Consolas, "Courier New", monospace',
        scrollback: 5000,
        theme: {
          background: '#0a0a0a',
          foreground: '#f3f4f6',
          cursor: '#60a5fa',
        },
      });
      const fitAddon = new FitAddon();
      term.loadAddon(fitAddon);
      term.loadAddon(new WebLinksAddon());
      term.open(containerRef.current);
      fitAddon.fit();

      termRef.current = term;
      fitAddonRef.current = fitAddon;

      term.onData((data) => {
        if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
          wsRef.current.send(JSON.stringify({ type: 'input', data }));
        }
      });

      setTermReady(true);
    })();

    return () => {
      cancelled = true;
      setTermReady(false);
      if (termRef.current) {
        termRef.current.dispose();
        termRef.current = null;
      }
      fitAddonRef.current = null;
    };
  }, [sessionId, sessionWsUrl, useIframeFallback]);

  useEffect(() => {
    if (useIframeFallback || !termReady || !activeWsUrl || !termRef.current) return;

    setStatus('connecting');
    const socket = new WebSocket(activeWsUrl);
    wsRef.current = socket;

    attachSocketHandlers(socket, {
      termRef,
      fitAddonRef,
      wsRef,
      heartbeatRef,
      setStatus,
    });

    return () => {
      if (heartbeatRef.current) {
        clearInterval(heartbeatRef.current);
        heartbeatRef.current = null;
      }
      if (wsRef.current === socket) {
        wsRef.current = null;
      }
      try {
        socket.close();
      } catch {
        // ignore close errors
      }
    };
  }, [activeWsUrl, socketNonce, termReady, useIframeFallback, sessionId]);

  const handleReconnectClick = async () => {
    setBusyAction(true);
    try {
      const refreshed = onReconnect ? await onReconnect() : null;
      const nextWsUrl = refreshed?.wsUrl || sessionWsUrl;
      if (nextWsUrl && !useIframeFallback) {
        setReconnectTarget((prev) => ({
          baseWsUrl: sessionWsUrl,
          wsUrl: nextWsUrl,
          nonce: prev.nonce + 1,
        }));
      }
    } finally {
      setBusyAction(false);
    }
  };

  const runAction = async (action) => {
    if (!action) return;
    setBusyAction(true);
    try {
      await action();
    } finally {
      setBusyAction(false);
    }
  };

  return {
    containerRef,
    status,
    useIframeFallback,
    setUseIframeFallback,
    busyAction,
    handleReconnectClick,
    handleRestartClick: onRestart ? () => runAction(onRestart) : null,
    handleTerminateClick: onTerminate ? () => runAction(onTerminate) : null,
  };
}
