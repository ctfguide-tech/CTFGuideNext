import { Plus, GripVertical } from 'lucide-react';
import { Draggable, Droppable } from 'react-beautiful-dnd';
import s from '@/components/create/Studio.module.css';
import css from '@/components/learn/editor/ModuleEditor.module.css';

export function StudioSidebar({ doc }) {
  return <aside className={css.sidebar} aria-label="Module pages">
    <div className={s.row}>
      <h2>Pages <span className={css.count}>{doc.pages.length}</span></h2>
      <button type="button" className={s.link} onClick={doc.addPage}><Plus size={16} aria-hidden/>Add page</button>
    </div>
    <select aria-label="Current page" className={css.pagePicker} value={doc.active.id}
      onChange={event => doc.selectPage(event.target.value)}>
      {doc.pages.map((page, index) => <option key={page.id} value={page.id}>
        {index + 1}. {page.title || 'Untitled page'}
      </option>)}
    </select>
    <Droppable droppableId="pages" type="page">
      {provided => <div className={css.pages} ref={provided.innerRef} {...provided.droppableProps}>
        {doc.pages.map((page, index) => <Draggable key={page.id} draggableId={page.id} index={index}>
          {drag => <div ref={drag.innerRef} {...drag.draggableProps} className={css.page}
            data-active={page === doc.active}>
            <span {...drag.dragHandleProps} aria-label={'Reorder page ' + (index + 1)}>
              <GripVertical size={16} aria-hidden/>
            </span>
            <button type="button" aria-current={page === doc.active ? 'page' : undefined}
              onClick={() => doc.selectPage(page.id)}>{index + 1}. {page.title || 'Untitled page'}</button>
          </div>}
        </Draggable>)}
        {provided.placeholder}
      </div>}
    </Droppable>
  </aside>;
}
