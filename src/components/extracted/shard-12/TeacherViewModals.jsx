import { Fragment } from 'react';
import { Transition, Dialog } from '@headlessui/react';

export function InviteStudentModal({
  open,
  onClose,
  inviteEmail,
  onInviteEmailChange,
  inviteLink,
  message,
  color,
  onInvite,
}) {
  return (
    <Transition.Root show={open} as={Fragment}>
      <Dialog as="div" className="fixed inset-0 z-10 overflow-y-auto" onClose={onClose}>
        <div className="flex min-h-screen items-center justify-center px-4">
          <Transition.Child
            as={Fragment}
            enter="ease-out duration-300"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="ease-in duration-200"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <Dialog.Overlay className="fixed inset-0 bg-black/75 transition-opacity" />
          </Transition.Child>

          <Transition.Child
            as={Fragment}
            enter="ease-out duration-300"
            enterFrom="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
            enterTo="opacity-100 translate-y-0 sm:scale-100"
            leave="ease-in duration-200"
            leaveFrom="opacity-100 translate-y-0 sm:scale-100"
            leaveTo="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
          >
            <div className="relative transform overflow-hidden rounded-xl bg-neutral-900 border border-neutral-800 px-8 pt-5 pb-4 text-left shadow-xl transition-[opacity,transform] sm:w-full sm:max-w-lg">
              <div className="absolute right-4 top-4">
                <button
                  type="button"
                  aria-label="Close invite modal"
                  onClick={onClose}
                  className="text-neutral-400 hover:text-white transition-colors"
                >
                  <i className="fas fa-times" aria-hidden="true" />
                </button>
              </div>

              <div className="text-center">
                <div className="mx-auto w-12 h-12 bg-blue-500/10 rounded-full flex items-center justify-center mb-4">
                  <i className="fas fa-user-plus text-blue-500 text-xl" aria-hidden="true" />
                </div>
                <Dialog.Title as="h3" className="text-2xl font-semibold text-white mb-2">
                  Invite Student
                </Dialog.Title>
                <p className="text-neutral-400 text-sm mb-6">
                  Enter the student&apos;s email address to generate an invite link
                </p>
              </div>

              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="invite-student-email"
                    className="block text-sm font-medium text-neutral-300 mb-1"
                  >
                    Student Email
                  </label>
                  <input
                    id="invite-student-email"
                    type="email"
                    value={inviteEmail}
                    onChange={(e) => onInviteEmailChange(e.target.value)}
                    placeholder="student@school.edu"
                    className="w-full px-4 py-2.5 rounded-lg bg-neutral-800 text-white placeholder-neutral-400 border border-neutral-700 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-colors"
                  />
                </div>

                {inviteLink && (
                  <div
                    className={`p-4 rounded-lg ${
                      color === 'lightgreen'
                        ? 'bg-green-500/10 border border-green-500/20'
                        : 'bg-red-500/10 border border-red-500/20'
                    }`}
                  >
                    <p className="text-sm font-medium mb-1 text-white">{message}</p>
                    <p className="text-sm text-neutral-300 break-all">{inviteLink}</p>
                  </div>
                )}

                <div className="flex justify-end space-x-3">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2 rounded-lg border border-neutral-700 text-white hover:bg-neutral-800 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={onInvite}
                    className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors"
                  >
                    Generate Link
                  </button>
                </div>
              </div>
            </div>
          </Transition.Child>
        </div>
      </Dialog>
    </Transition.Root>
  );
}

export function CreatePostModal({
  open,
  onClose,
  postContent,
  onPostContentChange,
  onCreatePost,
}) {
  return (
    <Transition.Root show={open} as={Fragment}>
      <Dialog as="div" className="fixed inset-0 z-10 overflow-y-auto" onClose={onClose}>
        <div className="flex min-h-screen items-center justify-center px-4">
          <Transition.Child
            as={Fragment}
            enter="ease-out duration-300"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="ease-in duration-200"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <Dialog.Overlay className="fixed inset-0 bg-black/75 transition-opacity" />
          </Transition.Child>

          <Transition.Child
            as={Fragment}
            enter="ease-out duration-300"
            enterFrom="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
            enterTo="opacity-100 translate-y-0 sm:scale-100"
            leave="ease-in duration-200"
            leaveFrom="opacity-100 translate-y-0 sm:scale-100"
            leaveTo="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
          >
            <div className="relative transform overflow-hidden rounded-xl bg-neutral-900 border border-neutral-800 px-8 pt-5 pb-4 text-left shadow-xl transition-[opacity,transform] sm:w-full sm:max-w-lg">
              <div className="absolute right-4 top-4">
                <button
                  type="button"
                  aria-label="Close post modal"
                  onClick={onClose}
                  className="text-neutral-400 hover:text-white transition-colors"
                >
                  <i className="fas fa-times" aria-hidden="true" />
                </button>
              </div>

              <div className="text-center">
                <div className="mx-auto w-12 h-12 bg-blue-500/10 rounded-full flex items-center justify-center mb-4">
                  <i className="fas fa-bullhorn text-blue-500 text-xl" aria-hidden="true" />
                </div>
                <Dialog.Title as="h3" className="text-2xl font-semibold text-white mb-2">
                  Create New Post
                </Dialog.Title>
                <p className="text-neutral-400 text-sm mb-6">
                  Share an announcement with your class
                </p>
              </div>

              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="teacher-post-content"
                    className="block text-sm font-medium text-neutral-300 mb-1"
                  >
                    Announcement
                  </label>
                  <textarea
                    id="teacher-post-content"
                    value={postContent}
                    onChange={(e) => onPostContentChange(e.target.value)}
                    placeholder="Write your announcement here..."
                    rows={4}
                    className="w-full px-4 py-2.5 rounded-lg bg-neutral-800 text-white placeholder-neutral-400 border border-neutral-700 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-colors"
                  />
                </div>

                <div className="flex justify-end space-x-3">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2 rounded-lg border border-neutral-700 text-white hover:bg-neutral-800 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={onCreatePost}
                    className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors"
                  >
                    Post Announcement
                  </button>
                </div>
              </div>
            </div>
          </Transition.Child>
        </div>
      </Dialog>
    </Transition.Root>
  );
}
