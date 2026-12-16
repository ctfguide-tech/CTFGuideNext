import { ClassroomPage, Notice } from '@/components/groups/ClassroomLayout';
import { AssignmentForm } from '@/components/groups/assignments/AssignmentForm';

export default function NewAssignment() {
  return (
    <ClassroomPage title="New assignment">
      {({ classroom, isTeacher }) =>
        isTeacher ? (
          <AssignmentForm classCode={classroom.classCode} />
        ) : (
          <Notice>Only teachers can create assignments.</Notice>
        )
      }
    </ClassroomPage>
  );
}
