function formatCountdown(minutes) {
  const safe = Math.max(0, Number(minutes) || 0);
  return `${Math.ceil(safe)} min left`;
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
    <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-neutral-800 bg-neutral-900 px-2 py-1.5 text-xs sm:px-3">
      <div className="flex min-w-0 items-center gap-2.5">
        <span className={`inline-block h-2.5 w-2.5 shrink-0 rounded-full ${statusInfo.dot}`} />
        <span className="shrink-0 font-medium text-neutral-200">{statusInfo.label}</span>
        {username && (
          <span className="truncate rounded bg-neutral-800 px-2 py-0.5 font-mono text-neutral-300">
            {username}@ctfguide
          </span>
        )}
        <span className="shrink-0 font-mono text-neutral-300">
          {formatCountdown(displayMinutes)}
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-1 text-[11px] sm:gap-1.5 sm:text-xs">
        <button
          type="button"
          disabled={busyAction}
          onClick={onReconnectClick}
          className="rounded bg-neutral-800 px-1.5 py-1 sm:px-2 text-neutral-200 hover:bg-neutral-700 disabled:opacity-50"
          title="Reconnect terminal WebSocket"
        >
          Reconnect
        </button>

        {onRestartClick && (
          <button
            type="button"
            disabled={busyAction}
            onClick={onRestartClick}
            className="rounded bg-amber-600/20 px-1.5 py-1 sm:px-2 text-amber-300 hover:bg-amber-600/30 disabled:opacity-50"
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
            className="rounded bg-red-600/20 px-1.5 py-1 sm:px-2 text-red-300 hover:bg-red-600/30 disabled:opacity-50"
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
              className="rounded bg-neutral-800 px-1.5 py-1 sm:px-2 text-neutral-300 hover:bg-neutral-700"
              title="Switch between native terminal and embed view"
            >
              {useIframeFallback ? 'Native' : 'Embed'}
            </button>
            <button
              type="button"
              onClick={() => window.open(embedUrl, '_blank', 'noopener,noreferrer')}
              className="rounded bg-blue-600/20 px-1.5 py-1 sm:px-2 text-blue-300 hover:bg-blue-600/30"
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
