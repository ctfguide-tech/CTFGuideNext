import { useEffect } from 'react';
import { AnimatePresence, m } from 'framer-motion';
import {
  COMPONENT_MENU_ITEMS,
  PUBLISH_ORBIT_DOTS,
} from './StudioEditorConstants';

export function ErrorModal({ isOpen, onClose, error }) {
  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center ${
        isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
      } transition-opacity`}
    >
      <button
        type="button"
        aria-label="Close error dialog"
        onClick={onClose}
        className="fixed inset-0 bg-black/50 backdrop-blur-sm"
      />
      <div className="relative z-10 bg-neutral-800 rounded-xl border border-red-500/50 p-6 w-full max-w-md m-4">
        <div className="flex items-center space-x-2 text-red-400 mb-4">
          <i className="fas fa-exclamation-circle text-xl" aria-hidden="true" />
          <h3 className="text-lg font-medium">Error Saving Lesson</h3>
        </div>
        <p className="text-neutral-300 mb-6">
          {error || 'An unexpected error occurred while saving. Please try again.'}
        </p>
        <div className="flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-neutral-700 text-white rounded-lg hover:bg-neutral-600 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

export function StudioToast({ message, type = 'success', onClose }) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 2000);
    return () => clearTimeout(timer);
  }, [onClose]);

  const toneClass =
    type === 'success'
      ? 'bg-green-500/20 text-green-400 border border-green-500/30'
      : type === 'error'
        ? 'bg-red-500/20 text-red-400 border border-red-500/30'
        : 'bg-blue-500/20 text-blue-400 border border-blue-500/30';

  return (
    <m.div
      initial={{ opacity: 0, y: 50 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 50 }}
      className={`fixed bottom-4 right-4 z-50 px-6 py-3 rounded-lg shadow-lg backdrop-blur-sm flex items-center space-x-2 ${toneClass}`}
    >
      <i
        className={`fas ${type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}`}
        aria-hidden="true"
      />
      <span>{message}</span>
      <button
        type="button"
        aria-label="Dismiss notification"
        onClick={onClose}
        className="ml-4 hover:text-white transition-colors"
      >
        <i className="fas fa-times" aria-hidden="true" />
      </button>
    </m.div>
  );
}

export function StudioContextMenu({ visible, position, onAddComponent }) {
  return (
    <AnimatePresence>
      {visible && (
        <m.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="fixed bg-neutral-800/90 rounded-xl shadow-2xl border border-neutral-700/50 backdrop-blur-sm p-1 z-50"
          style={{ top: position.y, left: position.x }}
        >
          {COMPONENT_MENU_ITEMS.map((item) => (
            <m.button
              key={item.type}
              type="button"
              whileHover={{ x: 4 }}
              className="w-full text-left px-4 py-2 hover:bg-blue-500/20 rounded-lg cursor-pointer transition-colors flex items-center space-x-2 group"
              onClick={() => onAddComponent(item.type)}
            >
              <i
                className={`fas fa-${item.icon} group-hover:text-blue-400 transition-colors`}
                aria-hidden="true"
              />
              <span className="capitalize">{item.label}</span>
            </m.button>
          ))}
        </m.div>
      )}
    </AnimatePresence>
  );
}

export function PublishModal({
  isOpen,
  lessonTitle,
  authorName,
  isPublishing,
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
          className="fixed inset-0 z-50"
        >
          <button
            type="button"
            aria-label="Close publish dialog"
            onClick={onClose}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm"
          />

          <m.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            transition={{ type: 'spring', damping: 15 }}
            className="fixed bottom-10 right-10 w-32 h-32 pointer-events-none z-[60]"
          >
            <div className="relative w-full h-full">
              <m.div
                animate={{ rotate: 360 }}
                transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
                className="absolute inset-0 rounded-full border-2 border-purple-500/20"
              />
              <m.div
                animate={{ rotate: -360 }}
                transition={{ duration: 15, repeat: Infinity, ease: 'linear' }}
                className="absolute inset-2 rounded-full border-2 border-purple-400/20"
              />
              <m.div
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="absolute inset-0 flex items-center justify-center"
              >
                <i className="fas fa-globe text-6xl text-purple-400/50" aria-hidden="true" />
              </m.div>
              {PUBLISH_ORBIT_DOTS.map((dot) => (
                <m.div
                  key={dot.id}
                  animate={{ scale: [0, 1, 0] }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    delay: dot.index * 0.3,
                  }}
                  className="absolute w-2 h-2 rounded-full bg-purple-400/30"
                  style={{
                    left: `${50 + 35 * Math.cos((dot.index * Math.PI) / 3)}%`,
                    top: `${50 + 35 * Math.sin((dot.index * Math.PI) / 3)}%`,
                  }}
                />
              ))}
            </div>
          </m.div>

          <m.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 25 }}
            className="absolute bottom-0 inset-x-0 z-10 bg-neutral-800/90 rounded-t-xl border-t border-neutral-700/50 shadow-2xl backdrop-blur-sm p-6"
          >
            <div className="max-w-2xl mx-auto">
              <h3 className="text-xl font-medium text-white mb-4 flex items-center space-x-2">
                <i className="fas fa-globe text-purple-400" aria-hidden="true" />
                <span>Publish Lesson</span>
              </h3>

              <div className="bg-neutral-900/50 rounded-xl p-4 mb-6 border border-neutral-700/30">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-neutral-400">Title:</span>
                  <span className="text-white font-medium">{lessonTitle}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-neutral-400">Author:</span>
                  <span className="text-white font-medium">{authorName}</span>
                </div>
              </div>

              <div className="prose prose-invert prose-sm max-w-none mb-6">
                <p>Before publishing your lesson, please ensure:</p>
                <ul className="list-disc list-inside ml-4">
                  <li>All content is appropriate and follows our community guidelines</li>
                  <li>The lesson is complete and properly structured</li>
                  <li>All code examples are working as intended</li>
                  <li>Multiple choice questions have correct answers selected</li>
                </ul>
                <p className="text-neutral-400 mt-2">
                  Your lesson will be reviewed by our team before being published to the platform.
                  We&apos;ll notify you once it&apos;s approved.
                </p>
              </div>

              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-neutral-400 hover:text-white transition-colors"
                >
                  Cancel
                </button>
                <m.button
                  type="button"
                  disabled={isPublishing}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={onSubmit}
                  className="bg-purple-500/20 hover:bg-purple-500/30 text-purple-400 hover:text-purple-300 px-6 py-2 rounded-lg transition-colors text-sm font-medium flex items-center space-x-2 disabled:opacity-60"
                >
                  <i className="fas fa-check" aria-hidden="true" />
                  <span>I Understand, Submit for Review</span>
                </m.button>
              </div>
            </div>
          </m.div>
        </m.div>
      )}
    </AnimatePresence>
  );
}
