// Keep old classroom bookmarks useful without rendering the sample courses.
export async function getServerSideProps() {
  return { redirect: { destination: '/groups', permanent: false } };
}

export default function LegacyClassroom() {
  return null;
}
