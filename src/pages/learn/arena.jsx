export function getServerSideProps() {
  return {
    redirect: { destination: '/learn/modules?view=labs', permanent: false },
  };
}

export default function LegacyArena() {
  return null;
}
