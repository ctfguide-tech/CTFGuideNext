import { useEffect, useState } from 'react';
import request, { fetchJson } from '@/utils/request';

// Both editors persist a small set of values separately from read-only account data.
export function useSettingsForm(path, readValues, didSave) {
  const endpoint = `${process.env.NEXT_PUBLIC_API_URL}/account${path}`;
  const [data, setData] = useState(null);
  const [saved, setSaved] = useState(null);
  const [values, setValues] = useState(null);
  const [status, setStatus] = useState('loading');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      const result = await request(endpoint, 'GET', null, { signal: controller.signal });
      if (controller.signal.aborted) return;
      const initial = readValues(result);
      if (!initial) {
        setStatus('loadError');
        return;
      }
      setData(result);
      setSaved(initial);
      setValues(initial);
      setStatus('ready');
    }
    load();
    return () => controller.abort();
  }, [endpoint, readValues, attempt]);

  const dirty = values && Object.keys(values).some((key) => values[key] !== saved[key]);

  function change(key, value) {
    setValues((current) => ({ ...current, [key]: value }));
    setStatus('ready');
  }

  function discard() {
    setValues(saved);
    setStatus('ready');
  }

  async function save(event) {
    event.preventDefault();
    if (!dirty || status === 'saving') return;
    setStatus('saving');
    try {
      const response = await fetchJson(endpoint, {
        method: 'PUT',
        includeAuth: true,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });
      if (response.status === 401) {
        setStatus('expired');
        return;
      }
      if (response.ok && didSave(response.data)) {
        setSaved(values);
        setStatus('saved');
        return;
      }
    } catch {
      // Leave the draft intact so a failed request can be retried.
    }
    setStatus('saveError');
  }

  return {
    data, values, change, save, status, dirty,
    loading: {
      failed: status === 'loadError',
      retry: () => {
        setStatus('loading');
        setAttempt((n) => n + 1);
      },
    },
    actions: {
      status, dirty, discard,
      error: status === 'expired'
        ? 'Your session has expired. Sign in again to save your changes.'
        : status === 'saveError' ? 'Couldn’t save changes. Please try again.' : '',
    },
  };
}
