import { useEffect, useState } from 'react';
import { DragDropContext } from 'react-beautiful-dnd';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { ArrowUpRight, Download, Upload } from 'lucide-react';
import { StudioDialog } from '@/components/create/StudioLayout';
import { CATEGORIES, downloadProjectJson } from '@/components/extracted/shard-02/StudioEditorConstants';
import { StudioSidebar } from '@/components/extracted/shard-02/StudioSidebar';
import { StudioCanvas } from '@/components/extracted/shard-02/StudioCanvas';
import { ImportModuleDialog } from '@/components/extracted/shard-02/StudioProjectModals';
import { useStudioApiActions } from '@/components/extracted/shard-02/useStudioApiActions';
import { useStudioDocumentState } from '@/components/extracted/shard-02/useStudioDocumentState';
import s from '@/components/create/Studio.module.css';
import css from './ModuleEditor.module.css';

export default function StudioEditor({ initial, lesson, startImport, onCreated }) {
  const router = useRouter();
  const doc = useStudioDocumentState(initial);
  const { title, description, category } = doc.document;
  const api = useStudioApiActions({ lesson, document: doc.document, onCreated });
  const [showImport, setShowImport] = useState(startImport);
  const [dialog, setDialog] = useState(null);

  // Same-origin Next.js links bypass the browser's beforeunload prompt.
  useEffect(() => {
    if (!api.dirty) return;
    function intercept(event) {
      if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target.closest('a[href]');
      if (!link || link.target === '_blank' || link.hasAttribute('download') || link.origin !== location.origin) return;
      if (link.pathname === location.pathname && link.search === location.search) return;
      event.preventDefault();
      if (api.busy) return;
      setDialog({ title: 'Discard changes?', message: 'Your unsaved edits will be lost.',
        label: 'Discard changes', action: () => router.push(link.pathname + link.search + link.hash) });
    }
    document.addEventListener('click', intercept, true);
    return () => document.removeEventListener('click', intercept, true);
  }, [api.dirty, api.busy, router]);

  function reorder({ source, destination, type }) {
    if (!destination || api.busy) return;
    const move = type === 'page' ? doc.movePage : doc.moveBlock;
    move(source.index, destination.index);
  }

  function confirmDelete(kind, action) {
    setDialog({ title: 'Delete ' + kind + '?', message: 'This will remove the ' + kind + ' and its content.',
      label: 'Delete ' + kind, action });
  }

  if (api.submitted) return <section className={s.heading}>
    <div>
      <h1>{title}</h1>
      <p className={s.sub} role="status">Submitted for review. You can check its status in Creator Studio.</p>
    </div>
    <div className={s.actions}>
      <Link className={s.button} href={'/learn/' + api.id}>View module</Link>
      <Link className={s.primary} href="/create?tab=modules">Back to modules</Link>
    </div>
  </section>;

  const status = api.busy ? 'Saving…' : api.dirty ? 'Unsaved changes' : !api.id ? 'Not saved yet' :
    lesson?.status === 'REJECTED' && doc.document === initial ? 'Changes requested' : 'Draft saved';

  return <>
    <div className={s.heading} id="module-actions">
      <div>
        <h1>{api.id ? 'Module editor' : 'New module'}</h1>
        <p className={s.sub} role="status">{status}</p>
      </div>
      <div className={s.actions}>
        <button className={s.button} disabled={api.busy || (api.id && !api.dirty)} onClick={() => api.save()}>
          Save draft
        </button>
        <button className={s.primary} disabled={api.busy} onClick={() => setDialog({
          title: 'Submit for review?', message: 'We’ll save your latest changes. Editing will pause while the module is in review.',
          label: 'Submit module', action: () => api.save(true), submit: true,
        })}>Submit for review</button>
      </div>
    </div>
    {api.error && <p className={s.error} role="alert">{api.error}</p>}
    <fieldset className={css.workspace} disabled={api.busy} aria-label="Module editor">
      <section className={s.panel}>
        <div className={s.row}>
          <h2>Module details</h2>
          <div className={css.fileActions}>
            {api.id ? <Link className={s.link} target="_blank" rel="noopener" href={'/learn/' + api.id}>
              Preview saved draft <ArrowUpRight size={15} aria-hidden/>
            </Link> : <button type="button" className={s.link} onClick={() => setShowImport(true)}>
              <Upload size={15} aria-hidden/>Import JSON
            </button>}
            <button type="button" className={s.link} onClick={() => downloadProjectJson(doc.document)}>
              <Download size={15} aria-hidden/>Export
            </button>
          </div>
        </div>
        <div className={css.details}>
          <label>Module title
            <input value={title} placeholder="Give your module a title" onChange={e => doc.change({ title: e.target.value })}/>
          </label>
          <label>Category
            <select value={category} onChange={e => doc.change({ category: e.target.value })}>
              {!Object.hasOwn(CATEGORIES, category) && <option value={category}>{category}</option>}
              {Object.entries(CATEGORIES).map(([key, name]) => <option key={key} value={key}>{name}</option>)}
            </select>
          </label>
          <label>Description <span className={css.optional}>(optional)</span>
            <textarea rows={2} value={description} placeholder="What will learners be able to do?"
              onChange={e => doc.change({ description: e.target.value })} />
          </label>
        </div>
      </section>
      <div className={css.editor}>
        <DragDropContext onDragEnd={reorder}>
          <StudioSidebar doc={doc}/>
          <StudioCanvas doc={doc} confirm={confirmDelete}/>
        </DragDropContext>
      </div>
      {doc.active.components.length > 0 && <div className={s.actions + ' ' + s.submit}>
        <a className={s.link} href="#module-actions">Back to top</a>
        <button type="button" className={s.button} disabled={api.busy || (api.id && !api.dirty)}
          onClick={() => api.save()}>Save draft</button>
      </div>}
      {doc.active.components.length > 0 && api.error && <p className={s.error}>{api.error}</p>}
    </fieldset>
    {showImport && <ImportModuleDialog close={() => setShowImport(false)} dirty={api.dirty}
      replace={doc.replaceDocument}/>}
    {dialog && <StudioDialog title={dialog.title} close={() => setDialog(null)}>
      <p>{dialog.message}</p>
      <div className={s.actions}>
        <button type="button" className={s.button} onClick={() => setDialog(null)}>Cancel</button>
        <button type="button" className={dialog.submit ? s.primary : s.danger} onClick={() => {
          setDialog(null);
          dialog.action();
        }}>{dialog.label}</button>
      </div>
    </StudioDialog>}
  </>;
}
