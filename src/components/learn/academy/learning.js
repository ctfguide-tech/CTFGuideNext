import { useContext, useEffect, useState } from 'react';
import { Context } from '@/context';
import { fetchJson } from '@/utils/request';

export const pathUrl = (path) => '/learn/paths/' + path.id;
export const lessonUrl = (lesson) => '/learn/lessons/' + lesson.id;
export const allLessons = (path) =>
  path.modules.flatMap((unit) => unit.lessons);
export const minutes = (lessons) =>
  lessons.reduce((sum, item) => sum + item.minutes, 0);
export function duration(items) {
  const time = minutes(items);
  if (time < 60) return time + ' min';
  return (
    Math.floor(time / 60) + 'h' + (time % 60 ? ' ' + (time % 60) + 'm' : '')
  );
}

export function progress(path, catalog) {
  const lessons = allLessons(path);
  const done = lessons.filter((lesson) =>
    catalog.completed.includes(lesson.id),
  ).length;
  const available = path.modules.filter(
    (unit) => !unit.premium || catalog.isPremium,
  );
  const next = available
    .flatMap((unit) => unit.lessons)
    .find((lesson) => !catalog.completed.includes(lesson.id));
  return {
    done,
    total: lessons.length,
    next,
    finished: done === lessons.length,
  };
}

export function useResource(endpoint, guest = false) {
  const [retry, setRetry] = useState(0);
  const [result, setResult] = useState(null);
  useEffect(() => {
    if (!endpoint) return;
    const abort = new AbortController();
    const key = { endpoint, retry };
    fetchJson(process.env.NEXT_PUBLIC_API_URL + endpoint, {
      includeAuth: !guest,
      signal: abort.signal,
      cache: 'no-store',
    })
      .then(({ ok, data, status }) => {
        if (!abort.signal.aborted)
          setResult({
            ...key,
            data: ok && data,
            error: ok && data ? null : status || 500,
          });
      })
      .catch(() => {
        if (!abort.signal.aborted) setResult({ ...key, error: 500 });
      });
    return () => abort.abort();
  }, [endpoint, retry, guest]);
  const active = result?.endpoint === endpoint && result?.retry === retry;
  return {
    data: active ? result.data : null,
    error: active ? result.error : null,
    reload: () => setRetry((n) => n + 1),
  };
}

export function useCatalog() {
  const { username, loadingAccount } = useContext(Context);
  const guest = !username;
  const state = useResource(
    loadingAccount ? null : guest ? '/learning/preview' : '/learning/catalog',
    guest,
  );
  return { ...state, guest };
}

export async function submit(id, action, body) {
  try {
    return await fetchJson(
      process.env.NEXT_PUBLIC_API_URL +
        '/learning/lessons/' +
        id +
        '/' +
        action,
      {
        method: 'POST',
        includeAuth: true,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      },
    );
  } catch {
    return {
      ok: false,
      data: { error: 'Check your connection and try again.' },
    };
  }
}
