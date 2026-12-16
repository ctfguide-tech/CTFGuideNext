import { useEffect, useRef, useState } from 'react';
import { Dialog } from '@headlessui/react';
import Cropper from 'react-easy-crop';
import { Upload, X } from 'lucide-react';
import styles from '@/components/settingComponents/Settings.module.css';
import { uploadCroppedAsset } from './generalSettingsApi';

export function ImageCropDialog({ banner, username, currentImage, onClose, onSaved }) {
  const fileInput = useRef(null);
  const [source, setSource] = useState(currentImage);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [pixels, setPixels] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const label = banner ? 'banner' : 'profile picture';

  useEffect(() => () => {
    if (source?.startsWith('blob:')) URL.revokeObjectURL(source);
  }, [source]);

  function chooseFile(file) {
    if (!file || saving) return;
    if (!file.type.startsWith('image/')) {
      setError('Choose an image file.');
      return;
    }
    setError('');
    setPixels(null);
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setSource(URL.createObjectURL(file));
  }

  async function save() {
    if (!pixels || saving) return;
    setSaving(true);
    setError('');
    try {
      const url = await uploadCroppedAsset({ source, pixels, username, banner, currentImage });
      if (url) {
        onSaved(url);
        return;
      }
    } catch {
      // Keep the selected file and crop available for retry.
    }
    setError(`Couldn’t update your ${label}. Try again or choose another image.`);
    setSaving(false);
  }

  return (
    <Dialog open onClose={() => !saving && onClose()} className={`${styles.dialog} fixed inset-0 z-50`}>
      <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" aria-hidden="true" />
      <div className="fixed inset-0 overflow-y-auto">
        <div className="flex min-h-full items-center justify-center p-4">
          <Dialog.Panel
            className={`${styles.panel} w-full min-w-0 max-w-lg p-5 sm:p-6`}
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => {
              event.preventDefault();
              chooseFile(event.dataTransfer.files[0]);
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <Dialog.Title className={styles.heading}>Change {label}</Dialog.Title>
              <button type="button" onClick={onClose} disabled={saving} className="rounded-md p-2 hover:bg-white/10" aria-label="Close">
                <X size={18} aria-hidden="true" />
              </button>
            </div>
            <Dialog.Description className={styles.subtitle}>
              {source && 'Drag to reposition or use the slider to zoom. '}
              Drop or choose an image that meets our{' '}
              <a href="/terms-of-service" target="_blank" rel="noopener noreferrer" className="text-blue-300 underline">terms of service</a>.
            </Dialog.Description>
            {source && (
              <>
                <div className={`relative mt-5 overflow-hidden rounded-lg bg-black/40 ${banner ? 'h-48' : 'h-64'}`}>
                  <Cropper
                    key={source}
                    image={source}
                    crop={crop}
                    zoom={zoom}
                    aspect={banner ? 6 : 1}
                    cropShape={banner ? 'rect' : 'round'}
                    onCropChange={setCrop}
                    onZoomChange={setZoom}
                    onCropComplete={(_, area) => setPixels(area)}
                    mediaProps={{
                      onError: () => {
                        setSource('');
                        setPixels(null);
                        setError('Unable to open this image. Choose another file.');
                      },
                    }}
                  />
                </div>
                <label className="mt-4 flex items-center gap-4">
                  Zoom
                  <input
                    className="min-w-0 flex-1 cursor-pointer accent-blue-500"
                    type="range" min="1" max="3" step="0.1"
                    value={zoom} disabled={saving}
                    onChange={(event) => setZoom(Number(event.target.value))}
                  />
                </label>
              </>
            )}
            <input
              type="file"
              ref={fileInput}
              id={banner ? 'bannerImageInput' : 'profileImageInput'}
              aria-label={`Upload ${label}`}
              className="hidden"
              accept="image/*"
              onChange={(event) => {
                chooseFile(event.target.files[0]);
                event.target.value = '';
              }}
            />
            {error && <p role="alert" className={`${styles.error} mt-4`}>{error}</p>}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 max-[359px]:flex-col max-[359px]:items-stretch">
              <button type="button" disabled={saving} className={styles.secondary} onClick={() => fileInput.current.click()}>
                <Upload size={16} aria-hidden="true" /> Choose image
              </button>
              <button
                type="button"
                disabled={!pixels || saving || (source === currentImage && zoom === 1 && !crop.x && !crop.y)}
                className={styles.primary}
                onClick={save}
              >
                {saving ? 'Saving…' : 'Save image'}
              </button>
            </div>
          </Dialog.Panel>
        </div>
      </div>
    </Dialog>
  );
}
