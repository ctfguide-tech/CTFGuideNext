export default function WriteupEditorToolbar({
  onInsertText,
  onInsertMagicSnippet,
  onOpenVideoModal,
  hasVideo,
}) {
  return (
    <div className="toolbar py-1">
      <button
        type="button"
        aria-label="Insert bold text"
        onClick={() => onInsertText('**bold**')}
        className="toolbar-button text-white pr-2 mr-1"
      >
        <i className="fas fa-bold" aria-hidden="true" />
      </button>
      <button
        type="button"
        aria-label="Insert italic text"
        onClick={() => onInsertText('*italic*')}
        className="toolbar-button text-white px-2 mr-1"
      >
        <i className="fas fa-italic" aria-hidden="true" />
      </button>
      <button
        type="button"
        aria-label="Insert heading"
        onClick={() => onInsertText('# Heading')}
        className="toolbar-button text-white px-2 mr-1"
      >
        <i className="fas fa-heading" aria-hidden="true" />
      </button>
      <button
        type="button"
        aria-label="Insert link"
        onClick={() => onInsertText('[link](url)')}
        className="toolbar-button text-white px-2 mr-1"
      >
        <i className="fas fa-link" aria-hidden="true" />
      </button>
      <button
        type="button"
        aria-label="Insert code block"
        onClick={() => onInsertText('```Code```')}
        className="toolbar-button text-white px-2 mr-1"
      >
        <i className="fas fa-code" aria-hidden="true" />
      </button>
      <button
        type="button"
        aria-label="Insert magic terminal snippet"
        onClick={onInsertMagicSnippet}
        className="toolbar-button text-white px-2 mr-1"
      >
        <i className="fas fa-terminal" aria-hidden="true" />
      </button>
      <button
        type="button"
        aria-label="Attach YouTube video"
        onClick={onOpenVideoModal}
        className={`bg-red-600 px-4 mr-3 rounded-lg toolbar-button text-white ml-2 ${
          hasVideo ? 'bg-green-600' : ''
        }`}
      >
        <i className="fab fa-youtube" aria-hidden="true" />
      </button>
    </div>
  );
}
