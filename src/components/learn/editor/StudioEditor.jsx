import React, { useContext, useEffect, useState } from 'react';
import { DragDropContext } from 'react-beautiful-dnd';
import { Context } from '../../../context';
import { downloadProjectJson } from '@/components/extracted/shard-02/StudioEditorConstants';
import { StudioSidebar } from '@/components/extracted/shard-02/StudioSidebar';
import { StudioCanvas } from '@/components/extracted/shard-02/StudioCanvas';
import { StudioModalsLayer } from '@/components/extracted/shard-02/StudioModalsLayer';
import { useStudioApiActions } from '@/components/extracted/shard-02/useStudioApiActions';
import { useStudioDocumentState } from '@/components/extracted/shard-02/useStudioDocumentState';

const StudioEditor = ({ initialLesson = null, onLessonCreated }) => {
  const { username } = useContext(Context);
  const doc = useStudioDocumentState(initialLesson);

  const [showPageModal, setShowPageModal] = useState(false);
  const [newPageTitle, setNewPageTitle] = useState('');
  const [showRenameModal, setShowRenameModal] = useState(false);
  const [pageToRename, setPageToRename] = useState(null);
  const [newTitle, setNewTitle] = useState('');

  const [menuVisible, setMenuVisible] = useState(false);
  const [menuPosition, setMenuPosition] = useState({ x: 0, y: 0 });
  const [showJsonModal, setShowJsonModal] = useState(false);
  const [showLoadJsonModal, setShowLoadJsonModal] = useState(false);
  const [jsonInput, setJsonInput] = useState('');
  const [jsonError, setJsonError] = useState('');
  const [showImportProjectModal, setShowImportProjectModal] = useState(false);
  const [projectJsonInput, setProjectJsonInput] = useState('');
  const [importError, setImportError] = useState('');
  const [showPublishModal, setShowPublishModal] = useState(false);

  const apiActions = useStudioApiActions({
    initialLesson,
    pages: doc.pages,
    username,
    onLessonCreated,
    onPublished: () => setShowPublishModal(false),
  });

  useEffect(() => {
    if (!localStorage.getItem('studioEditorTutorialSeen')) {
      localStorage.setItem('studioEditorTutorialSeen', 'true');
    }
    const handleClickOutside = () => setMenuVisible(false);
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  const handleContextMenu = (e) => {
    e.preventDefault();
    setMenuPosition({ x: e.clientX, y: e.clientY });
    setMenuVisible(true);
  };

  const handleAddComponent = (type) => {
    doc.addComponent(type);
    setMenuVisible(false);
  };

  const handleLoadJson = () => {
    try {
      doc.loadComponentsFromJson(jsonInput);
      setJsonInput('');
      setJsonError('');
      setShowLoadJsonModal(false);
    } catch (err) {
      setJsonError(err.message);
    }
  };

  const handleImportProject = () => {
    try {
      doc.importProjectFromJson(projectJsonInput);
      setProjectJsonInput('');
      setImportError('');
      setShowImportProjectModal(false);
    } catch (err) {
      setImportError(err.message);
    }
  };

  const handleAddPage = () => {
    if (doc.addPage(newPageTitle)) {
      setNewPageTitle('');
      setShowPageModal(false);
    }
  };

  const handleRenameSubmit = () => {
    if (pageToRename && doc.renamePage(pageToRename.id, newTitle)) {
      setShowRenameModal(false);
      setPageToRename(null);
      setNewTitle('');
    }
  };

  const lessonTitle = initialLesson?.title || doc.pages[0]?.title || 'Untitled Lesson';

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-neutral-900 via-neutral-900 to-neutral-950 text-white p-6 relative">
      <DragDropContext onDragEnd={doc.reorderPages}>
        <StudioSidebar
          pages={doc.pages}
          currentPageId={doc.currentPageId}
          isSaving={apiActions.isSaving}
          onSelectPage={doc.setCurrentPageId}
          onOpenNewPageModal={() => setShowPageModal(true)}
          onOpenRenameModal={(page) => {
            setPageToRename(page);
            setNewTitle(page.title);
            setShowRenameModal(true);
          }}
          onDeletePage={doc.deletePage}
          onSaveLesson={apiActions.handleSaveLesson}
          onOpenImportModal={() => setShowImportProjectModal(true)}
          onExportProject={() => downloadProjectJson(doc.pages)}
          onOpenPublishModal={() => setShowPublishModal(true)}
        />
      </DragDropContext>

      <StudioModalsLayer
        pageModal={{
          isOpen: showPageModal,
          value: newPageTitle,
          onChange: setNewPageTitle,
          onClose: () => {
            setNewPageTitle('');
            setShowPageModal(false);
          },
          onSubmit: handleAddPage,
        }}
        renameModal={{
          isOpen: showRenameModal && Boolean(pageToRename),
          value: newTitle,
          onChange: setNewTitle,
          onClose: () => {
            setShowRenameModal(false);
            setPageToRename(null);
            setNewTitle('');
          },
          onSubmit: handleRenameSubmit,
        }}
        jsonViewer={{
          isOpen: showJsonModal,
          components: doc.currentComponents,
          onClose: () => setShowJsonModal(false),
        }}
        loadJsonModal={{
          isOpen: showLoadJsonModal,
          value: jsonInput,
          error: jsonError,
          onChange: setJsonInput,
          onClose: () => setShowLoadJsonModal(false),
          onSubmit: handleLoadJson,
        }}
        importModal={{
          isOpen: showImportProjectModal,
          value: projectJsonInput,
          error: importError,
          onChange: setProjectJsonInput,
          onClose: () => setShowImportProjectModal(false),
          onSubmit: handleImportProject,
        }}
        contextMenu={{
          visible: menuVisible,
          position: menuPosition,
          onAddComponent: handleAddComponent,
        }}
        publishModal={{
          isOpen: showPublishModal,
          lessonTitle,
          authorName: username || 'Anonymous',
          isPublishing: apiActions.isPublishing,
          onClose: () => setShowPublishModal(false),
          onSubmit: apiActions.handlePublishRequest,
        }}
        errorState={{
          error: apiActions.error,
          onClose: apiActions.clearError,
        }}
        toastState={{
          toast: apiActions.toast,
          onClose: apiActions.dismissToast,
        }}
      />

      <StudioCanvas
        components={doc.currentComponents}
        onContextMenu={handleContextMenu}
        onDragEnd={doc.reorderComponents}
        onUpdateComponent={doc.updateComponent}
        onDeleteComponent={doc.deleteComponent}
      />
    </div>
  );
};

export default StudioEditor;
