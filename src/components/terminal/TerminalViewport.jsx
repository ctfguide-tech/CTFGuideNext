'use client';

import '@xterm/xterm/css/xterm.css';
import TerminalControlsBar from '@/components/extracted/shard-05/TerminalControlsBar';
import { useTerminalSession } from '@/components/extracted/shard-05/useTerminalSession';

export default function TerminalViewport({
  session,
  minutesRemaining,
  onReconnect,
  onRestart,
  onTerminate,
  onPasteReady,
  showControls = true,
  disabled = false,
}) {
  const {
    containerRef,
    status,
    useIframeFallback,
    setUseIframeFallback,
    busyAction,
    handleReconnectClick,
    handleRestartClick,
    handleTerminateClick,
  } = useTerminalSession({
    session,
    onReconnect,
    onRestart,
    onTerminate,
    onPasteReady,
  });

  const displayMinutes =
    typeof minutesRemaining === 'number' ? minutesRemaining : session?.minutesRemaining ?? 60;

  return (
    <div className="flex h-full w-full flex-col bg-neutral-950 text-white">
      {showControls && (
        <TerminalControlsBar
          status={status}
          username={session?.isRoot ? 'root' : session?.username}
          displayMinutes={displayMinutes}
          busyAction={busyAction || disabled}
          useIframeFallback={useIframeFallback}
          embedUrl={session?.embedUrl}
          onReconnectClick={handleReconnectClick}
          onRestartClick={handleRestartClick}
          onTerminateClick={handleTerminateClick}
          onToggleEmbed={() => setUseIframeFallback((prev) => !prev)}
        />
      )}

      <div className="relative min-h-0 flex-1 overflow-hidden bg-[#0a0a0a]">
        {useIframeFallback && session?.embedUrl ? (
          <iframe
            src={session.embedUrl}
            title="CTFGuide Terminal"
            sandbox="allow-scripts allow-forms allow-popups allow-presentation"
            className="h-full w-full border-0"
          />
        ) : (
          <div ref={containerRef} className="h-full w-full p-2" />
        )}
      </div>
    </div>
  );
}
