import { AnimatePresence } from 'framer-motion';
import {
  ErrorModal,
  PublishModal,
  StudioContextMenu,
  StudioToast,
} from './StudioFeedbackModals';
import {
  JsonInputModal,
  JsonViewerModal,
  PageTitleModal,
} from './StudioProjectModals';

export function StudioModalsLayer({
  pageModal,
  renameModal,
  jsonViewer,
  loadJsonModal,
  importModal,
  contextMenu,
  publishModal,
  errorState,
  toastState,
}) {
  return (
    <>
      <PageTitleModal
        isOpen={pageModal.isOpen}
        title="Add New Page"
        inputId="studio-new-page-title"
        labelText="New page title"
        placeholder="Enter page title"
        submitLabel="Add Page"
        value={pageModal.value}
        onChange={pageModal.onChange}
        onClose={pageModal.onClose}
        onSubmit={pageModal.onSubmit}
      />

      <PageTitleModal
        isOpen={renameModal.isOpen}
        title="Rename Page"
        inputId="studio-rename-page-title"
        labelText="New page title"
        placeholder="Enter new page title"
        submitLabel="Rename Page"
        value={renameModal.value}
        onChange={renameModal.onChange}
        onClose={renameModal.onClose}
        onSubmit={renameModal.onSubmit}
      />

      <JsonViewerModal
        isOpen={jsonViewer.isOpen}
        components={jsonViewer.components}
        onClose={jsonViewer.onClose}
      />

      <JsonInputModal
        isOpen={loadJsonModal.isOpen}
        title="Load Components from JSON"
        inputId="studio-load-json-input"
        labelText="Component JSON"
        placeholder="Paste your JSON here..."
        submitLabel="Load Components"
        value={loadJsonModal.value}
        error={loadJsonModal.error}
        onChange={loadJsonModal.onChange}
        onClose={loadJsonModal.onClose}
        onSubmit={loadJsonModal.onSubmit}
      />

      <JsonInputModal
        isOpen={importModal.isOpen}
        title="Import Project"
        inputId="studio-import-project-json"
        labelText="Project JSON"
        placeholder="Paste your project JSON here..."
        submitLabel="Import Project"
        value={importModal.value}
        error={importModal.error}
        onChange={importModal.onChange}
        onClose={importModal.onClose}
        onSubmit={importModal.onSubmit}
      />

      <StudioContextMenu
        visible={contextMenu.visible}
        position={contextMenu.position}
        onAddComponent={contextMenu.onAddComponent}
      />

      <PublishModal
        isOpen={publishModal.isOpen}
        lessonTitle={publishModal.lessonTitle}
        authorName={publishModal.authorName}
        isPublishing={publishModal.isPublishing}
        onClose={publishModal.onClose}
        onSubmit={publishModal.onSubmit}
      />

      <ErrorModal
        isOpen={Boolean(errorState.error)}
        onClose={errorState.onClose}
        error={errorState.error}
      />

      <AnimatePresence>
        {toastState.toast && (
          <StudioToast
            message={toastState.toast.message}
            type={toastState.toast.type}
            onClose={toastState.onClose}
          />
        )}
      </AnimatePresence>
    </>
  );
}
