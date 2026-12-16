import { Droppable, Draggable } from 'react-beautiful-dnd';
import { m } from 'framer-motion';

export function StudioSidebar({
  pages,
  currentPageId,
  isSaving,
  onSelectPage,
  onOpenNewPageModal,
  onOpenRenameModal,
  onDeletePage,
  onSaveLesson,
  onOpenImportModal,
  onExportProject,
  onOpenPublishModal,
}) {
  return (
    <div className="fixed left-4 top-32 bottom-4 w-64 z-40 flex flex-col space-y-4">
      {/* Pages Section */}
      <div className="bg-neutral-800/90 rounded-xl border border-neutral-700/50 shadow-lg backdrop-blur-sm p-3 flex-1">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <i className="fas fa-book text-blue-400" aria-hidden="true" />
            <span className="text-sm font-medium text-white">Pages</span>
          </div>
          <m.button
            type="button"
            aria-label="Add new page"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onOpenNewPageModal}
            className="bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 p-1.5 rounded-lg transition-colors text-sm"
          >
            <i className="fas fa-plus" aria-hidden="true" />
          </m.button>
        </div>
        <Droppable droppableId="pages-list">
          {(provided) => (
            <div
              {...provided.droppableProps}
              ref={provided.innerRef}
              className="space-y-1 max-h-[50vh] overflow-y-auto scrollbar-thin scrollbar-thumb-neutral-700/50 scrollbar-track-transparent"
            >
              {pages.map((page, index) => (
                <Draggable key={page.id} draggableId={`page-${page.id}`} index={index}>
                  {(dragProvided, snapshot) => (
                    <m.div
                      ref={dragProvided.innerRef}
                      {...dragProvided.draggableProps}
                      className={`group flex items-center justify-between px-3 py-2 rounded-lg ${
                        currentPageId === page.id
                          ? 'bg-blue-500/20 text-blue-400'
                          : 'hover:bg-white/5 text-white'
                      } ${snapshot.isDragging ? 'ring-2 ring-blue-500/50 shadow-lg !my-0' : 'my-0.5'}`}
                    >
                      <div className="flex items-center space-x-2 flex-1 min-w-0">
                        <span
                          {...dragProvided.dragHandleProps}
                          className="cursor-grab"
                          aria-label={`Reorder ${page.title}`}
                        >
                          <i
                            className="fas fa-grip-vertical text-neutral-500 group-hover:text-neutral-400 transition-colors"
                            aria-hidden="true"
                          />
                        </span>
                        <button
                          type="button"
                          onClick={() => onSelectPage(page.id)}
                          className="text-sm truncate max-w-[120px] text-left flex-1"
                        >
                          {page.title}
                        </button>
                      </div>
                      <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
                        <button
                          type="button"
                          aria-label={`Rename ${page.title}`}
                          onClick={() => onOpenRenameModal(page)}
                          className="p-1 hover:text-blue-400 transition-colors"
                        >
                          <i className="fas fa-pen text-xs" aria-hidden="true" />
                        </button>
                        {pages.length > 1 && (
                          <button
                            type="button"
                            aria-label={`Delete ${page.title}`}
                            onClick={() => {
                              if (window.confirm('Delete this page?')) {
                                onDeletePage(page.id);
                              }
                            }}
                            className="p-1 hover:text-red-400 transition-colors"
                          >
                            <i className="fas fa-trash text-xs" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </m.div>
                  )}
                </Draggable>
              ))}
              {provided.placeholder}
            </div>
          )}
        </Droppable>
      </div>

      {/* Lesson Actions */}
      <div className="bg-neutral-800/90 rounded-xl border border-neutral-700/50 shadow-lg backdrop-blur-sm p-3">
        <div className="flex items-center space-x-2 mb-3">
          <i className="fas fa-sliders-h text-purple-400" aria-hidden="true" />
          <span className="text-sm font-medium text-white">Lesson Actions</span>
        </div>
        <div className="space-y-2">
          <m.button
            type="button"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={onSaveLesson}
            disabled={isSaving}
            className={`w-full px-4 py-2 rounded-lg transition-colors text-sm font-medium flex items-center justify-center space-x-2 ${
              isSaving
                ? 'bg-neutral-700/50 text-neutral-400 cursor-not-allowed'
                : 'bg-green-500/20 hover:bg-green-500/30 text-green-400'
            }`}
          >
            {isSaving ? (
              <>
                <i className="fas fa-circle-notch fa-spin" aria-hidden="true" />
                <span>Saving...</span>
              </>
            ) : (
              <>
                <i className="fas fa-save" aria-hidden="true" />
                <span>Save Lesson</span>
              </>
            )}
          </m.button>

          <m.button
            type="button"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={onOpenImportModal}
            className="w-full bg-orange-500/20 hover:bg-orange-500/30 text-orange-400 px-4 py-2 rounded-lg transition-colors text-sm font-medium flex items-center justify-center space-x-2"
          >
            <i className="fas fa-file-import" aria-hidden="true" />
            <span>Import Project</span>
          </m.button>

          <m.button
            type="button"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={onExportProject}
            className="w-full bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 px-4 py-2 rounded-lg transition-colors text-sm font-medium flex items-center justify-center space-x-2"
          >
            <i className="fas fa-file-export" aria-hidden="true" />
            <span>Export Project</span>
          </m.button>

          <m.button
            type="button"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={onOpenPublishModal}
            className="w-full bg-purple-500/20 hover:bg-purple-500/30 text-purple-400 px-4 py-2 rounded-lg transition-colors text-sm font-medium flex items-center justify-center space-x-2"
          >
            <i className="fas fa-globe" aria-hidden="true" />
            <span>Publish Lesson</span>
          </m.button>
        </div>
      </div>
    </div>
  );
}
