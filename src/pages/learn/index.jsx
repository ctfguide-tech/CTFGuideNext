export function getServerSideProps() {
  return { redirect: { destination: '/learn/modules', permanent: false } };
}
export default function Learn() {
  return null;
}
