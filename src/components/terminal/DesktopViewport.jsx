import { useEffect, useRef, useState } from 'react';
import RFB from '@novnc/novnc';
import { hydrateAuthSession } from '@/utils/request';
import { getSession } from '@/utils/terminal-api';
import {
  Maximize,
  Minimize,
  RotateCcw,
  Square,
  SquareTerminal,
  Unplug,
} from 'lucide-react';
import s from './DesktopViewport.module.css';

export default function DesktopViewport({
  session,
  disabled,
  minutesRemaining,
  onReconnect,
  onRestart,
  onTerminate,
  onPasteReady,
}) {
  const root = useRef(null);
  const display = useRef(null);
  const viewer = useRef(null);
  const [status, setStatus] = useState('Starting desktop…');
  const [accessMessage, setAccessMessage] = useState('');
  const [fullscreen, setFullscreen] = useState(false);
  const [canExpand, setCanExpand] = useState(false);
  useEffect(() => {
    function sync() {
      setFullscreen(document.fullscreenElement === root.current);
    }
    setCanExpand(
      document.fullscreenEnabled && Boolean(root.current?.requestFullscreen),
    );
    document.addEventListener('fullscreenchange', sync);
    return () => document.removeEventListener('fullscreenchange', sync);
  }, []);

  useEffect(() => {
    const host = display.current;
    let active = true;
    let rfb;
    setAccessMessage('');
    setStatus('Starting desktop…');
    try {
      rfb = new RFB(host, session.wsUrl);
      viewer.current = rfb;
      rfb.scaleViewport = true;
      rfb.background = '#0f131a';
      rfb.showDotCursor = true;
      // Small and hidden panels should scale the remote screen. Resizing a
      // native desktop to phone dimensions makes application menus inaccessible.
      const resize = () => {
        rfb.resizeSession = host.clientWidth >= 820 && host.clientHeight >= 540;
      };
      resize();
      const observer = new ResizeObserver(resize);
      observer.observe(host);
      rfb.addEventListener('connect', () => {
        if (active) setStatus('Connected');
      });
      rfb.addEventListener('disconnect', () => {
        if (active) setStatus('Disconnected');
      });
      rfb.addEventListener('credentialsrequired', () => rfb.disconnect());
      return () => {
        active = false;
        observer.disconnect();
        viewer.current = null;
        rfb.disconnect();
      };
    } catch {
      active = false;
      rfb?.disconnect();
      viewer.current = null;
      setStatus('Disconnected');
    }
  }, [session.wsUrl]);

  const connected = status === 'Connected';
  useEffect(() => {
    if (!connected || !onPasteReady) return;
    const rfb = viewer.current;
    onPasteReady({
      // Only type printable display filters from the guide into the focused
      // remote field. The learner reviews the expression and presses Enter.
      paste(filter) {
        if (viewer.current !== rfb || !rfb || !/^[ -~]{1,180}$/.test(filter))
          return;
        rfb.focus();
        rfb.sendKey(0xffe3, 'ControlLeft', true);
        rfb.sendKey(0x2f, 'Slash'); // Focus Wireshark's display filter.
        rfb.sendKey(0x61, 'KeyA');
        rfb.sendKey(0xffe3, 'ControlLeft', false);
        for (const character of filter) rfb.sendKey(character.charCodeAt(0));
      },
    });
    return () => onPasteReady(null);
  }, [connected, onPasteReady, session.wsUrl]);

  useEffect(() => {
    if (!connected) return;
    let active = true;
    let pending = false;
    // Refresh only the gateway's access lease. Replacing the socket ticket
    // would interrupt input, and this request must not count as desktop use.
    async function renew() {
      if (pending) return;
      pending = true;
      try {
        const token = await hydrateAuthSession();
        if (active && token) await getSession(session.sessionId, token);
      } catch (error) {
        if (active && error.status === 403) {
          setAccessMessage(
            'An active Pro subscription is required for this desktop.',
          );
          viewer.current?.disconnect();
        }
        // Network errors can recover before the server-side lease expires.
      } finally {
        pending = false;
      }
    }
    const interval = setInterval(renew, 60000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [connected, session.sessionId]);

  function openTerminal() {
    const rfb = viewer.current;
    if (!rfb || status !== 'Connected') return;
    rfb.focus();
    rfb.sendKey(0xffe3, 'ControlLeft', true);
    rfb.sendKey(0xffe9, 'AltLeft', true);
    rfb.sendKey(0x74, 'KeyT');
    rfb.sendKey(0xffe9, 'AltLeft', false);
    rfb.sendKey(0xffe3, 'ControlLeft', false);
  }
  async function toggleSize() {
    try {
      if (fullscreen) await document.exitFullscreen();
      else await root.current.requestFullscreen();
    } catch {
      setCanExpand(false);
    }
  }
  async function exitThen(action) {
    if (fullscreen) await document.exitFullscreen().catch(() => {});
    action();
  }
  return (
    <div className={s.root} ref={root}>
      <div className={s.bar}>
        <span role="status" className={s.state} data-connected={connected}>
          {status} · {minutesRemaining} min max
          {session.idleTimeoutMinutes > 0 && (
            <span>· Ends after {session.idleTimeoutMinutes} min idle</span>
          )}
        </span>
        <div className={s.tools}>
          <button
            type="button"
            onClick={openTerminal}
            disabled={disabled || !connected}
            title="Open a terminal on this desktop"
          >
            <SquareTerminal size={15} />
            Terminal
          </button>
          <button
            type="button"
            disabled={disabled}
            onClick={onReconnect}
            title="Reconnect to this desktop"
          >
            <Unplug size={15} />
            <span>Reconnect</span>
          </button>
          <button
            type="button"
            disabled={disabled}
            onClick={() => exitThen(onRestart)}
            title="Reset desktop"
          >
            <RotateCcw size={15} />
            <span>Reset</span>
          </button>
          <button
            type="button"
            disabled={disabled}
            onClick={() => exitThen(onTerminate)}
            title="Stop desktop"
          >
            <Square size={13} />
            <span>Stop</span>
          </button>
          {canExpand && (
            <button
              type="button"
              onClick={toggleSize}
              aria-label={fullscreen ? 'Exit full screen' : 'Full screen'}
              title={fullscreen ? 'Exit full screen' : 'Full screen'}
            >
              {fullscreen ? <Minimize size={15} /> : <Maximize size={15} />}
            </button>
          )}
        </div>
      </div>
      <div className={s.screen}>
        <div
          ref={display}
          className={s.display}
          aria-label="Interactive Linux desktop"
        />
        {!connected && (
          <div className={s.overlay}>
            {status === 'Disconnected' ? (
              <>
                <p>{accessMessage || 'Desktop connection closed.'}</p>
                <button type="button" disabled={disabled} onClick={onReconnect}>
                  Reconnect
                </button>
              </>
            ) : (
              <p>Starting the Linux desktop…</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
