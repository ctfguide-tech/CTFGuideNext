import { useRef, useState } from 'react';
import { Bold, Code, Eye, Heading, Italic, Link2, Pencil, Terminal } from 'lucide-react';
import { MarkdownViewer } from '@/components/MarkdownViewer';
import styles from '@/components/settingComponents/Settings.module.css';

const actions = [
  { label: 'Bold', icon: Bold, before: '**', after: '**', hint: 'Bold text' },
  { label: 'Italic', icon: Italic, before: '*', after: '*', hint: 'Italic text' },
  { label: 'Heading', icon: Heading, before: '# ', hint: 'Heading' },
  { label: 'Insert link', icon: Link2, before: '[', after: '](https://)', hint: 'Link text' },
  { label: 'Code block', icon: Code, before: '```\n', after: '\n```', hint: 'Code' },
  { label: 'Insert magic snippet', icon: Terminal, before: '[', after: '](https://ctfguide.com/magic/)' },
];

export function BioEditorField({ value, onChange }) {
  const [preview, setPreview] = useState(false);
  const input = useRef(null);

  function insert({ before, after = '', hint }) {
    const { selectionStart: start, selectionEnd: end } = input.current;
    const selected = value.slice(start, end) || hint || `Click to run: ${Math.random().toString(36).slice(2, 8)}`;
    if ((before.startsWith('#') || before.startsWith('```')) && start && value[start - 1] !== '\n') {
      before = '\n' + before;
    }
    onChange(value.slice(0, start) + before + selected + after + value.slice(end));
    input.current.focus();
    requestAnimationFrame(() => {
      input.current?.setSelectionRange(start + before.length, start + before.length + selected.length);
    });
  }

  return (
    <div className="min-w-0">
      {preview ? <span className={styles.label}>Bio</span> : <label htmlFor="bio" className={styles.label}>Bio</label>}
      <div className={styles.editor}>
        <div className={styles.toolbar}>
          {!preview && actions.map(({ label, icon: Icon, ...format }) => (
            <button key={label} type="button" title={label} aria-label={label} onClick={() => insert(format)}>
              <Icon size={16} aria-hidden="true" />
            </button>
          ))}
          <button
            type="button"
            className="ml-auto"
            aria-label={preview ? 'Edit bio' : 'Preview bio'}
            onClick={() => setPreview(!preview)}
          >
            {preview ? <Pencil size={15} aria-hidden="true" /> : <Eye size={16} aria-hidden="true" />}
            {preview ? 'Edit' : 'Preview'}
          </button>
        </div>
        {preview ? (
          <div aria-label="Bio preview" role="region" className={styles.preview}>
            {value.trim() ? <MarkdownViewer content={value} /> : <p className="text-neutral-400">Your bio is empty.</p>}
          </div>
        ) : (
          <textarea
            id="bio"
            name="bio"
            ref={input}
            rows={3}
            placeholder="Tell the community about yourself…"
            value={value}
            onChange={(event) => onChange(event.target.value)}
          />
        )}
      </div>
    </div>
  );
}
