/** Drag-and-drop file picker and selected-file list with inline file editing. */
export default function UploadFilesDropzone({
  uploadType,
  useTemplate,
  uploadedFiles,
  setUploadedFiles,
  onEditUploadedFile,
}) {
  const handleDropFiles = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.dataTransfer?.files?.length > 0) {
      setUploadedFiles([...e.dataTransfer.files]);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const showDropzone = !(useTemplate && uploadedFiles.length > 0 && uploadType === 'dockerfile');

  return (
    <div className="md:col-span-2">
      <span className="block text-sm font-medium text-gray-400 mb-1">
        {uploadType === 'dockerfile'
          ? 'Upload Dockerfile and supporting files'
          : 'Upload archive'}
      </span>
      {showDropzone && (
        <div
          className="flex items-center justify-center w-full"
          onDrop={handleDropFiles}
          onDragOver={handleDragOver}
        >
          <label
            htmlFor="docker-files-input"
            className="flex flex-col w-full h-32 border-2 border-dashed border-neutral-600 hover:border-blue-500 rounded-none p-4 transition-colors cursor-pointer"
          >
            <div className="flex flex-col items-center justify-center h-full text-center">
              <i className="fas fa-cloud-upload-alt text-neutral-500 text-3xl mb-2" aria-hidden="true" />
              <p className="text-neutral-500">
                {uploadedFiles.length > 0
                  ? `Selected ${uploadedFiles.length} file(s)`
                  : 'Click to browse or drag files here'}
              </p>
            </div>
            <input
              id="docker-files-input"
              type="file"
              className="hidden"
              onChange={(e) => setUploadedFiles([...e.target.files])}
              multiple={uploadType === 'dockerfile'}
              required={uploadedFiles.length === 0 && !useTemplate}
            />
          </label>
        </div>
      )}
      {uploadedFiles.length > 0 && (
        <div className="mt-2 bg-neutral-900 rounded-none p-3 border border-neutral-700">
          <p className="text-sm text-gray-400 mb-2">Selected files:</p>
          <ul className="text-sm text-gray-300 space-y-1">
            {uploadedFiles.map((file, index) => (
              <li
                key={`${file.name}-${file.size}-${file.lastModified}`}
                className="flex items-center gap-2"
              >
                <span
                  className={
                    file.name.toLowerCase() === 'dockerfile' ? 'text-blue-400' : 'text-green-400'
                  }
                >
                  <i
                    className={`fas ${
                      file.name.toLowerCase() === 'dockerfile' ? 'fa-file-code' : 'fa-file'
                    } mr-2`}
                    aria-hidden="true"
                  />
                </span>
                <span>{file.name}</span>
                <span className="ml-2 text-xs text-gray-500">
                  ({(file.size / 1024).toFixed(2)} KB)
                </span>
                <button
                  type="button"
                  className="ml-2 px-2 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 text-xs"
                  onClick={(ev) => onEditUploadedFile(index, ev)}
                >
                  Edit
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
