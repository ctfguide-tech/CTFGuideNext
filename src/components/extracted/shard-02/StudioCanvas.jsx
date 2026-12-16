import { ArrowDown, ArrowUp, Braces, CircleDot, GripVertical, Text, Trash2 } from 'lucide-react';
import { Draggable, Droppable } from 'react-beautiful-dnd';
import s from '@/components/create/Studio.module.css';
import css from '@/components/learn/editor/ModuleEditor.module.css';
import { StudioComponentCard } from './StudioComponentCard';
import { BLOCKS } from './StudioEditorConstants';

const icons = { markdown: Text, 'multiple-choice': CircleDot, code: Braces };

function ItemActions({ label, index, count, move, remove }) {
  return <div className={s.toolbar}>
    <button type="button" className={s.icon} disabled={!index} onClick={() => move(index, index - 1)}
      title={'Move ' + label + ' up'} aria-label={'Move ' + label + ' up'}><ArrowUp size={16} aria-hidden/></button>
    <button type="button" className={s.icon} disabled={index === count - 1} onClick={() => move(index, index + 1)}
      title={'Move ' + label + ' down'} aria-label={'Move ' + label + ' down'}><ArrowDown size={16} aria-hidden/></button>
    <button type="button" className={s.icon} disabled={!remove} onClick={remove}
      title={'Delete ' + label} aria-label={'Delete ' + label}><Trash2 size={16} aria-hidden/></button>
  </div>;
}

export function StudioCanvas({ doc, confirm }) {
  const blocks = doc.active.components;
  return <section className={css.canvas} aria-label="Page content">
    <div className={s.row}>
      <label htmlFor="module-page-title" className={s.label}>Page title</label>
      <ItemActions label="page" index={doc.index} count={doc.pages.length} move={doc.movePage}
        remove={doc.pages.length > 1 ? () => confirm('page', doc.deletePage) : undefined} />
    </div>
    <input id="module-page-title" value={doc.active.title} onChange={e => doc.renamePage(e.target.value)}
      placeholder="Enter a page title" />
    <Droppable droppableId="blocks" type="block">
      {provided => <div ref={provided.innerRef} {...provided.droppableProps}>
        {blocks.map((block, index) => <Draggable key={block.id} draggableId={block.id} index={index}>
          {drag => <article ref={drag.innerRef} {...drag.draggableProps} className={css.block}>
            <header className={s.row}>
              <h3 className={css.blockTitle}>
                <span {...drag.dragHandleProps} aria-label={'Reorder block ' + (index + 1)}>
                  <GripVertical size={16} aria-hidden/>
                </span>
                {BLOCKS[block.type]}
              </h3>
              <ItemActions label="block" index={index} count={blocks.length} move={doc.moveBlock}
                remove={() => confirm('block', () => doc.deleteBlock(block.id))}/>
            </header>
            <StudioComponentCard block={block} change={fields => doc.changeBlock(block.id, fields)} />
          </article>}
        </Draggable>)}
        {provided.placeholder}
      </div>}
    </Droppable>
    <div className={css.addBlock}>
      <h3>{blocks.length ? 'Add a block' : 'Add your first block'}</h3>
      <div className={s.actions}>
        {Object.entries(BLOCKS).map(([type, label]) => {
          const Icon = icons[type];
          return <button key={type} type="button" className={s.button} onClick={() => doc.addBlock(type)}>
            <Icon size={17} aria-hidden/>{label}
          </button>;
        })}
      </div>
    </div>
  </section>;
}
