import { Dialog } from '@headlessui/react';
import Cropper from 'react-easy-crop';

export function ImageCropDialog({
  open,
  onClose,
  onBackdropClick,
  title,
  descriptionPrefix,
  imageSrc,
  crop,
  setCrop,
  zoom,
  setZoom,
  aspect,
  cropFrameWidth = '300px',
  onCropComplete,
  fileInputId,
  zoomInputId,
  zoomLabel,
  onSave,
  isSaving,
}) {
  return (
    <Dialog
      as="div"
      className="fixed inset-0 z-10 overflow-y-auto"
      onClose={onClose}
      open={open}
    >
      <button
        type="button"
        aria-label={`Close ${title}`}
        onClick={onBackdropClick || onClose}
        className="fixed inset-0 bg-neutral-900 bg-opacity-75 transition-opacity"
      />
      <div className="mt-20 flex min-h-screen items-center justify-center px-4 pt-4 text-center sm:block sm:p-0">
        <div className="relative inline-block w-full max-w-xl transform overflow-hidden border-t-4 border-blue-500 bg-neutral-800 px-10 pb-10 pt-10 text-left align-middle shadow-xl transition-[opacity,transform] sm:my-8 sm:align-middle">
          <h1 className="mt-4 text-xl text-white">{title}</h1>
          <p className="mt-2 pb-8 text-sm text-white">
            {descriptionPrefix}{' '}
            <a
              href="https://ctfguide.com/terms"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-blue-500"
            >
              terms of service
            </a>
            .
          </p>

          {imageSrc && open && (
            <div
              className="mx-auto mt-4"
              style={{
                height: '300px',
                width: cropFrameWidth,
                position: 'relative',
              }}
            >
              <Cropper
                image={imageSrc}
                crop={crop}
                zoom={zoom}
                aspect={aspect}
                onCropChange={setCrop}
                onZoomChange={setZoom}
                onCropComplete={onCropComplete}
              />
            </div>
          )}

          <div className="flex justify-center py-4">
            <label htmlFor={zoomInputId} className="sr-only">
              {zoomLabel}
            </label>
            <input
              id={zoomInputId}
              type="range"
              value={zoom}
              min={1}
              max={3}
              step={0.1}
              onChange={(e) => setZoom(Number(e.target.value))}
              className="w-1/2 cursor-pointer"
            />
          </div>

          <div className="mx-auto mt-6 w-auto text-center text-white">
            <label
              htmlFor={fileInputId}
              className={`cursor-pointer rounded-md bg-neutral-600 px-3 py-2 text-white ${
                imageSrc ? 'cursor-default' : ''
              }`}
            >
              {imageSrc ? 'Choose a different picture' : 'Choose a file'}
            </label>
          </div>

          <div className="mt-4 flex justify-end">
            <button
              type="button"
              onClick={onSave}
              disabled={isSaving}
              className="rounded-md bg-blue-500 px-4 py-2 text-white disabled:opacity-60"
            >
              {isSaving ? 'Saving…' : 'Save'}
            </button>
          </div>
        </div>
      </div>
    </Dialog>
  );
}
