import TerminalWorkspace from '@/components/terminal/TerminalWorkspace';

export function StudentTerminalPane({ challenge, onSessionChange }) {
  return (
    <div className="min-w-0 max-h-screen resize-x overflow-hidden bg-black">
      <TerminalWorkspace
        challengeId={challenge?.id}
        challengeTitle={challenge?.title}
        attachments={challenge?.attachments}
        onSessionChange={onSessionChange}
      />
    </div>
  );
}
