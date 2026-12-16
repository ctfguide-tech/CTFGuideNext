import { ClassroomPage } from '@/components/groups/ClassroomLayout';
import { Announcements } from '@/components/groups/ClassroomContent';
export default function Posts() {
  return (
    <ClassroomPage title="Posts">
      {(props) => (
        <>
          <h1 className="sr-only">Class posts</h1>
          <Announcements {...props} />
        </>
      )}
    </ClassroomPage>
  );
}
