import Head from 'next/head';
import { StandardNav } from '@/components/StandardNav';
import { Footer } from '@/components/Footer';
import React, { useState, useEffect } from 'react';
import StudentNav from '@/components/groups/studentNav';
import { useRouter } from 'next/router';
import ClassroomNav from '@/components/groups/classroomNav';
import CreateAssignment from '@/components/groups/assignments/createAssignment';
import request from '@/utils/request';

const DEFAULT_IMAGES = [
  '/DefaultKana.png',
  '/CuteKana.png',
  '/FancyKana.png',
  '/ConfusedKana.png',
  '/TophatKana.png',
];

const ViewAllMembers = () => {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL;
  const router = useRouter();
  const { group } = router.query;
  const [classroom, setClassroom] = useState({});
  const [isTeacher, setIsTeacher] = useState(false);
  const [viewCreateAssignment, setViewCreateAssignment] = useState(false);

  useEffect(() => {
    if (!group) return undefined;
    let cancelled = false;
    const controller = new AbortController();

    const loadMembers = async () => {
      const [authRes, classroomRes] = await Promise.all([
        request(`${baseUrl}/classroom/auth/${group}`, 'GET', null, { signal: controller.signal }),
        request(`${baseUrl}/classroom/classroom-by-classcode/${group}`, 'GET', null, { signal: controller.signal }),
      ]);

      if (cancelled) return;
      setIsTeacher(Boolean(authRes?.success && authRes?.isTeacher));
      if (classroomRes?.success) {
        setClassroom(classroomRes.classroom || {});
      } else {
        console.log('Error fetching classroom', group);
      }
    };

    loadMembers();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [group, baseUrl]);

  if (viewCreateAssignment && group) {
    return <CreateAssignment classCode={group} />;
  }

  return (
    <>
      <Head>
        <title>Members - CTFGuide</title>
      </Head>
      <StandardNav />
      {!isTeacher ? (
        <StudentNav classCode={group} />
      ) : (
        <div className="bg-neutral-800">
          <div className="mx-auto flex h-10 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
            <ClassroomNav classCode={group} />
            <button
              type="button"
              onClick={() => setViewCreateAssignment(true)}
              className="rounded-lg bg-neutral-800/80 px-4 py-0.5 text-white"
            >
              <i className="fas fa-plus-circle pe-2" aria-hidden="true" /> New Assignment
            </button>
          </div>
        </div>
      )}
      <main className="mx-auto mt-6 max-w-6xl justify-center">
        <h1 className="mt-4 text-xl font-semibold text-white">Teachers</h1>
        <hr className="rounded-lg border border-blue-600 bg-neutral-900 mb-3" />
        <div className="grid grid-cols-1 gap-x-4 gap-y-2">
          {classroom.teachers && classroom.teachers.length === 0 ? (
            <div style={{ color: 'white' }}>No teachers yet...</div>
          ) : (
            classroom.teachers &&
            classroom.teachers.map((teacher, idx) => {
              const i = DEFAULT_IMAGES.length - 1 - (idx % DEFAULT_IMAGES.length);
              const teacherKey =
                teacher.id || teacher.username || `${teacher.firstName}-${teacher.lastName}`;
              return (
                <div key={teacherKey} className="flex items-center space-x-2 rounded-lg">
                  <img
                    src={DEFAULT_IMAGES[i]}
                    className="h-10 w-10 rounded-full border border-neutral-800 bg-neutral-700"
                    alt={`Teacher ${teacher.username || teacher.firstName || ''}`}
                  />
                  <h1 className="truncate text-white">
                    <i className="fas fa-user-shield" aria-hidden="true" />{' '}
                    {teacher.firstName} {teacher.lastName}
                  </h1>
                </div>
              );
            })
          )}

          <h1 className="mt-4 text-xl font-semibold text-white">Students</h1>
          <hr className="rounded-lg border border-blue-600 bg-neutral-900 mb-3" />
          {classroom.students &&
            classroom.students.map((student, idx) => {
              const i = idx % DEFAULT_IMAGES.length;
              const studentKey =
                student.id || student.username || `${student.firstName}-${student.lastName}`;
              return (
                <div key={studentKey} className="flex items-center space-x-2 rounded-lg">
                  <img
                    src={DEFAULT_IMAGES[i]}
                    className="h-10 w-10 rounded-full border border-neutral-800 bg-neutral-700"
                    alt={`Student ${student.username || student.firstName || ''}`}
                  />
                  <h1 className="text-white">
                    {student.firstName} {student.lastName}
                  </h1>
                </div>
              );
            })}
        </div>
      </main>

      <Footer />
    </>
  );
};

export default ViewAllMembers;