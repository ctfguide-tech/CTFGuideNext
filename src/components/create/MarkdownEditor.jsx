import { useRef } from 'react';
import { Bold, Italic, Heading2, Code2, Link2, Eye } from 'lucide-react';
import { MarkdownViewer } from '@/components/MarkdownViewer';
import s from './Studio.module.css';

const formats = [
  ['Bold', Bold, '**', 'bold', '**'],
  ['Italic', Italic, '*', 'italic', '*'],
  ['Heading', Heading2, '## ', 'Heading', ''],
  ['Link', Link2, '[', 'link', '](https://)'],
  ['Code block', Code2, '```\n', 'code', '\n```'],
];

export default function MarkdownEditor({
  label,
  value,
  onChange,
  maxLength,
  required,
  children,
}) {
  const field = useRef(null);
  const insert = (prefix, fallback, suffix) => {
    const el = field.current;
    const { selectionStart: start, selectionEnd: end } = el;
    const text = value.slice(start, end) || fallback;
    const next =
      value.slice(0, start) + prefix + text + suffix + value.slice(end);
    if (maxLength && next.length > maxLength) return;
    onChange(next);
    el.focus();
    requestAnimationFrame(() =>
      el.setSelectionRange(
        start + prefix.length,
        start + prefix.length + text.length,
      ),
    );
  };
  return (
    <div className={s.editor}>
      <div>
        <div className={s.editorTitle}>
          <label htmlFor="content">{label}</label>
          <div className={s.toolbar}>
            {formats.map(([name, Icon, ...parts]) => (
              <button
                key={name}
                type="button"
                title={name}
                aria-label={'Insert ' + name.toLowerCase()}
                className={s.icon}
                onClick={() => insert(...parts)}
              >
                <Icon size={17} aria-hidden />
              </button>
            ))}
          </div>
        </div>
        <textarea
          id="content"
          className={s.markdown}
          ref={field}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          maxLength={maxLength}
          required={required}
          placeholder="Write in Markdown…"
        />
        {maxLength && (
          <p className={s.sub}>
            {value.length.toLocaleString('en-US')} /{' '}
            {maxLength.toLocaleString('en-US')} characters
          </p>
        )}
      </div>
      <section className={s.preview} aria-label="Preview">
        <div className={s.editorTitle}>
          <Eye size={17} aria-hidden /> Preview
        </div>
        {children}
        {value ? (
          <MarkdownViewer content={value} />
        ) : (
          !children && (
            <p className={s.sub}>Your formatted text will appear here.</p>
          )
        )}
      </section>
    </div>
  );
}
