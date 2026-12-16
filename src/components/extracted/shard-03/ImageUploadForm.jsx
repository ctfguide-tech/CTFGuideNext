import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import DockerfileTemplateSection from './DockerfileTemplateSection';
import UploadFilesDropzone from './UploadFilesDropzone';
import {
  DOCKER_TEMPLATES,
  buildImageUploadFormData,
  buildTemplateFiles,
  uploadDockerImageRequest,
} from './computeHelpers';

function showUploadSuccessToast(status) {
  if (status === 'local-only') {
    toast.success(
      <div>
        <p><strong>Image built successfully!</strong></p>
        <p className="text-sm mt-1">
          The image was built but not pushed to the registry. You can still use it locally.
        </p>
        <p className="text-xs mt-2">
          Administrator: Check registry credentials in .env file.
        </p>
      </div>,
      { autoClose: 5000 }
    );
    return;
  }
  toast.success(
    <div>
      <p><strong>Image uploaded successfully!</strong></p>
      <p className="text-sm mt-1">The image was built and pushed to the registry.</p>
    </div>
  );
}

/** Form for building and uploading a custom Docker container image from Dockerfile or template. */
export default function ImageUploadForm({
  uploadedFiles,
  setUploadedFiles,
  onEditUploadedFile,
  onUploadSuccess,
  getUserId,
  getDocketHeaders,
  setError,
}) {
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadType, setUploadType] = useState('dockerfile');
  const [useTemplate, setUseTemplate] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState('basic');
  const [templateContent, setTemplateContent] = useState(DOCKER_TEMPLATES.basic);
  const [editingTemplate, setEditingTemplate] = useState(false);
  const [imageNameInput, setImageNameInput] = useState('');
  const [descriptionInput, setDescriptionInput] = useState('');

  useEffect(() => {
    if (!uploading) return undefined;
    const interval = setInterval(() => {
      setUploadProgress((prev) => (prev >= 95 ? prev : prev + 5));
    }, 500);
    return () => clearInterval(interval);
  }, [uploading]);

  const handleSelectTemplate = (template) => {
    setSelectedTemplate(template);
    setTemplateContent(DOCKER_TEMPLATES[template]);
  };

  const handleApplyTemplate = () => {
    setUploadedFiles(buildTemplateFiles(selectedTemplate, templateContent));
    setEditingTemplate(false);
    toast.success('Template applied successfully! All required files have been generated.');
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (uploading) return;
    if (uploadedFiles.length === 0) {
      setError('Please upload a Dockerfile or archive file.');
      return;
    }

    const { body, error: validationError } = buildImageUploadFormData({
      imageNameInput,
      descriptionInput,
      userId: getUserId(),
      uploadType,
      uploadedFiles,
    });
    if (validationError) {
      setError(validationError);
      return;
    }

    setUploading(true);
    setError(null);

    try {
      const headers = await getDocketHeaders();
      const result = await uploadDockerImageRequest({ headers, body });

      if (!result.ok) {
        setError(result.message);
        toast.error(`Failed to upload: ${result.message}`);
        if (result.message.includes('invalid reference format')) {
          toast.error('Image name format issue. Please contact support with the console logs.');
        }
        return;
      }

      setUploadProgress(0);
      setUploadedFiles([]);
      setImageNameInput('');
      setDescriptionInput('');
      await onUploadSuccess();
      showUploadSuccessToast(result.data?.status);
    } catch (err) {
      const errorMsg = err?.message || 'Unexpected error during upload. Please try again.';
      setError(errorMsg);
      toast.error(`Upload failed: ${errorMsg}`);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="bg-[#1c1c1c]/90 rounded-none p-6 border border-[#2a2a2a] mb-6">
      <h3 className="text-lg font-medium text-white mb-4">Upload Container Image</h3>

      {uploading ? (
        <div className="mb-6">
          <p className="text-white mb-2">Uploading... {uploadProgress}%</p>
          <div className="w-full bg-neutral-800 rounded-none h-2.5">
            <div className="bg-green-600 h-2.5 rounded-none" style={{ width: `${uploadProgress}%` }} />
          </div>
        </div>
      ) : (
        <>
          {uploadType === 'dockerfile' && (
            <DockerfileTemplateSection
              useTemplate={useTemplate}
              onToggleTemplate={() => setUseTemplate((prev) => !prev)}
              selectedTemplate={selectedTemplate}
              onSelectTemplate={handleSelectTemplate}
              templateContent={templateContent}
              onTemplateContentChange={setTemplateContent}
              editingTemplate={editingTemplate}
              onToggleEditTemplate={() => setEditingTemplate((prev) => !prev)}
              onApplyTemplate={handleApplyTemplate}
            />
          )}

          <form onSubmit={handleUpload}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="upload-image-name" className="block text-sm font-medium text-gray-400 mb-1">
                  Image Name
                </label>
                <input
                  id="upload-image-name"
                  type="text"
                  name="name"
                  value={imageNameInput}
                  onChange={(e) => setImageNameInput(e.target.value)}
                  className="w-full bg-neutral-800 border border-neutral-700 rounded-none px-4 py-2 text-white focus:outline-none focus:border-blue-500"
                  placeholder="my-web-challenge"
                  pattern="[a-z0-9][a-z0-9._-]*"
                  title="Image name must be lowercase and can only contain lowercase letters, numbers, dashes, underscores, and periods."
                  required
                />
                <p className="mt-1 text-xs text-gray-500">
                  Use lowercase letters, numbers, dashes, underscores and periods only.
                </p>
              </div>
              <div>
                <label htmlFor="upload-image-port" className="block text-sm font-medium text-gray-400 mb-1">
                  Exposed Port
                </label>
                <input
                  id="upload-image-port"
                  type="text"
                  name="port"
                  defaultValue="80"
                  className="w-full bg-neutral-800 border border-neutral-700 rounded-none px-4 py-2 text-white focus:outline-none focus:border-blue-500"
                  placeholder="80"
                  disabled
                  required
                />
                <p className="mt-1 text-xs text-gray-500">
                  At the moment, only port 80 is supported.
                </p>
              </div>
              <div className="md:col-span-2">
                <label htmlFor="upload-image-description" className="block text-sm font-medium text-gray-400 mb-1">
                  Description
                </label>
                <textarea
                  id="upload-image-description"
                  name="description"
                  value={descriptionInput}
                  onChange={(e) => setDescriptionInput(e.target.value)}
                  className="w-full bg-neutral-800 border border-neutral-700 rounded-none px-4 py-2 text-white focus:outline-none focus:border-blue-500"
                  placeholder="A brief description of your container"
                  rows="2"
                />
              </div>
              <div className="md:col-span-2">
                <span className="block text-sm font-medium text-gray-400 mb-1">Upload Type</span>
                <div className="flex space-x-4">
                  <label htmlFor="upload-type-dockerfile" className="flex items-center space-x-2 cursor-pointer">
                    <input
                      id="upload-type-dockerfile"
                      type="radio"
                      name="uploadType"
                      value="dockerfile"
                      checked={uploadType === 'dockerfile'}
                      onChange={() => setUploadType('dockerfile')}
                      className="form-radio text-blue-500"
                    />
                    <span className="text-gray-300">Dockerfile + Files</span>
                  </label>
                  <label htmlFor="upload-type-archive" className="flex items-center space-x-2 cursor-pointer hidden">
                    <input
                      id="upload-type-archive"
                      type="radio"
                      name="uploadType"
                      value="archive"
                      checked={uploadType === 'archive'}
                      onChange={() => setUploadType('archive')}
                      className="form-radio text-blue-500"
                    />
                    <span className="text-gray-300">Archive (.tar.gz)</span>
                  </label>
                </div>
              </div>
              <UploadFilesDropzone
                uploadType={uploadType}
                useTemplate={useTemplate}
                uploadedFiles={uploadedFiles}
                setUploadedFiles={setUploadedFiles}
                onEditUploadedFile={onEditUploadedFile}
              />
            </div>
            <div className="mt-6 flex justify-end">
              <button
                type="submit"
                className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-none transition-colors duration-200 disabled:opacity-50"
                disabled={uploadedFiles.length === 0 || uploading}
              >
                <i className="fas fa-upload mr-2" aria-hidden="true" />
                Upload Image
              </button>
            </div>
          </form>
        </>
      )}
    </div>
  );
}
