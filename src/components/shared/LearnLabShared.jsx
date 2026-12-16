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

export function LabTerminalPane({ title = 'Interactive Lab Terminal' }) {
  return (
    <div className="max-h-screen resize-x overflow-hidden bg-black">
      <div className="flex bg-black text-sm text-white">
        <p className="px-2 py-1">
          <span className="text-green-400">◉</span> Connected to terminal.ctfguide.com
        </p>
        <div className="ml-auto flex px-2 py-1">
          <p>No time limit!</p>
        </div>
      </div>
      <iframe
        id="terminal"
        title={title}
        sandbox="allow-scripts allow-forms allow-popups"
        className="w-full px-2 border-0"
        height="500"
        src="https://terminal.ctfguide.com/wetty/ssh/root?"
      />
    </div>
  );
}
