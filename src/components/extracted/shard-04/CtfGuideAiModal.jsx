import { Fragment } from 'react';
import Link from 'next/link';
import { Dialog, Transition } from '@headlessui/react';

export function CtfGuideAiModal({ open, onClose }) {
  return (
    <Transition.Root show={open} as={Fragment}>
      <Dialog as="div" className="relative z-10" onClose={onClose}>
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-black bg-opacity-75 transition-opacity" aria-hidden="true" />
        </Transition.Child>

        <div className="fixed inset-0 z-10 w-screen overflow-y-auto">
          <div className="flex min-h-full items-end justify-center p-4 text-center sm:items-center sm:p-0">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
              enterTo="opacity-100 translate-y-0 sm:scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 translate-y-0 sm:scale-100"
              leaveTo="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
            >
              <Dialog.Panel className="relative w-full max-w-6xl transform overflow-hidden rounded-lg bg-gradient-to-r from-neutral-900 to-black px-4 text-left shadow-lg shadow-neutral-800 transition-[opacity,transform]">
                <div>
                  <div className="mt-3 w-full sm:mt-5">
                    <Dialog.Title as="h2" className="mt-12 mb-2 text-center text-6xl text-white">
                      Introducing <span className="rainbow_text_animated font-semibold">CTFGuide AI</span>
                    </Dialog.Title>
                    <p className="mb-8 text-center text-2xl text-white">
                      The world&apos;s first <b>AI powered</b> teaching tool for cybersecurity.
                    </p>
                    <iframe
                      width="100%"
                      height="500"
                      src="https://www.youtube-nocookie.com/embed/m0I__kMTziU?si=fI-qPfCgP3LAPAZ0"
                      title="CTFGuide AI introduction video"
                      frameBorder="0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      className="mx-auto mt-4 w-full max-w-4xl rounded-md bg-white/5 shadow-2xl ring-1 ring-white/10"
                      allowFullScreen
                    />
                  </div>
                  <div className="mt-10 mb-10 text-center">
                    <Link
                      href="/groups"
                      className="w-40 cursor-pointer rounded-lg bg-blue-800 px-4 py-2 text-center text-xl font-semibold text-white hover:bg-blue-800/50"
                    >
                      Try the Demo
                    </Link>
                    <button
                      type="button"
                      onClick={() => onClose(false)}
                      className="ml-4 w-40 cursor-pointer px-4 py-2 text-center text-xl text-white"
                    >
                      Maybe later...
                    </button>
                  </div>
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition.Root>
  );
}
