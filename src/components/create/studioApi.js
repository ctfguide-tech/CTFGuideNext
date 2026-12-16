import { fetchJson } from '@/utils/request';

export async function studioApi(path, { method = 'GET', data, signal } = {}) {
  const result = await fetchJson(process.env.NEXT_PUBLIC_API_URL + path, {
    method,
    signal,
    includeAuth: true,
    ...(data !== undefined
      ? {
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
        }
      : {}),
  });
  if (!result.ok || result.data?.success === false) {
    const message = result.data?.error || result.data?.message;
    throw new Error(
      typeof message === 'string' && message.length < 250
        ? message
        : 'Request failed. Please try again.',
    );
  }
  return result.data;
}
