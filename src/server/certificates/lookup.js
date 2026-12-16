import { certificateId } from '@/components/learn/academy/certificates';

// Both the public page and its downloads resolve a live record. Never render
// credentials from query-string names, titles, dates or session data.
export async function lookupCertificate(rawId) {
  const id = certificateId(rawId);
  if (!id) return { status: 404 };
  try {
    const api =
      process.env.CTFGUIDE_INTERNAL_API_URL || process.env.NEXT_PUBLIC_API_URL;
    const response = await fetch(
      api.replace(/\/+$/, '') + '/learning/certificates/' + id,
      {
        redirect: 'error',
        cache: 'no-store',
        signal: AbortSignal.timeout(8000),
      },
    );
    if (response.status === 404) return { status: 404 };
    if (response.ok) {
      const { certificate } = await response.json();
      if (certificate?.id === id) return { status: 200, certificate };
    }
  } catch {
    // A service outage is distinct from an unrecognized certificate.
  }
  return { status: 503 };
}
