export function getServerSideProps() {
  return {
    redirect: { destination: '/create#creator-mode', permanent: false },
  };
}
export default function CreatorSettings() {
  return null;
}
