function formatCountdown(minutes) {
  const safe = Math.max(0, Number(minutes) || 0);
  const hours = Math.floor(safe / 60);
  const mins = Math.floor(safe % 60);
  if (hours > 0) {
    return `${hours}:${String(mins).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:00`;
}

const STATUS_META = {
  connected: { dot: 'bg-emerald-500', label: 'Connected' },
  connecting: { dot: 'bg-amber-400 animate-pulse', label: 'Connecting...' },
  error: { dot: 'bg-red-500', label: 'Connection Error' },
  disconnected: { dot: 'bg-red-500', label: 'Disconnected' },
};

export default function TerminalControlsBar({
  status,
  username,
  displayMinutes,
  busyAction,
  useIframeFallback,
  embedUrl,
  onReconnectClick,
  onRestartClick,
  onTerminateClick,
  onToggleEmbed,
}) {
  const statusInfo = STATUS_META[status] || STATUS_META.disconnected;

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-800 bg-neutral-900 px-3 py-1.5 text-xs">
      <div className="flex items-center gap-2.5">
        <span className={`inline-block h-2.5 w-2.5 rounded-full ${statusInfo.dot}`} />
        <span className="font-medium text-neutral-200">{statusInfo.label}</span>
        {username && (
          <span className="rounded bg-neutral-800 px-2 py-0.5 font-mono text-neutral-300">
            {username}@ctfguide
          </span>
        )}
      </div>

      <div className="flex items-center gap-2">
        <span className="font-mono text-neutral-300">
          Time: {formatCountdown(displayMinutes)}
        </span>

        <button
          type="button"
          disabled={busyAction}
          onClick={onReconnectClick}
          className="rounded bg-neutral-800 px-2 py-1 text-neutral-200 hover:bg-neutral-700 disabled:opacity-50"
          title="Reconnect terminal WebSocket"
        >
          Reconnect
        </button>

        {onRestartClick && (
          <button
            type="button"
            disabled={busyAction}
            onClick={onRestartClick}
            className="rounded bg-amber-600/20 px-2 py-1 text-amber-300 hover:bg-amber-600/30 disabled:opacity-50"
            title="Reset container workspace"
          >
            Reset
          </button>
        )}

        {onTerminateClick && (
          <button
            type="button"
            disabled={busyAction}
            onClick={onTerminateClick}
            className="rounded bg-red-600/20 px-2 py-1 text-red-300 hover:bg-red-600/30 disabled:opacity-50"
            title="Stop container"
          >
            Stop
          </button>
        )}

        {embedUrl && (
          <>
            <button
              type="button"
              onClick={onToggleEmbed}
              className="rounded bg-neutral-800 px-2 py-1 text-neutral-300 hover:bg-neutral-700"
              title="Switch between native terminal and embed view"
            >
              {useIframeFallback ? 'Native' : 'Embed'}
            </button>
            <button
              type="button"
              onClick={() => window.open(embedUrl, '_blank', 'noopener,noreferrer')}
              className="rounded bg-blue-600/20 px-2 py-1 text-blue-300 hover:bg-blue-600/30"
              title="Open terminal in new tab"
            >
              Fullscreen
            </button>
          </>
        )}
      </div>
    </div>
  );
}
