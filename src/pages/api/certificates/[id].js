import { lookupCertificate } from '@/server/certificates/lookup';
import {
  certificateImage,
  certificatePdf,
} from '@/server/certificates/artwork';

export default async function download(req, res) {
  res.setHeader('Cache-Control', 'private, no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Robots-Tag', 'noindex');
  if (!['GET', 'HEAD'].includes(req.method)) {
    res.setHeader('Allow', 'GET, HEAD');
    return void res.status(405).end();
  }
  const { id, format } = req.query;
  if (!['pdf', 'image', 'social'].includes(format))
    return void res.status(400).end();
  const { status, certificate } = await lookupCertificate(id);
  if (!certificate) return void res.status(status).end();
  const pdf = format === 'pdf';
  const bytes = pdf
    ? await certificatePdf(certificate)
    : await certificateImage(certificate, format === 'social');
  res.setHeader('Content-Type', pdf ? 'application/pdf' : 'image/png');
  res.setHeader(
    'Content-Disposition',
    (pdf ? 'attachment' : 'inline') +
      '; filename="CTFGuide-' +
      certificate.id +
      (pdf ? '.pdf' : '.png') +
      '"',
  );
  res.setHeader('Content-Length', bytes.length);
  return void res.status(200).end(req.method === 'HEAD' ? undefined : bytes);
}
