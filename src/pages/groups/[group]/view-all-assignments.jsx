import { ClassroomPage } from '@/components/groups/ClassroomLayout';
import {
  Assignments,
  NewAssignment,
} from '@/components/groups/ClassroomContent';
import s from '@/components/groups/Classroom.module.css';
export default function AllAssignments() {
  return (
    <ClassroomPage title="Assignments">
      {({ classroom, isTeacher }) => (
        <>
          <div className={s.title}>
            <h1>Assignments</h1>
            {isTeacher && <NewAssignment classCode={classroom.classCode} />}
          </div>
          <Assignments classroom={classroom} isTeacher={isTeacher} />
        </>
      )}
    </ClassroomPage>
  );
}
