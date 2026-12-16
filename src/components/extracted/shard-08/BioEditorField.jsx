import { useRef } from 'react';
import { MarkdownViewer } from '@/components/MarkdownViewer';

const TOOLBAR_ACTIONS = [
  { id: 'bold', label: 'Insert bold text', iconClass: 'fas fa-bold', snippet: '**Enter bold here**', paddingClass: 'pr-2' },
  { id: 'italic', label: 'Insert italic text', iconClass: 'fas fa-italic', snippet: '*Enter italic here*', paddingClass: 'px-2' },
  { id: 'heading', label: 'Insert heading', iconClass: 'fas fa-heading', snippet: '# Enter Heading here', paddingClass: 'px-2' },
  { id: 'link', label: 'Insert link', iconClass: 'fas fa-link', snippet: '[Name](url)', paddingClass: 'px-2' },
  { id: 'code', label: 'Insert code block', iconClass: 'fas fa-code', snippet: '```Enter Code here```', paddingClass: 'px-2' },
];

export function BioEditorField({ tempBio, setTempBio, showBioPreview, setShowBioPreview }) {
  const bioRef = useRef(null);

  const insertText = (text) => {
    const textarea = bioRef.current;
    if (!textarea) return;
    const startPos = textarea.selectionStart;
    const endPos = textarea.selectionEnd;
    const newValue =
      textarea.value.substring(0, startPos) +
      text +
      textarea.value.substring(endPos, textarea.value.length);
    setTempBio(newValue);
    textarea.focus();
    textarea.selectionEnd = startPos + text.length;
  };

  const insertMagicSnippet = () => {
    const id = Math.random().toString(36).substring(7);
    insertText(`[Click to run: ${id}](https://ctfguide.com/magic/)`);
  };

  return (
    <>
      <div className="sm:col-span-6">
        <label htmlFor="bio" className="text-md block font-medium leading-6 text-white">
          Bio
        </label>
        <div className="mt-2">
          <div className="toolbar flex py-1">
            {TOOLBAR_ACTIONS.map((action) => (
              <button
                key={action.id}
                type="button"
                aria-label={action.label}
                onClick={() => insertText(action.snippet)}
                className={`toolbar-button mr-1 ${action.paddingClass} text-white`}
              >
                <i className={action.iconClass} aria-hidden="true" />
              </button>
            ))}
            <button
              type="button"
              aria-label="Insert magic snippet"
              onClick={insertMagicSnippet}
              className="toolbar-button mr-1 px-2 text-white"
            >
              <i className="fas fa-terminal" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setShowBioPreview((prev) => !prev)}
              className="ml-auto rounded-md px-2 text-sm text-white"
            >
              {showBioPreview ? 'Hide Preview' : 'Preview Bio'}
            </button>
          </div>
          <textarea
            id="bio"
            name="bio"
            rows={4}
            value={tempBio}
            onChange={(e) => setTempBio(e.target.value)}
            className="block w-full rounded-md border-0 border-none bg-neutral-800 text-white shadow-sm placeholder:text-slate-400 focus:ring-2 focus:ring-inset focus:ring-blue-500 sm:py-1.5 sm:text-sm sm:leading-6"
            ref={bioRef}
          />
        </div>
        <p className="text-md mt-3 text-white">
          Brief description for your profile. URLs are hyperlinked.
        </p>
      </div>

      {showBioPreview && (
        <div className="sm:col-span-full">
          <span className="text-md block font-medium leading-6 text-white">
            Bio Preview
          </span>
          <div className="mt-2 rounded-lg bg-neutral-800 p-4 text-white">
            <MarkdownViewer content={tempBio} />
          </div>
        </div>
      )}
    </>
  );
}
