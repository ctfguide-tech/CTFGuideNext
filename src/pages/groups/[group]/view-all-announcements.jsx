import Head from 'next/head';
import { StandardNav } from '@/components/StandardNav';
import { Footer } from '@/components/Footer';
import React, { useState, useEffect } from 'react';
import Announcements from '@/components/groups/announcements';
import request from '@/utils/request';
import { useRouter } from 'next/router';
import ClassroomNav from '@/components/groups/classroomNav';

const baseUrl = process.env.NEXT_PUBLIC_API_URL;

const ViewAllAnnouncements = () => {
  const [classroom, setClassroom] = useState({});
  const [isModalOpen, setIsModalOpen] = useState(false);
  const router = useRouter();
  const isTeacher = false;

  useEffect(() => {
    const classCode =
      router.query.group ||
      (typeof window !== 'undefined' ? window.location.href.split('/')[4] : '');
    if (!classCode) return undefined;

    let cancelled = false;
    const controller = new AbortController();

    const getClassroom = async () => {
      const url = `${baseUrl}/classroom/classroom-by-classcode?classCode=${classCode}`;
      const data = await request(url, 'GET', null, { signal: controller.signal });
      if (cancelled) return;

      if (data?.success) {
        setClassroom(data.body);
      } else {
        console.log('Error when getting classroom info');
      }
    };

    getClassroom();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [router.query.group]);

  return (
    <>
      <Head>
        <title>View all Announcements - CTFGuide</title>
      </Head>
      <StandardNav />
      <div className="bg-neutral-800">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-10 justify-between">
            {isTeacher && classroom && <ClassroomNav classCode={classroom.classCode} />}
            <div className="flex items-center">
              {isTeacher && (
                <button
                  type="button"
                  onClick={() => {
                    setIsModalOpen(true);
                  }}
                  className="rounded-lg bg-neutral-800/80 px-4 py-0.5 text-white"
                >
                  <i className="fas fa-plus-circle pe-2" aria-hidden="true" /> New Assignment
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
      <div className="mx-auto mt-6 max-w-6xl justify-center">
        <h1 className="mx-auto text-2xl font-semibold text-white">Announcements</h1>
        {classroom && classroom.announcements && (
          <Announcements
            isTeacher
            classCode={classroom.classCode}
            announcementsProp={classroom.announcements}
            isModalOpen={isModalOpen}
            setIsModalOpen={setIsModalOpen}
          />
        )}
      </div>
      <Footer />
    </>
  );
};

export default ViewAllAnnouncements;
