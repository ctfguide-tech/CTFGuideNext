import TerminalWorkspace from '@/components/terminal/TerminalWorkspace';

export function LabSlideNav({ onPrev, onNext, hasPrev = true, hasNext = true }) {
  return (
    <div className="fixed bottom-0 left-0 right-0 mb-5">
      <div className="mt-4 flex">
        <div className="mx-auto grid grid-cols-2 rounded-lg bg-neutral-900 text-center">
          <button
            type="button"
            aria-label="Previous slide"
            disabled={!hasPrev}
            onClick={onPrev}
            className="w-full rounded-l-lg py-4 px-10 text-white hover:bg-neutral-700 disabled:opacity-50"
          >
            <i className="fas fa-chevron-left" aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="Next slide"
            disabled={!hasNext}
            onClick={onNext}
            className="w-full rounded-r-lg py-4 px-10 text-white hover:bg-neutral-700 disabled:opacity-50"
          >
            <i className="fas fa-chevron-right" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}

export function LabTerminalPane({ title = 'Interactive Lab Terminal', challenge }) {
  return (
    <section aria-label={title} className="h-[560px] min-w-0 resize-x overflow-hidden bg-black">
      <TerminalWorkspace
        challengeId={challenge?.id || 'playground'}
        challengeTitle={challenge?.title}
        attachments={challenge?.attachments}
      />
    </section>
  );
}
