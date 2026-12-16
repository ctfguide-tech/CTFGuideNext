import CertificatePage from '@/components/learn/academy/CertificatePage';
import { lookupCertificate } from '@/server/certificates/lookup';

export async function getServerSideProps({ params, res }) {
  const props = await lookupCertificate(params.id);
  res.statusCode = props.status;
  res.setHeader('Cache-Control', 'private, no-store');
  res.setHeader('Referrer-Policy', 'no-referrer');
  return { props };
}
export default CertificatePage;
