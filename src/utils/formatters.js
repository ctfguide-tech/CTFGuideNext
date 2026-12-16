const UTC_DATE_FORMATTER = new Intl.DateTimeFormat('en-US', {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
  timeZone: 'UTC',
});

const UTC_DATETIME_FORMATTER = new Intl.DateTimeFormat('en-US', {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
  timeZone: 'UTC',
});

const UTC_NUMERIC_DATE_FORMATTER = new Intl.DateTimeFormat('en-US', {
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
  timeZone: 'UTC',
});

const NUMBER_FORMATTER = new Intl.NumberFormat('en-US');

export function formatUtcDate(value, fallback = '') {
  if (!value) return fallback;
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return fallback;
  return UTC_DATE_FORMATTER.format(date);
}

export function formatUtcNumericDate(value, fallback = '') {
  if (!value) return fallback;
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return fallback;
  return UTC_NUMERIC_DATE_FORMATTER.format(date);
}

export function formatUtcDateTime(value, fallback = '') {
  if (!value) return fallback;
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return fallback;
  return UTC_DATETIME_FORMATTER.format(date);
}

export function formatNumber(value, fallback = '0') {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return NUMBER_FORMATTER.format(num);
}

export function safeJsonParse(raw, fallback = null) {
  if (typeof raw !== 'string') return fallback;
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

const YOUTUBE_ID_REGEX = /^[a-zA-Z0-9_-]{11}$/;

export function extractSafeYoutubeId(input) {
  if (typeof input !== 'string') return '';
  const trimmed = input.trim();
  if (YOUTUBE_ID_REGEX.test(trimmed)) return trimmed;
  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.replace(/^www\./, '');
    if (host === 'youtu.be') {
      const id = parsed.pathname.slice(1).split('/')[0];
      return YOUTUBE_ID_REGEX.test(id) ? id : '';
    }
    if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
      const fromQuery = parsed.searchParams.get('v') || '';
      if (YOUTUBE_ID_REGEX.test(fromQuery)) return fromQuery;
      const parts = parsed.pathname.split('/').filter(Boolean);
      const embedIdx = parts.indexOf('embed');
      if (embedIdx !== -1 && YOUTUBE_ID_REGEX.test(parts[embedIdx + 1] || '')) {
        return parts[embedIdx + 1];
      }
    }
  } catch {
    return '';
  }
  return '';
}
