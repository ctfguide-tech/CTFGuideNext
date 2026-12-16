import TerminalWorkspace from '@/components/terminal/TerminalWorkspace';

export function LessonTerminalPane({ isTerminalVisible, challengeId, onClose }) {
  if (!isTerminalVisible) return null;
  return (
    <div className="flex w-full min-w-0 flex-col overflow-hidden bg-neutral-800 md:w-1/2">
      <div className="min-h-0 w-full flex-1 overflow-hidden bg-neutral-950">
        <TerminalWorkspace challengeId={challengeId} />
      </div>
      <button
        type="button"
        onClick={onClose}
        className="mt-2 rounded bg-neutral-700/50 px-4 py-1 text-white hover:bg-neutral-700 md:hidden"
      >
        <i className="fas fa-exchange-alt" aria-hidden="true" /> Switch to lesson
      </button>
    </div>
  );
}
