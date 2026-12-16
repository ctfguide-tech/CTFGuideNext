import { useState } from 'react';
import { PlusIcon, TrashIcon } from '@heroicons/react/24/outline';
import { toast } from 'react-toastify';
import ImageUploadForm from './ImageUploadForm';
import { filterImages, getImageDisplayMeta } from './computeHelpers';

const IMAGES_PER_PAGE = 6;

function ImageCard({ image, isExpanded, onToggleExpand, onDeployImage }) {
  const { uniqueKey, imageName, rows } = getImageDisplayMeta(image);

  return (
    <div
      className={`relative bg-neutral-700/20 hover:bg-neutral-800 shadow-lg p-5 transition-colors hover:shadow-xl ${
        isExpanded ? 'border-t-4 border-blue-500 bg-neutral-800' : ''
      }`}
    >
      <button
        type="button"
        aria-label={`Toggle options for ${imageName || 'image'}`}
        aria-expanded={isExpanded}
        onClick={() => onToggleExpand(isExpanded ? null : uniqueKey)}
        className="absolute inset-0 z-0 cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
      <div className="relative z-10 pointer-events-none flex flex-col gap-2">
        <div className="flex items-center gap-3 mb-2">
          <i className="fas fa-cube text-blue-500" aria-hidden="true" />
          <h3 className="text-xl font-bold text-white truncate max-w-xs" title={imageName}>
            {imageName}
          </h3>
        </div>
        <div className="grid grid-cols-1 gap-y-1 text-xs text-gray-400 mt-2">
          {rows.map((row) => (
            <div key={row.key}>
              <span className="font-semibold text-gray-300">{row.label}:</span>{' '}
              <span className={row.breakAll ? 'break-all' : undefined}>{row.value}</span>
            </div>
          ))}
        </div>
      </div>

      {isExpanded && (
        <div className="relative z-10 pointer-events-auto flex gap-2 mt-3">
          <button
            type="button"
            onClick={() => onDeployImage(image)}
            className="w-full px-5 py-2 border border-blue-600 hover:border-blue-700 text-blue-600 font-semibold shadow-md transition-colors flex items-center justify-center"
          >
            <PlusIcon className="w-5 h-5 mr-2" aria-hidden="true" />
            Deploy as Container
          </button>
          <button
            type="button"
            onClick={() => toast.info('Image deletion is not yet available.')}
            className="w-full px-5 py-2 border border-red-600 hover:border-red-700 text-red-600 font-semibold shadow-md transition-colors flex items-center justify-center"
          >
            <TrashIcon className="w-5 h-5 mr-2" aria-hidden="true" />
            Destroy Image
          </button>
        </div>
      )}
    </div>
  );
}

/** Section displaying user Docker images with search, upload form, and pagination. */
export default function ImagesSection({
  userImages,
  uploadedFiles,
  setUploadedFiles,
  onEditUploadedFile,
  onUploadSuccess,
  onOpenDeployModal,
  getUserId,
  getDocketHeaders,
  setError,
}) {
  const [showUploadForm, setShowUploadForm] = useState(false);
  const [expandedImageId, setExpandedImageId] = useState(null);
  const [imageSearch, setImageSearch] = useState('');
  const [imageTagFilter, setImageTagFilter] = useState('');
  const [imagePage, setImagePage] = useState(1);

  const filteredImages = filterImages(userImages, imageSearch, imageTagFilter);
  const totalPages = Math.ceil(filteredImages.length / IMAGES_PER_PAGE);
  const paginatedImages = filteredImages.slice(
    (imagePage - 1) * IMAGES_PER_PAGE,
    imagePage * IMAGES_PER_PAGE
  );

  const handleUploadSuccess = async () => {
    setShowUploadForm(false);
    await onUploadSuccess();
  };

  return (
    <div className="bg-[#161616]/80 backdrop-blur-xl rounded-none border border-[#232323] shadow-2xl p-8 mb-8 transition-colors duration-300 hover:border-[#2a2a2a]">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-semibold text-white mb-6 flex items-center">
          <i className="fas fa-cubes mr-3 text-blue-500" aria-hidden="true" />
          Your Container Images
        </h2>

        <div className="flex space-x-4">
          <button
            type="button"
            onClick={() => setShowUploadForm((prev) => !prev)}
            className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-none transition-colors duration-200 flex items-center"
          >
            <i
              className={`fas ${showUploadForm ? 'fa-minus' : 'fa-upload'} mr-2`}
              aria-hidden="true"
            />
            {showUploadForm ? 'Cancel' : 'Upload Image'}
          </button>
        </div>
      </div>

      <div className="flex flex-col md:flex-row md:items-end md:gap-6 gap-3 mb-8 w-full">
        <div className="flex-1">
          <label htmlFor="image-search" className="block text-xs font-medium text-gray-400 mb-1">
            Search by Name
          </label>
          <input
            id="image-search"
            type="text"
            placeholder="e.g. ubuntu"
            className="bg-neutral-800 border border-neutral-700 px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500 w-full"
            value={imageSearch}
            onChange={(e) => {
              setImageSearch(e.target.value);
              setImagePage(1);
            }}
          />
        </div>
        <div className="flex-1">
          <label
            htmlFor="image-tag-filter"
            className="block text-xs font-medium text-gray-400 mb-1"
          >
            Filter by Tag
          </label>
          <input
            id="image-tag-filter"
            type="text"
            placeholder="e.g. latest"
            className="bg-neutral-800 border border-neutral-700 px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500 w-full"
            value={imageTagFilter}
            onChange={(e) => {
              setImageTagFilter(e.target.value);
              setImagePage(1);
            }}
          />
        </div>
      </div>

      {showUploadForm && (
        <ImageUploadForm
          uploadedFiles={uploadedFiles}
          setUploadedFiles={setUploadedFiles}
          onEditUploadedFile={onEditUploadedFile}
          onUploadSuccess={handleUploadSuccess}
          getUserId={getUserId}
          getDocketHeaders={getDocketHeaders}
          setError={setError}
        />
      )}

      <div className="grid grid-cols-2 gap-6">
        {paginatedImages.map((image) => {
          const { uniqueKey } = getImageDisplayMeta(image);
          return (
            <ImageCard
              key={uniqueKey}
              image={image}
              isExpanded={expandedImageId === uniqueKey}
              onToggleExpand={setExpandedImageId}
              onDeployImage={onOpenDeployModal}
            />
          );
        })}
      </div>

      {totalPages > 1 && (
        <div className="flex justify-end mt-10 items-center gap-4 mb-6">
          <button
            type="button"
            onClick={() => setImagePage((p) => Math.max(1, p - 1))}
            disabled={imagePage === 1}
            className="px-4 py-2 bg-neutral-800 border border-neutral-700 text-white disabled:opacity-50 hover:bg-neutral-700"
          >
            Prev
          </button>
          <span className="text-sm text-gray-300">
            Page <span className="font-semibold text-white">{imagePage}</span> of{' '}
            <span className="font-semibold text-white">{totalPages}</span>
          </span>
          <button
            type="button"
            onClick={() => setImagePage((p) => Math.min(totalPages, p + 1))}
            disabled={imagePage === totalPages}
            className="px-4 py-2 bg-neutral-800 border border-neutral-700 text-white disabled:opacity-50 hover:bg-neutral-700"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
