import { useState } from 'react';
import { StudioDialog } from '@/components/create/StudioLayout';
import s from '@/components/create/Studio.module.css';
import { readModule } from './StudioEditorConstants';

export function ImportModuleDialog({ replace, dirty, close }) {
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function openFile(file) {
    if (!file || busy) return;
    setBusy(true);
    setError('');
    try {
      const json = await file.text();
      setText(json);
    } catch {
      setError('Couldn’t read this file. Choose another file or paste its contents below.');
    } finally {
      setBusy(false);
    }
  }

  function importDocument(event) {
    event.preventDefault();
    try {
      replace(readModule(text));
      close();
    } catch (err) {
      setError(err.message);
    }
  }

  return <StudioDialog title="Import module" close={close} busy={busy}>
    <form onSubmit={importDocument} onDragOver={event => event.preventDefault()}
      onDrop={event => { event.preventDefault(); openFile(event.dataTransfer.files[0]); }}>
      <p>{dirty ? 'Importing will replace the unsaved pages in this editor.' :
        'Choose an exported module or paste its JSON. You’ll start a new draft.'}</p>
      <label>Module file
        <input type="file" disabled={busy} accept=".json,application/json"
          onChange={event => openFile(event.target.files[0])} />
      </label>
      <label>Module JSON
        <textarea rows={6} spellCheck={false} disabled={busy} value={text}
          className="mt-2 font-mono" onChange={event => { setText(event.target.value); setError(''); }}/>
      </label>
      {error && <p className={s.error} role="alert">{error}</p>}
      <div className={s.actions}>
        <button type="button" className={s.button} onClick={close} disabled={busy}>Cancel</button>
        <button className={s.primary} disabled={busy || !text.trim()}>{busy ? 'Reading…' : 'Import'}</button>
      </div>
    </form>
  </StudioDialog>;
}
