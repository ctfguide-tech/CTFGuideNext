import { AnimatePresence, m } from 'framer-motion';

export function JsonViewerModal({ isOpen, components, onClose }) {
  return (
    <AnimatePresence>
      {isOpen && (
        <m.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center"
        >
          <button
            type="button"
            aria-label="Close JSON viewer"
            onClick={onClose}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm"
          />
          <m.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            className="relative z-10 bg-neutral-800/90 rounded-xl border border-neutral-700/50 shadow-2xl backdrop-blur-sm w-full max-w-3xl m-4"
          >
            <div className="bg-gradient-to-r from-blue-800/80 to-blue-600/50 px-4 py-3 flex items-center justify-between rounded-t-xl backdrop-blur-sm">
              <h3 className="text-lg font-medium text-white flex items-center space-x-2">
                <i className="fas fa-code text-blue-300" aria-hidden="true" />
                <span>Component JSON Data</span>
              </h3>
              <button
                type="button"
                aria-label="Close JSON viewer"
                onClick={onClose}
                className="text-neutral-400 hover:text-white transition-colors"
              >
                <i className="fas fa-times" aria-hidden="true" />
              </button>
            </div>
            <div className="p-4">
              <div className="bg-neutral-900/50 rounded-xl border border-neutral-700/30 p-4 overflow-auto max-h-[60vh]">
                <pre className="text-sm font-mono text-white">
                  {JSON.stringify(components, null, 2)}
                </pre>
              </div>
              <div className="mt-4 flex justify-between items-center">
                <div className="text-sm text-neutral-400">
                  This data will be stored in the backend
                </div>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(JSON.stringify(components, null, 2));
                  }}
                  className="bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 hover:text-blue-300 px-4 py-2 rounded-lg transition-colors text-sm font-medium flex items-center space-x-2"
                >
                  <i className="fas fa-copy" aria-hidden="true" />
                  <span>Copy JSON</span>
                </button>
              </div>
            </div>
          </m.div>
        </m.div>
      )}
    </AnimatePresence>
  );
}

export function JsonInputModal({
  isOpen,
  title,
  inputId,
  labelText,
  placeholder,
  submitLabel,
  value,
  error,
  onChange,
  onClose,
  onSubmit,
}) {
  return (
    <AnimatePresence>
      {isOpen && (
        <m.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center"
        >
          <button
            type="button"
            aria-label={`Close ${title} dialog`}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm"
          />
          <m.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            className="relative z-10 bg-neutral-800/90 rounded-xl border border-neutral-700/50 shadow-2xl backdrop-blur-sm w-full max-w-3xl m-4"
          >
            <div className="bg-gradient-to-r from-blue-800/80 to-blue-600/50 px-4 py-3 flex items-center justify-between rounded-t-xl backdrop-blur-sm">
              <h3 className="text-lg font-medium text-white flex items-center space-x-2">
                <i className="fas fa-file-import text-blue-300" aria-hidden="true" />
                <span>{title}</span>
              </h3>
              <button
                type="button"
                aria-label={`Close ${title} dialog`}
                onClick={onClose}
                className="text-neutral-400 hover:text-white transition-colors"
              >
                <i className="fas fa-times" aria-hidden="true" />
              </button>
            </div>
            <div className="p-4">
              <div className="relative">
                <label htmlFor={inputId} className="sr-only">
                  {labelText}
                </label>
                <textarea
                  id={inputId}
                  value={value}
                  onChange={(e) => onChange(e.target.value)}
                  className="w-full h-64 bg-neutral-900/50 text-white p-4 rounded-xl border border-neutral-700/30 focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20 transition-colors font-mono text-sm"
                  placeholder={placeholder}
                />
              </div>
              {error && (
                <div className="mt-2 text-red-400 text-sm flex items-center space-x-2">
                  <i className="fas fa-exclamation-circle" aria-hidden="true" />
                  <span>{error}</span>
                </div>
              )}
              <div className="mt-4 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-neutral-400 hover:text-white transition-colors text-sm"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={onSubmit}
                  className="bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 hover:text-blue-300 px-4 py-2 rounded-lg transition-colors text-sm font-medium flex items-center space-x-2"
                >
                  <i className="fas fa-file-import" aria-hidden="true" />
                  <span>{submitLabel}</span>
                </button>
              </div>
            </div>
          </m.div>
        </m.div>
      )}
    </AnimatePresence>
  );
}

export function PageTitleModal({
  isOpen,
  title,
  inputId,
  labelText,
  placeholder,
  submitLabel,
  value,
  onChange,
  onClose,
  onSubmit,
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <button
        type="button"
        aria-label={`Close ${title} dialog`}
        onClick={onClose}
        className="fixed inset-0 bg-black/50 backdrop-blur-sm"
      />
      <div className="relative z-10 bg-neutral-800/90 rounded-xl border border-neutral-700/50 shadow-2xl backdrop-blur-sm w-full max-w-md m-4 p-4">
        <h3 className="text-lg font-medium text-white mb-4">{title}</h3>
        <label htmlFor={inputId} className="sr-only">
          {labelText}
        </label>
        <input
          id={inputId}
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full bg-neutral-900/50 text-white p-3 rounded-xl border border-neutral-700/30 focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20 transition-colors mb-4"
        />
        <div className="flex justify-end space-x-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-neutral-400 hover:text-white transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onSubmit}
            className="px-4 py-2 bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 rounded-lg transition-colors"
          >
            {submitLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
