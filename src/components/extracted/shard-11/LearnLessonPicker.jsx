export function LearnLessonPicker({
  isLoadingLessons,
  userLessons,
  onLoadLesson,
  onPreviewLesson,
  onOpenImport,
  onOpenNewLesson,
  isDragging,
  onDragOver,
  onDragLeave,
  onDrop,
  projectJsonInput,
  setProjectJsonInput,
  importError,
}) {
  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-neutral-900 via-neutral-900 to-neutral-950">
      <div className="container mx-auto flex min-h-[calc(100vh-64px)] flex-col items-center justify-center px-4 py-16">
        <div className="w-full max-w-2xl">
          <div className="overflow-hidden rounded-2xl border border-neutral-700/50 bg-neutral-800/40 shadow-2xl backdrop-blur-xl">
            <div className="bg-neutral-800 p-4">
              <div className="mr-2 flex items-center space-x-3">
                <div>
                  <h1 className="text-lg text-white">CTFGuide Studio</h1>
                  <p className="text-sm text-neutral-400">
                    Create interactive learning experiences
                  </p>
                </div>
              </div>
            </div>

            <div className="border-b border-neutral-700/50 p-6">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-lg text-white">Your Lessons</h2>
                <div className="flex space-x-2">
                  <button
                    type="button"
                    onClick={onOpenImport}
                    className="hidden rounded-lg bg-neutral-700/20 px-4 py-2 text-sm text-neutral-400 transition-colors hover:bg-neutral-700/30"
                  >
                    <i className="fas fa-file-import mr-2" aria-hidden="true" />
                    Import
                  </button>
                  <button
                    type="button"
                    onClick={onOpenNewLesson}
                    className="hidden rounded-lg bg-blue-500/20 px-4 py-2 text-sm text-blue-400 transition-colors hover:bg-blue-500/30"
                  >
                    <i className="fas fa-plus mr-2" aria-hidden="true" />
                    Create New
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                {isLoadingLessons ? (
                  <div className="py-8 text-center">
                    <i
                      className="fas fa-circle-notch fa-spin text-2xl text-neutral-400"
                      aria-hidden="true"
                    />
                  </div>
                ) : userLessons.length === 0 ? (
                  <div className="py-8 text-center">
                    <p className="text-neutral-400">
                      No lessons found. Create your first one!
                    </p>
                  </div>
                ) : (
                  userLessons.map((lesson) => (
                    <div
                      key={lesson.id}
                      className="group flex items-center justify-between rounded-xl border border-neutral-700/50 bg-neutral-800/40 p-4 transition-colors hover:bg-neutral-800/60"
                    >
                      <button
                        type="button"
                        onClick={() => onLoadLesson(lesson)}
                        className="flex-1 text-left"
                      >
                        <h3 className="font-medium text-white">
                          {lesson.title.slice(0, 20)}...
                        </h3>
                        <p className="text-sm text-neutral-400">
                          {lesson.pages?.length || 0} page
                          {(lesson.pages?.length || 0) !== 1 ? 's' : ''} &bull;{' '}
                          {(lesson.status || 'draft').toLowerCase()}
                        </p>
                      </button>
                      <div className="flex items-center space-x-2">
                        <button
                          type="button"
                          onClick={() => onPreviewLesson(lesson.id)}
                          className="rounded-lg bg-blue-500/20 px-3 py-1 text-sm text-blue-400 transition-colors hover:bg-blue-500/30"
                        >
                          <i className="fas fa-eye mr-1" aria-hidden="true" />
                          Preview
                        </button>
                        <i
                          className="fas fa-chevron-right text-neutral-600 transition-colors group-hover:text-neutral-400"
                          aria-hidden="true"
                        />
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="hidden p-1">
              <div
                className={`rounded-xl p-8 transition-colors ${
                  isDragging
                    ? 'border-4 border-dashed border-blue-500/50 bg-blue-500/10'
                    : 'border-2 border-dashed border-neutral-700/30 hover:border-neutral-600/50'
                }`}
                onDragOver={onDragOver}
                onDragLeave={onDragLeave}
                onDrop={onDrop}
              >
                <div className="space-y-3 text-center">
                  <div>
                    <p className="font-medium text-white">Drop your project file here</p>
                    <p className="mt-1 text-sm text-neutral-400">or paste JSON below</p>
                  </div>
                </div>

                <div className="mt-6">
                  <div className="relative">
                    <label htmlFor="legacy-project-json" className="sr-only">
                      Project JSON
                    </label>
                    <textarea
                      id="legacy-project-json"
                      className="h-32 w-full rounded-xl border border-neutral-800/50 bg-neutral-900/50 p-4 text-sm text-white placeholder-neutral-600 transition-colors focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20"
                      value={projectJsonInput}
                      onChange={(e) => setProjectJsonInput(e.target.value)}
                      placeholder="Paste your project JSON here..."
                    />
                    <div className="absolute bottom-3 right-3 text-xs text-neutral-600">
                      {projectJsonInput ? `${projectJsonInput.length} characters` : 'JSON'}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {importError && (
              <div className="flex items-center space-x-2 border-t border-red-500/20 bg-red-500/10 px-6 py-3">
                <i className="fas fa-exclamation-circle text-red-400" aria-hidden="true" />
                <span className="text-sm text-red-400">{importError}</span>
              </div>
            )}

            <div className="flex items-center justify-between border-t border-neutral-800/50 bg-neutral-900/50 p-4">
              <div className="flex items-center space-x-2">
                <span className="rounded-md bg-blue-500/10 px-2 py-1 text-xs font-medium text-blue-400">
                  alpha v0.2
                </span>
              </div>
              <div className="flex items-center space-x-3">
                <button
                  type="button"
                  onClick={onOpenNewLesson}
                  className="flex items-center space-x-2 rounded-lg bg-gradient-to-r from-blue-500 to-blue-600 px-4 py-2 text-sm text-white transition-colors hover:from-blue-600 hover:to-blue-700"
                >
                  <i className="fas fa-plus" aria-hidden="true" />
                  <span>Start Fresh</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
