import { useEffect, useRef } from 'react';
import { MarkdownViewer } from '@/components/MarkdownViewer';

export function ProfileBioCard({
  user,
  isOwnBio,
  isBioExpanded,
  setIsBioExpanded,
  currentUsersBio,
  setCurrentUsersBio,
  onBioModified,
  saveRef,
}) {
  const bioRef = useRef(null);
  const toolKitRef = useRef(null);

  useEffect(() => {
    if (!isBioExpanded) {
      return undefined;
    }

    const handleClickOutside = (event) => {
      if (
        bioRef.current &&
        !bioRef.current.contains(event.target) &&
        toolKitRef.current &&
        !toolKitRef.current.contains(event.target) &&
        (!saveRef.current || !saveRef.current.contains(event.target))
      ) {
        onBioModified(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isBioExpanded, onBioModified, saveRef]);

  const insertText = (text) => {
    const textarea = bioRef.current;
    if (!textarea) return;
    const startPos = textarea.selectionStart;
    const endPos = textarea.selectionEnd;
    const newValue =
      textarea.value.substring(0, startPos) +
      text +
      textarea.value.substring(endPos, textarea.value.length);
    setCurrentUsersBio(newValue);
    textarea.focus();
    textarea.selectionEnd = startPos + text.length;
    onBioModified(true);
  };

  const magicSnippet = () => {
    const id = Math.random().toString(36).substring(7);
    insertText(`[Click to run: ${id}](https://ctfguide.com/magic/)`);
  };

  const handleBioChange = (event) => {
    onBioModified(event.target.value !== '');
    setCurrentUsersBio(event.target.value);
  };

  return (
    <div className="col-span-3 border-t-2 border-blue-600">
      <div className="bg-neutral-800 px-4 py-4">
        <div className="mb-2 flex w-full justify-between">
          <div className="flex space-x-2 rounded-md">
            {user && (
              <h2 className="mb-1 text-xl font-bold uppercase text-white">
                ABOUT {user.username}
              </h2>
            )}
          </div>
          {isOwnBio && !isBioExpanded && (
            <button
              type="button"
              aria-label="Edit bio"
              className="pointer-events-none flex flex-col justify-start"
              onClick={() => setIsBioExpanded(true)}
              data-tooltip-id="edit-bio"
              data-tooltip-content="Edit Bio"
              data-tooltip-place="top-end"
            >
              <i
                className="fas fa-edit pointer-events-auto mr-4 mt-2 text-xl text-white hover:text-gray-400"
                aria-hidden="true"
              />
            </button>
          )}
        </div>

        <div className="text-neutral-400" id="bioDiv">
          {isOwnBio ? (
            <div className="w-full cursor-pointer text-left focus:outline-none">
              {isBioExpanded ? (
                <div className="sm:col-span-full">
                  <div className="mt-2 rounded-lg bg-neutral-800 text-white">
                    <div className="mb-2 flex w-full justify-between" ref={toolKitRef}>
                      <div className="flex space-x-2 rounded-md bg-neutral-900">
                        <button
                          type="button"
                          aria-label="Insert bold text"
                          onClick={() => insertText('**Enter bold here**')}
                          className="toolbar-button ml-2 mr-1 pr-2 text-white"
                        >
                          <i className="fas fa-bold text-sm" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          aria-label="Insert italic text"
                          onClick={() => insertText('*Enter italic here*')}
                          className="toolbar-button mr-1 px-2 text-white"
                        >
                          <i className="fas fa-italic text-sm" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          aria-label="Insert heading"
                          onClick={() => insertText('# Enter Heading here')}
                          className="toolbar-button mr-1 px-2 text-white"
                        >
                          <i className="fas fa-heading text-sm" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          aria-label="Insert link"
                          onClick={() => insertText('[Name](url)')}
                          className="toolbar-button mr-1 px-2 text-white"
                        >
                          <i className="fas fa-link text-sm" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          aria-label="Insert code block"
                          onClick={() => insertText('```Enter Code here```')}
                          className="toolbar-button mr-1 px-2 text-white"
                        >
                          <i className="fas fa-code text-sm" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          aria-label="Insert magic terminal command"
                          onClick={magicSnippet}
                          className="toolbar-button mr-1 px-2 text-white"
                        >
                          <i className="fas fa-terminal text-sm" aria-hidden="true" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => setIsBioExpanded(false)}
                        className="toolbar-button mr-1 rounded-md bg-neutral-900 px-2 text-white"
                      >
                        <span className="text-sm italic">Close Editor</span>
                      </button>
                    </div>
                    <label htmlFor="bio" className="sr-only">
                      Profile bio
                    </label>
                    <textarea
                      id="bio"
                      name="bio"
                      rows={4}
                      value={currentUsersBio || ''}
                      onChange={handleBioChange}
                      className="block w-full rounded-md border-0 border-none bg-neutral-700 text-white shadow-sm placeholder:text-slate-400 focus:ring-2 focus:ring-inset focus:ring-blue-500 sm:py-1.5 sm:text-sm sm:leading-6"
                      ref={bioRef}
                      style={{ maxHeight: '200px', overflowY: 'auto' }}
                    />
                  </div>
                </div>
              ) : (
                user && (
                  <div style={{ maxHeight: '200px', overflowY: 'auto' }}>
                    <MarkdownViewer
                      content={currentUsersBio}
                      style={{ maxHeight: '200px', overflowY: 'auto', important: true }}
                    />
                  </div>
                )
              )}
            </div>
          ) : (
            user && (
              <MarkdownViewer
                content={user.bio || 'Nothing to see here...'}
                style={{ maxHeight: '200px', overflowY: 'auto', important: true }}
              />
            )
          )}
        </div>
      </div>
    </div>
  );
}
