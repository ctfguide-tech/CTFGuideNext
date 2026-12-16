import { ClassroomPage } from '@/components/groups/ClassroomLayout';
import { People, InviteTeacher } from '@/components/groups/ClassroomContent';
import s from '@/components/groups/Classroom.module.css';
export default function Members() {
  return (
    <ClassroomPage title="People">
      {({ classroom, isTeacher }) => (
        <>
          <div className={s.title}>
            <h1>People</h1>
            {isTeacher && <InviteTeacher classCode={classroom.classCode} />}
          </div>
          <People classroom={classroom} />
        </>
      )}
    </ClassroomPage>
  );
}
