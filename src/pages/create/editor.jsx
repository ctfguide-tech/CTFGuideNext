import Head from 'next/head';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { StandardNav } from '@/components/StandardNav';
import { Footer } from '@/components/Footer';
import WriteupPreviewPane from '@/components/extracted/shard-05/WriteupPreviewPane';
import WriteupEditorToolbar from '@/components/extracted/shard-05/WriteupEditorToolbar';
import {
  DeleteWriteupDialog,
  PublishWriteupDialog,
  YoutubeVideoDialog,
} from '@/components/extracted/shard-05/WriteupEditorModals';
import { useWriteupEditor } from '@/components/extracted/shard-05/useWriteupEditor';

function EditorStatusScreen({ iconClass, message }) {
  return (
    <main className="flex items-center justify-center min-h-screen text-center">
      <div className="center text-center mx-auto">
        <div aria-hidden="true">
          <i className={`${iconClass} text-white text-4xl mb-5`} />
        </div>
        <h1 className="text-white text-xl">{message}</h1>
      </div>
    </main>
  );
}

export default function Create() {
  const {
    textareaRef,
    contentPreview,
    setContentPreview,
    title,
    setTitle,
    isLoading,
    isSaving,
    editorFailure,
    publishView,
    setPublishView,
    isPublishSaved,
    isPublished,
    showDeleteModal,
    setShowDeleteModal,
    showVideoModal,
    setShowVideoModal,
    videoLink,
    videoDraft,
    setVideoDraft,
    hasVideo,
    safeYoutubeId,
    insertText,
    magicSnippet,
    handleSave,
    handlePublish,
    handleConfirmDelete,
    handleVideoInsert,
    openVideoModal,
    removeVideo,
  } = useWriteupEditor();

  return (
    <>
      <Head>
        <title>Create - CTFGuide</title>
      </Head>
      <StandardNav />

      {isPublishSaved && (
        <div className="bg-green-600 py-1 text-center text-sm text-white mx-auto w-full">
          <h1 className="px-4 text-lg mx-auto text-left">
            🎉 Congratulations! Your writeup has been published!
          </h1>
        </div>
      )}

      {isLoading && (
        <EditorStatusScreen
          iconClass="fas fa-spinner fa-spin"
          message="Setting up CTFGuide Editor"
        />
      )}

      {editorFailure && (
        <EditorStatusScreen
          iconClass="fas fa-exclamation-circle"
          message="CTFGuide Editor failed to load."
        />
      )}

      {!isLoading && !editorFailure && (
        <main>
          <div className="text-white text-xl px-6 py-4 w-full bg-neutral-800 flex">
            <div>
              <h1>
                CTFGuide Editor{' '}
                <span className="bg-blue-600 px-2 rounded-lg text-sm">BETA</span>
              </h1>
            </div>

            <div className="ml-auto text-sm">
              <button
                type="button"
                onClick={() => setShowDeleteModal(true)}
                className="bg-red-600 px-4 py-1 mr-3 rounded-lg"
              >
                <i className="fas fa-trash fa-fw" aria-hidden="true" /> Delete
              </button>

              <button
                type="button"
                onClick={handleSave}
                className="bg-indigo-600 px-4 py-1 mr-3 rounded-lg"
              >
                <i className="fas fa-save fa-fw" aria-hidden="true" /> Save
              </button>

              {isPublished && (
                <button
                  type="button"
                  onClick={() => setPublishView(true)}
                  className="bg-green-600 px-4 py-1 mr-3 rounded-lg"
                >
                  <i className="fas fa-rocket fa-fw" aria-hidden="true" /> Publish
                </button>
              )}
            </div>
          </div>

          <div className="px-6 mx-auto">
            <div className="flex w-full">
              <div className="w-full">
                <label
                  htmlFor="writeup-title"
                  className="block text-xs font-medium uppercase tracking-wider text-neutral-400 mt-3"
                >
                  Title
                </label>
                <input
                  id="writeup-title"
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  className="px-0 mt-1 bg-transparent border-none w-full text-white text-4xl placeholder-neutral-700 focus:outline-none focus:ring-0 focus:border-transparent focus:shadow-none"
                  placeholder="Enter your title here"
                />
              </div>
              <div className="ml-auto mt-8">
                {!isPublished && (
                  <span className="text-green-400 bg-green-900 rounded-full mr-2">published</span>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-x-10 border-t border-neutral-800">
              <div className="mt-3">
                <WriteupEditorToolbar
                  onInsertText={insertText}
                  onInsertMagicSnippet={magicSnippet}
                  onOpenVideoModal={openVideoModal}
                  hasVideo={hasVideo}
                />

                {hasVideo && (
                  <div className="text-white bg-neutral-900/50 border border-neutral-800/50 rounded-lg p-4 mt-2">
                    <p>Video binded to this writeup.</p>
                    {safeYoutubeId && (
                      <a
                        href={`https://www.youtube.com/watch?v=${safeYoutubeId}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-400"
                      >
                        View on YouTube
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={removeVideo}
                      className="text-red-400 ml-2"
                    >
                      Remove Video
                    </button>
                  </div>
                )}

                <label
                  htmlFor="content"
                  className="block text-xs font-medium uppercase tracking-wider text-neutral-400 mt-2 mb-1"
                >
                  Content
                </label>
                <textarea
                  ref={textareaRef}
                  value={contentPreview}
                  id="content"
                  placeholder="You can use Markdown here!"
                  style={{ height: 'calc(100vh - 200px)' }}
                  className="h-full w-full rounded-lg border-none placeholder-neutral-700 bg-transparent px-5 py-4 text-white focus:outline-none focus:ring-0 focus:border-transparent focus:shadow-none"
                  onChange={(event) => {
                    setContentPreview(event.target.value);
                  }}
                />
              </div>

              <WriteupPreviewPane
                contentPreview={contentPreview}
                hasVideo={hasVideo}
                videoUrl={videoLink}
                title={title}
              />
            </div>
          </div>
        </main>
      )}

      {isSaving && (
        <div className="bg-blue-500 center fixed bottom-6 right-6 rounded-md bg-neutral-800/50 text-sm text-white p-2">
          <i className="fas fa-spinner text-white fa-spin" aria-hidden="true" /> Saving your work…
        </div>
      )}

      <PublishWriteupDialog
        open={publishView}
        onClose={() => setPublishView(false)}
        onPublish={handlePublish}
      />

      <DeleteWriteupDialog
        open={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirmDelete={handleConfirmDelete}
      />

      <YoutubeVideoDialog
        open={showVideoModal}
        onClose={() => setShowVideoModal(false)}
        videoDraft={videoDraft}
        onVideoDraftChange={setVideoDraft}
        onInsertVideo={handleVideoInsert}
      />

      <ToastContainer
        position="bottom-right"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="dark"
      />
      <div className="flex w-full h-full grow basis-0" />
      <Footer />
    </>
  );
}