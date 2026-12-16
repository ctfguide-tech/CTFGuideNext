import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';
import { StudioComponentCard } from './StudioComponentCard';

export function StudioCanvas({
  components,
  onContextMenu,
  onDragEnd,
  onUpdateComponent,
  onDeleteComponent,
}) {
  return (
    <div className="ml-72 min-h-screen" onContextMenu={onContextMenu}>
      <DragDropContext onDragEnd={onDragEnd}>
        <Droppable droppableId="components">
          {(provided) => (
            <div
              {...provided.droppableProps}
              ref={provided.innerRef}
              className="min-h-[100px] pt-1"
            >
              {components.map((component, index) => (
                <Draggable
                  key={component.id}
                  draggableId={component.id.toString()}
                  index={index}
                >
                  {(dragProvided) => (
                    <div
                      ref={dragProvided.innerRef}
                      {...dragProvided.draggableProps}
                      className="transition-transform hover:translate-x-1"
                    >
                      <div className="flex items-start">
                        <div
                          {...dragProvided.dragHandleProps}
                          className="mt-6 mr-2 p-2 rounded-lg bg-neutral-800/40 border border-neutral-700/30 cursor-move hover:bg-neutral-700/40 transition-colors"
                        >
                          <i className="fas fa-grip-vertical text-neutral-400" aria-hidden="true" />
                        </div>
                        <div className="flex-1">
                          <StudioComponentCard
                            component={component}
                            onUpdate={onUpdateComponent}
                            onDelete={onDeleteComponent}
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </Draggable>
              ))}
              {provided.placeholder}
            </div>
          )}
        </Droppable>
      </DragDropContext>
    </div>
  );
}
