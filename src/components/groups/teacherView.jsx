import Head from 'next/head';
import { useEffect, useMemo, useState } from 'react';
import { StandardNav } from '@/components/StandardNav';
import { Footer } from '@/components/Footer';
import CreateAssignment from '@/components/groups/assignments/createAssignment';
import { Tooltip } from 'react-tooltip';
import LoadingBar from 'react-top-loading-bar';
import request from '@/utils/request';
import 'react-loading-skeleton/dist/skeleton.css';
import {
  InviteStudentModal,
  CreatePostModal,
} from '@/components/extracted/shard-12/TeacherViewModals';
import {
  TeacherHeaderBar,
  TeacherMembersCard,
  TeacherSidebar,
  TeacherStatsCards,
  TeacherTopNav,
} from '@/components/extracted/shard-12/TeacherClassroomSections';

const baseUrl = process.env.NEXT_PUBLIC_API_URL;
const baseClientUrl = process.env.NEXT_PUBLIC_FRONTEND_URL;

export default function TeacherView({ group }) {
  const [classroom, setClassroom] = useState({});
  const [inviteEmail, setInviteEmail] = useState('');
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [color, setColor] = useState('gray');
  const [inviteLink, setInviteLink] = useState('');
  const [viewCreateAssignment, setViewCreateAssignment] = useState(false);
  const [progress, setProgress] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [postContent, setPostContent] = useState('');
  const [fetchedAt, setFetchedAt] = useState(0);

  useEffect(() => {
    if (!group) return undefined;
    let cancelled = false;
    const controller = new AbortController();

    const getClassroom = async () => {
      const url = `${baseUrl}/classroom/classroom-by-classcode/${group}`;
      const data = await request(url, 'GET', null, { signal: controller.signal });
      if (cancelled) return;
      if (data && data.success) {
        setClassroom(data.body || {});
        setFetchedAt(Date.now());
      }
      setProgress(100);
    };

    getClassroom();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [group]);

  const upcomingAssignments = useMemo(() => {
    if (!fetchedAt || !Array.isArray(classroom.assignments)) return [];
    return classroom.assignments
      .filter((a) => Date.parse(a.dueDate) > fetchedAt)
      .sort((a, b) => Date.parse(a.dueDate) - Date.parse(b.dueDate));
  }, [classroom.assignments, fetchedAt]);

  const handleInvite = async () => {
    setColor('gray');
    setMessage('Invite link: ');
    setInviteLink('generating...');

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(inviteEmail)) {
      setColor('red');
      setMessage('Invalid email');
      setInviteLink('');
      return;
    }

    const url = `${baseUrl}/classroom/getAccessToken?classCode=${classroom.classCode}&email=${encodeURIComponent(
      inviteEmail
    )}`;
    const data = await request(url, 'GET', null);

    if (data && data.success) {
      setColor('lightgreen');
      setMessage('Your invite link: ');
      setInviteLink(`${baseClientUrl}/groups/invites/${classroom.classCode}/${data.body}`);
    } else {
      setColor('red');
      setMessage(data?.message || 'Unable to generate invite link');
      setInviteLink('');
    }
  };

  const handleCreatePost = async () => {
    try {
      const response = await request(`${baseUrl}/classroom/announcements/create`, 'POST', {
        classCode: classroom.classCode,
        content: postContent,
      });

      if (response?.success) {
        setIsModalOpen(false);
        setPostContent('');
      }
    } catch (error) {
      console.error('Error creating post:', error);
    }
  };

  if (viewCreateAssignment && classroom) {
    return <CreateAssignment classCode={classroom.classCode} />;
  }

  const classCode = classroom.classCode || group;

  return (
    <>
      <Head>
        <title>{classroom.name || 'Classroom'} - CTFGuide</title>
      </Head>
      <StandardNav />
      <LoadingBar color="#0062ff" progress={progress} onLoaderFinished={() => setProgress(0)} />

      <div className="min-h-screen bg-neutral-900">
        <TeacherTopNav classCode={classCode} />

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
          <TeacherHeaderBar
            classroom={classroom}
            onCreateAssignment={() => setViewCreateAssignment(true)}
            onOpenNewPost={() => setIsModalOpen(true)}
            onOpenInvite={() => setOpen(true)}
          />

          <TeacherStatsCards
            totalAssignments={classroom.assignments?.length || 0}
            activeAssignments={upcomingAssignments.length}
            enrolledStudents={classroom.students?.length || 0}
          />

          <div className="grid grid-cols-3 gap-8">
            <div className="col-span-2 space-y-6">
              <div className="bg-neutral-800/50 rounded-lg border border-neutral-700/50 p-6">
                <h2 className="text-xl font-semibold text-white mb-4">
                  Course Description
                </h2>
                <p className="text-neutral-300">
                  {classroom.description || 'No description available.'}
                </p>
              </div>

              <TeacherMembersCard
                teachers={classroom.teachers}
                students={classroom.students}
              />
            </div>

            <TeacherSidebar upcomingAssignments={upcomingAssignments} />
          </div>
        </div>
      </div>

      <InviteStudentModal
        open={open}
        onClose={() => setOpen(false)}
        inviteEmail={inviteEmail}
        onInviteEmailChange={setInviteEmail}
        inviteLink={inviteLink}
        message={message}
        color={color}
        onInvite={handleInvite}
      />

      <CreatePostModal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        postContent={postContent}
        onPostContentChange={setPostContent}
        onCreatePost={handleCreatePost}
      />

      <Tooltip id="new-assignment-tooltip" />
      <Tooltip id="new-post-tooltip" />

      <Footer />
    </>
  );
}
