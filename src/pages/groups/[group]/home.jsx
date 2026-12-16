import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { ClassroomPage, CopyButton } from '@/components/groups/ClassroomLayout';
import {
  Assignments,
  Announcements,
  NewAssignment,
  People,
} from '@/components/groups/ClassroomContent';
import s from '@/components/groups/Classroom.module.css';

export default function ClassroomHome() {
  return (
    <ClassroomPage title="Overview">
      {({ classroom, isTeacher }) => (
        <>
          <div className={s.title}>
            <div className="min-w-0 flex-1">
              <h1>{classroom.name}</h1>
              {classroom.description && (
                <p className={s.sub}>{classroom.description}</p>
              )}
            </div>
            {isTeacher && (
              <div className={s.tools}>
                <NewAssignment classCode={classroom.classCode} />
              </div>
            )}
          </div>
          <div className={s.columns}>
            <div className={s.stack}>
              <Assignments
                classroom={classroom}
                isTeacher={isTeacher}
                preview
              />
              <Announcements
                classroom={classroom}
                isTeacher={isTeacher}
                preview
              />
            </div>
            <div className={s.stack}>
              {isTeacher ? (
                <section className={`${s.panel} ${s.body}`}>
                  <h2>Class code</h2>
                  <div className={`${s.bar} mt-3 justify-between`}>
                    <code className="text-2xl tracking-wider">
                      {classroom.classCode}
                    </code>
                    <CopyButton value={classroom.classCode} label="Copy code" />
                  </div>
                  <p className={s.sub}>
                    {classroom.open === false
                      ? 'Enrollment is closed.'
                      : 'Students can enter this code to join.'}
                  </p>
                  <Link
                    href={`/groups/${classroom.classCode}/settings`}
                    className={`${s.link} mt-4`}
                  >
                    Manage enrollment <ArrowRight size={15} aria-hidden />
                  </Link>
                </section>
              ) : (
                <Link
                  className={`${s.panel} ${s.row}`}
                  href={`/groups/${classroom.classCode}/student-gradebook`}
                >
                  <strong>My grades</strong>
                  <ArrowRight size={17} aria-hidden />
                </Link>
              )}
              <People classroom={classroom} preview />
            </div>
          </div>
        </>
      )}
    </ClassroomPage>
  );
}
