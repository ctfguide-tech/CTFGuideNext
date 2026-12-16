/** Dockerfile starter template picker and inline editor for image uploads. */
export default function DockerfileTemplateSection({
  useTemplate,
  onToggleTemplate,
  selectedTemplate,
  onSelectTemplate,
  templateContent,
  onTemplateContentChange,
  editingTemplate,
  onToggleEditTemplate,
  onApplyTemplate,
}) {
  return (
    <div className="mb-6 bg-neutral-900 rounded-none p-4 border border-neutral-700">
      <div className="flex items-center mb-3">
        <input
          type="checkbox"
          id="useTemplate"
          checked={useTemplate}
          onChange={onToggleTemplate}
          className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-700 rounded-none"
        />
        <label htmlFor="useTemplate" className="ml-2 text-white font-medium">
          Use a Dockerfile template
        </label>
      </div>

      {useTemplate && (
        <div className="mt-3">
          <div className="flex space-x-2 mb-3">
            <button
              type="button"
              onClick={() => onSelectTemplate('basic')}
              className={`px-3 py-1.5 rounded-none text-sm ${
                selectedTemplate === 'basic'
                  ? 'bg-blue-600 text-white'
                  : 'bg-neutral-800 text-gray-300 hover:bg-neutral-700'
              }`}
            >
              Basic
            </button>
            <button
              type="button"
              onClick={() => onSelectTemplate('web')}
              className={`px-3 py-1.5 rounded-none text-sm ${
                selectedTemplate === 'web'
                  ? 'bg-blue-600 text-white'
                  : 'bg-neutral-800 text-gray-300 hover:bg-neutral-700'
              }`}
            >
              Web Server
            </button>
            <button
              type="button"
              onClick={() => onSelectTemplate('ctf')}
              className={`px-3 py-1.5 rounded-none text-sm ${
                selectedTemplate === 'ctf'
                  ? 'bg-blue-600 text-white'
                  : 'bg-neutral-800 text-gray-300 hover:bg-neutral-700'
              }`}
            >
              CTF Challenge
            </button>
          </div>

          {selectedTemplate && (
            <div className="mt-3">
              <div className="flex justify-between mb-2">
                {editingTemplate ? (
                  <label
                    htmlFor="dockerfile-template-editor"
                    className="block text-sm font-medium text-gray-400"
                  >
                    Template Preview
                  </label>
                ) : (
                  <span className="block text-sm font-medium text-gray-400">
                    Template Preview
                  </span>
                )}
                <button
                  type="button"
                  onClick={onToggleEditTemplate}
                  className="text-sm text-blue-500 hover:text-blue-400"
                >
                  {editingTemplate ? 'Preview' : 'Edit'}
                </button>
              </div>

              {!editingTemplate ? (
                <pre className="w-full h-60 bg-neutral-800 border border-neutral-700 rounded-none px-4 py-2 text-white font-mono text-sm overflow-auto">
                  {templateContent}
                </pre>
              ) : (
                <textarea
                  id="dockerfile-template-editor"
                  value={templateContent}
                  onChange={(e) => onTemplateContentChange(e.target.value)}
                  className="w-full h-60 bg-neutral-800 border border-neutral-700 rounded-none px-4 py-2 text-white font-mono text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              )}

              <div className="mt-3 flex flex-col space-y-2">
                <div className="text-sm text-gray-400">
                  <strong>Files to be included:</strong>
                  <ul className="list-disc pl-5 mt-1">
                    <li>Dockerfile</li>
                    {selectedTemplate === 'web' && <li>index.html (Sample web page)</li>}
                    {selectedTemplate === 'ctf' && (
                      <>
                        <li>flag.txt (Sample flag)</li>
                        <li>challenge (Sample vulnerable C program)</li>
                      </>
                    )}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={onApplyTemplate}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-none transition-colors duration-200"
                >
                  Use This Template
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
