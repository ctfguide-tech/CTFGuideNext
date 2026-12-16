const base = (
  process.env.NEXT_PUBLIC_FRONTEND_URL || 'https://ctfguide.com'
).replace(/\/+$/, '');
const idPattern =
  /^CG-[A-F0-9]{8}-[A-F0-9]{4}-4[A-F0-9]{3}-[89AB][A-F0-9]{3}-[A-F0-9]{12}$/i;

export function certificateId(input) {
  if (typeof input !== 'string') return null;
  const text = input.trim();
  return idPattern.test(text) ? text.toUpperCase() : null;
}

export function parseVerification(input) {
  if (certificateId(input)) return certificateId(input);
  try {
    const url = new URL(input);
    if (![new URL(base).origin, 'https://ctfguide.com'].includes(url.origin))
      return null;
    const match = url.pathname.match(/^\/learn\/certificates\/([^/]+)\/?$/);
    return match && certificateId(match[1]);
  } catch {
    return null;
  }
}

export const certificatePath = ({ id }) =>
  '/learn/certificates/' + encodeURIComponent(id);
export const certificateUrl = (certificate) =>
  base + certificatePath(certificate);
export const certificateFile = ({ id }, format) =>
  '/api/certificates/' + encodeURIComponent(id) + '?format=' + format;
export const previewUrl = (certificate) =>
  base + certificateFile(certificate, 'social');
export const formatIssueDate = (issuedAt) =>
  new Date(issuedAt).toLocaleDateString('en-US', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });

export function linkedinAddUrl(certificate) {
  const date = new Date(certificate.issuedAt);
  return (
    'https://www.linkedin.com/profile/add?' +
    new URLSearchParams({
      startTask: 'CERTIFICATION_NAME',
      name: certificate.lessonTitle + ' — ' + certificate.pathTitle,
      organizationName: 'CTFGuide',
      issueYear: String(date.getUTCFullYear()),
      issueMonth: String(date.getUTCMonth() + 1),
      certId: certificate.id,
      certUrl: certificateUrl(certificate),
    })
  );
}
