import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import s from './Learn.module.css';

export default function CopyButton({ text, label }) {
  const [status, setStatus] = useState('');
  return (
    <button
      type="button"
      className={s.copy}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setStatus('Copied');
        } catch {
          setStatus('Select the text to copy');
        }
        setTimeout(() => setStatus(''), 2500);
      }}
    >
      {status === 'Copied' ? <Check size={14} /> : <Copy size={14} />}{' '}
      <span aria-live="polite">{status || label}</span>
    </button>
  );
}
