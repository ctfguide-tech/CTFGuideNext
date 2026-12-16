import { useRef, useState } from 'react';
import { Bold, Code, Heading2, Italic, Link2, Plus, X } from 'lucide-react';
import { MarkdownViewer } from '@/components/MarkdownViewer';
import s from '@/components/create/Studio.module.css';
import css from '@/components/learn/editor/ModuleEditor.module.css';
import { LANGUAGES } from './StudioEditorConstants';

const formatTools = [
  ['Bold', Bold, '**', '**'],
  ['Italic', Italic, '*', '*'],
  ['Heading', Heading2, '## ', ''],
  ['Link', Link2, '[', '](https://)'],
  ['Inline code', Code, '`', '`'],
];

function TextBlock({ block, change }) {
  const input = useRef(null);
  const [preview, setPreview] = useState(false);

  function insert(before, after) {
    const { selectionStart: start, selectionEnd: end, value } = input.current;
    const selection = value.slice(start, end) || 'text';
    change({ content: value.slice(0, start) + before + selection + after + value.slice(end) });
    requestAnimationFrame(() => {
      input.current?.focus();
      input.current?.setSelectionRange(start + before.length, start + before.length + selection.length);
    });
  }

  return <>
    <div className={css.textTools}>
      {!preview && <div className={s.toolbar}>
        {formatTools.map(([label, Icon, before, after]) =>
          <button key={label} type="button" className={s.icon} title={label} aria-label={label}
            onClick={() => insert(before, after)}><Icon size={16} aria-hidden/></button>)}
      </div>}
      <button className={s.link} type="button" onClick={() => setPreview(!preview)}>
        {preview ? 'Edit text' : 'Preview'}
      </button>
    </div>
    {preview ? <div className={css.preview}>
      <MarkdownViewer content={block.content || 'Nothing to preview yet.'} />
    </div> : <textarea ref={input} rows={7} value={block.content} aria-label="Markdown content"
      onChange={e => change({ content: e.target.value })} placeholder="Write your lesson here. Markdown is supported." />}
  </>;
}

function ChoiceBlock({ block, change }) {
  const { options, correctAnswer } = block.config;
  function remove(index) {
    const next = correctAnswer === index ? null : correctAnswer > index ? correctAnswer - 1 : correctAnswer;
    change({ config: { options: options.filter((_, i) => i !== index), correctAnswer: next } });
  }

  return <>
    <label>Question
      <input value={block.content} onChange={e => change({ content: e.target.value })} placeholder="Enter a question" />
    </label>
    <p className={s.sub}>Select the correct answer.</p>
    {options.map((option, index) => <div key={index} className={css.answer}>
      <input type="radio" name={'answer-' + block.id} aria-label={'Mark answer ' + (index + 1) + ' as correct'}
        checked={correctAnswer === index} onChange={() => change({ config: { options, correctAnswer: index } })} />
      <input aria-label={'Answer ' + (index + 1)} placeholder={'Answer ' + (index + 1)} value={option}
        onChange={e => change({ config: {
          correctAnswer, options: options.map((item, i) => i === index ? e.target.value : item),
        } })} />
      <button type="button" className={s.icon} aria-label={'Remove answer ' + (index + 1)}
        onClick={() => remove(index)}><X size={17} aria-hidden/></button>
    </div>)}
    <button type="button" className={s.link} onClick={() => change({ config: {
      correctAnswer, options: [...options, ''],
    } })}><Plus size={16} aria-hidden/>Add answer</button>
  </>;
}

export function StudioComponentCard({ block, change }) {
  if (block.type === 'markdown') return <TextBlock block={block} change={change} />;
  if (block.type === 'multiple-choice') return <ChoiceBlock block={block} change={change} />;
  const { language } = block.config;
  return <>
    <label>Language
      <select value={language} onChange={e => change({ config: { ...block.config, language: e.target.value } })}>
        {!Object.hasOwn(LANGUAGES, language) && <option value={language}>{language}</option>}
        {Object.entries(LANGUAGES).map(([id, name]) => <option key={id} value={id}>{name}</option>)}
      </select>
    </label>
    <textarea className={css.code} aria-label="Code" spellCheck={false} autoCapitalize="off" autoCorrect="off"
      rows={8} value={block.content} onChange={e => change({ content: e.target.value })} />
  </>;
}
