import { useEffect, useRef, useState } from 'react';
import { studioApi } from '@/components/create/studioApi';

function validationError(document, submitting) {
  if (!document.title.trim()) return 'Enter a module title.';
  for (const [index, page] of document.pages.entries()) {
    if (!page.title.trim()) return 'Enter a title for page ' + (index + 1) + '.';
    if (!submitting) continue;
    if (!page.components.length || page.components.some(block => !block.content.trim())) {
      return 'Add content to every block on page ' + (index + 1) + ' before submitting.';
    }
    for (const block of page.components) {
      if (block.type !== 'multiple-choice') continue;
      const { options, correctAnswer } = block.config;
      if (options.length < 2 || options.some(option => !option.trim()) || !options[correctAnswer]) {
        return 'Add at least two choices and mark the correct answer on page ' + (index + 1) + '.';
      }
    }
  }
}

export function useStudioApiActions({ lesson, document, onCreated }) {
  const [id, setId] = useState(lesson?.id);
  const [busy, setBusy] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(document);
  const lock = useRef(false);
  const dirty = document !== saved;

  useEffect(() => { setError(''); }, [document]);

  useEffect(() => {
    if (!dirty) return;
    const warn = event => {
      event.preventDefault();
      event.returnValue = true;
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  async function save(submit = false) {
    if (lock.current || submitted) return;
    const invalid = validationError(document, submit);
    if (invalid) {
      setError(invalid);
      return;
    }
    lock.current = true;
    setBusy(true);
    setError('');
    let target = id;
    let sending = false;
    try {
      if (!target || dirty) {
        const { title, description, category, pages } = document;
        const result = await studioApi(target ? '/lessons/' + target : '/lessons', {
          method: target ? 'PUT' : 'POST',
          data: { title: title.trim(), description, category, content: JSON.stringify(pages) },
        });
        if (!Number.isInteger(result?.id) || result.id < 1 || (target && target !== result.id)) {
          throw new Error('Couldn’t confirm that the module was saved.');
        }
        target = result.id;
        setSaved(document);
        if (!id) {
          setId(target);
          onCreated(target);
        }
      }
      if (submit) {
        sending = true;
        const review = await studioApi('/lessons/' + target + '/submit', { method: 'POST' });
        if (review?.status !== 'PENDING_REVIEW') throw new Error('Couldn’t confirm submission.');
        setSubmitted(true);
      }
    } catch (err) {
      setError((sending ? 'Draft saved. Review request failed. ' : '') + err.message);
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  return { id, busy, submitted, error, save, dirty };
}
