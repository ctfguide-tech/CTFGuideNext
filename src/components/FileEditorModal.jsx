import { useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';

const emptySubscribe = () => () => {};
const getClientPortalTarget = () => document.body;
const getServerPortalTarget = () => null;

export default function FileEditorModal({ fileName, initialValue, onSave, onClose }) {
  const [value, setValue] = useState(initialValue);
  const portalTarget = useSyncExternalStore(
    emptySubscribe,
    getClientPortalTarget,
    getServerPortalTarget
  );

  if (!portalTarget) {
    return null;
  }

  return createPortal(
    <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex items-center justify-center">
      <div className="bg-neutral-900 border-t-4 border-blue-500 shadow-lg p-4 w-full max-w-5xl">
        <div className="flex justify-between items-center mb-2">
          <div className="font-bold text-white text-lg">
            Edit: <span className="bg-neutral-700 px-2 text-gray-300">{fileName}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close file editor"
            className="text-gray-500 hover:text-red-600"
          >
            ✕
          </button>
        </div>
        <div className="mb-4">
          <label htmlFor="file-editor-textarea" className="sr-only">
            File content for {fileName}
          </label>
          <textarea
            id="file-editor-textarea"
            className="w-full h-64 font-mono bg-neutral-900 text-white rounded p-2 border border-neutral-700"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            spellCheck={false}
            style={{ minHeight: 250 }}
          />
        </div>
        <div className="flex justify-end gap-2">
          <button
            type="button"
            className="px-4 py-2 bg-blue-600 text-white hover:bg-blue-700"
            onClick={() => onSave(value)}
          >
            Save
          </button>
          <button
            type="button"
            className="px-4 py-2 bg-neutral-700 text-white hover:bg-neutral-800"
            onClick={onClose}
          >
            Cancel
          </button>
        </div>
      </div>
    </div>,
    portalTarget
  );
}
