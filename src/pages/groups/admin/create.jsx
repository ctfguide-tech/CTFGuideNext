// Keep old classroom bookmarks useful without rendering the sample courses.
export async function getServerSideProps() {
  return { redirect: { destination: '/groups/create', permanent: false } };
}

export default function LegacyClassroom() {
  return null;
}
