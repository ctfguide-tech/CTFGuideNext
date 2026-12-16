import { Fragment } from 'react';
import { Dialog, Transition } from '@headlessui/react';
import { extractSafeYoutubeId } from '@/utils/formatters';

export function CreatorModeConfirmDialog({
  open,
  onClose,
  title,
  description,
  confirmLabel,
  confirmClassName,
  onConfirm,
}) {
  return (
    <Transition appear show={open} as={Fragment}>
      <Dialog as="div" className="relative z-50" onClose={onClose}>
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm" />
        </Transition.Child>

        <div className="fixed inset-0 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4 text-center">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 scale-95"
              enterTo="opacity-100 scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 scale-100"
              leaveTo="opacity-0 scale-95"
            >
              <Dialog.Panel className="w-full max-w-md transform overflow-hidden rounded-2xl bg-[#161616] border border-[#232323] p-6 text-left align-middle shadow-xl transition-[opacity,transform]">
                <Dialog.Title as="h3" className="text-lg font-medium leading-6 text-white">
                  {title}
                </Dialog.Title>
                <div className="mt-2">
                  <p className="text-sm text-neutral-400">{description}</p>
                </div>

                <div className="mt-4 flex space-x-3">
                  <button type="button" className={confirmClassName} onClick={onConfirm}>
                    {confirmLabel}
                  </button>
                  <button
                    type="button"
                    className="inline-flex justify-center rounded-lg border border-[#232323] bg-[#1c1c1c] px-4 py-2 text-sm font-medium text-neutral-400 hover:bg-[#232323] focus:outline-none"
                    onClick={onClose}
                  >
                    Cancel
                  </button>
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
}

export function TutorialVideoDialog({ open, onClose, title, videoId }) {
  const safeVideoId = extractSafeYoutubeId(videoId);

  return (
    <Transition appear show={open} as={Fragment}>
      <Dialog as="div" className="relative z-50" onClose={onClose}>
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-black/75 backdrop-blur-sm" />
        </Transition.Child>

        <div className="fixed inset-0 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4 text-center">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 scale-95"
              enterTo="opacity-100 scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 scale-100"
              leaveTo="opacity-0 scale-95"
            >
              <Dialog.Panel className="w-full max-w-4xl transform overflow-hidden rounded-2xl bg-[#161616] border border-[#232323] p-6 text-left align-middle shadow-xl transition-[opacity,transform]">
                <div className="flex justify-between items-center mb-4">
                  <Dialog.Title as="h3" className="text-lg font-medium text-white">
                    {title}
                  </Dialog.Title>
                  <button
                    type="button"
                    aria-label="Close video modal"
                    onClick={onClose}
                    className="text-neutral-400 hover:text-white transition-colors"
                  >
                    <i className="fas fa-times" aria-hidden="true" />
                  </button>
                </div>

                <div className="relative aspect-video w-full">
                  {safeVideoId ? (
                    <iframe
                      title={title ? `${title} tutorial video` : 'Tutorial video'}
                      className="absolute inset-0 w-full h-full rounded-lg"
                      src={`https://www.youtube.com/embed/${safeVideoId}?autoplay=1`}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center rounded-lg bg-[#1c1c1c] text-neutral-400">
                      Tutorial video unavailable.
                    </div>
                  )}
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
}
