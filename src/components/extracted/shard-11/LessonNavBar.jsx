export function LessonNavBar({
  title,
  currentPageIndex,
  totalPages,
  isAISlideOverVisible,
  onToggleAI,
  isTerminalVisible,
  onToggleTerminal,
  onOpenLoadModal,
  onPrevPage,
  onNextOrComplete,
  showCompletion,
}) {
  return (
    <nav className="z-50 border-b border-neutral-800/50 bg-neutral-900/90 backdrop-blur-md">
      <div className="mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center space-x-4">
            <h1 className="text-lg font-semibold">{title || 'Untitled Page'}</h1>
            <div className="text-sm text-neutral-400">
              Page {currentPageIndex + 1} of {totalPages}
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <button
              type="button"
              aria-label="Toggle AI learning assistant"
              onClick={onToggleAI}
              className={`rounded-lg px-4 py-2 transition-colors ${
                isAISlideOverVisible
                  ? 'bg-orange-500 hover:bg-orange-600'
                  : 'bg-neutral-800 hover:bg-neutral-700'
              }`}
            >
              <i className="fas fa-robot" aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label="Toggle terminal"
              onClick={onToggleTerminal}
              className={`rounded-lg px-4 py-2 transition-colors ${
                isTerminalVisible
                  ? 'bg-orange-500 hover:bg-orange-600'
                  : 'bg-neutral-800 hover:bg-neutral-700'
              }`}
            >
              <i className="fas fa-terminal" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onOpenLoadModal}
              className="hidden flex items-center space-x-2 rounded-lg bg-blue-500/20 px-4 py-2 text-blue-400 transition-colors hover:bg-blue-500/30"
            >
              <i className="fas fa-file-import" aria-hidden="true" />
              <span>Load Lesson</span>
            </button>
            <button
              type="button"
              onClick={onPrevPage}
              disabled={currentPageIndex === 0}
              className="rounded-lg bg-neutral-800 px-4 py-2 transition-colors hover:bg-neutral-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Previous
            </button>
            <button
              type="button"
              onClick={onNextOrComplete}
              disabled={currentPageIndex === totalPages - 1 && showCompletion}
              className="rounded-lg bg-blue-500 px-4 py-2 transition-colors hover:bg-blue-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {currentPageIndex === totalPages - 1 ? 'Complete' : 'Next'}
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
