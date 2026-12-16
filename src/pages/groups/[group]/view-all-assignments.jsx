import Head from 'next/head';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { StandardNav } from '@/components/StandardNav';
import { Footer } from '@/components/Footer';
import Loader from '@/components/Loader';
import request from '@/utils/request';
import { formatUtcDateTime } from '@/utils/formatters';

const baseUrl = process.env.NEXT_PUBLIC_API_URL;

const CATEGORY_ICONS = {
  quiz: { className: 'fas fa-question-circle text-blue-500', id: 'quiz-tooltip', label: 'Quiz' },
  test: { className: 'fas fa-clipboard-check text-green-500', id: 'test-tooltip', label: 'Test' },
  homework: { className: 'fas fa-book text-orange-500', id: 'homework-tooltip', label: 'Homework' },
  assessment: {
    className: 'fas fa-file-alt text-purple-500',
    id: 'assessment-tooltip',
    label: 'Assessment',
  },
};

function AssignmentSection({ title, items, emptyLabel, isTeacher, grades, showStatusIcons }) {
  return (
    <div>
      <h2 className="mb-4 text-xl font-semibold text-white">{title}</h2>
      <div className="space-y-3">
        {items.length > 0 ? (
          items.map((assignment) => {
            const iconMeta = CATEGORY_ICONS[assignment.category];
            const gradeValue = grades[assignment.name]?.grade;

            return (
              <Link
                key={assignment.id}
                href={`/assignments/${isTeacher ? 'teacher' : 'student'}/${assignment.id}`}
                className="group block cursor-pointer rounded-lg border border-neutral-800 bg-neutral-800/50 p-4 transition-colors hover:border-neutral-700 hover:bg-neutral-800"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      {showStatusIcons && iconMeta && (
                        <i
                          className={iconMeta.className}
                          data-tooltip-id={iconMeta.id}
                          data-tooltip-content={iconMeta.label}
                          aria-hidden="true"
                        />
                      )}
                      <h3 className="text-lg font-medium text-white">
                        {assignment.name}
                        {showStatusIcons && !assignment.isOpen && (
                          <span className="ml-2 text-sm font-normal text-red-500">(closed)</span>
                        )}
                      </h3>
                    </div>
                    <p className="mt-1 text-sm text-neutral-400">
                      Due: {formatUtcDateTime(assignment.dueDate)}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-sm font-medium text-neutral-300">
                      {!showStatusIcons && gradeValue === -1 ? (
                        <span className="text-red-500">Not Submitted</span>
                      ) : (
                        `${gradeValue || 'NA'}/${assignment.totalPoints} pts`
                      )}
                    </span>
                  </div>
                </div>
              </Link>
            );
          })
        ) : (
          <div className="rounded-lg border border-neutral-800 bg-neutral-800/50 p-4 text-neutral-400">
            {emptyLabel}
          </div>
        )}
      </div>
    </div>
  );
}

export default function ViewAllAssignments() {
  const [assignments, setAssignments] = useState([]);
  const [isTeacher, setIsTeacher] = useState(false);
  const [grades, setGrades] = useState({});
  const [loadingAuth, setLoadingAuth] = useState(true);

  const router = useRouter();
  const { group } = router.query;

  useEffect(() => {
    if (!group) return undefined;

    let cancelled = false;
    const controller = new AbortController();

    async function loadGroupAssignments() {
      setLoadingAuth(true);
      try {
        const [authRes, assignmentsRes, gradesRes] = await Promise.all([
          request(`${baseUrl}/classroom/auth/${group}`, 'GET', null, {
            signal: controller.signal,
          }),
          request(`${baseUrl}/classroom-assignments/fetch-assignments/${group}`, 'GET', null, {
            signal: controller.signal,
          }),
          request(`${baseUrl}/submission/student-finalgrade/${group}`, 'GET', null, {
            signal: controller.signal,
          }),
        ]);

        if (cancelled) return;

        setIsTeacher(Boolean(authRes?.success && authRes?.isTeacher));
        if (assignmentsRes?.success) {
          setAssignments(Array.isArray(assignmentsRes.body) ? assignmentsRes.body : []);
        } else {
          console.log('Error when getting classroom info');
        }

        if (gradesRes?.success) {
          setGrades(gradesRes.body || {});
        } else {
          console.log('Error when getting grades');
        }
      } finally {
        if (!cancelled) {
          setLoadingAuth(false);
        }
      }
    }

    loadGroupAssignments();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [group]);

  const now = Date.now();
  const upcomingAssignments = assignments.filter(
    (assignment) => Date.parse(assignment.dueDate) >= now
  );
  const pastAssignments = assignments.filter(
    (assignment) => Date.parse(assignment.dueDate) < now
  );

  return (
    <>
      <Head>
        <title>View all Assignments - CTFGuide</title>
      </Head>
      <StandardNav />

      <div className="border-b border-neutral-800">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-14 items-center space-x-4">
            <Link
              href={group ? `/groups/${group}/home` : '/groups'}
              className="text-neutral-400 transition-colors hover:text-white"
            >
              Home
            </Link>
            <Link
              href={group ? `/groups/${group}/view-all-assignments` : '/groups'}
              className="text-neutral-400 transition-colors hover:text-white"
            >
              Assignments
            </Link>
            <Link
              href={group ? `/groups/${group}/gradebook` : '/groups'}
              className="text-neutral-400 transition-colors hover:text-white"
            >
              Gradebook
            </Link>
            <Link
              href={group ? `/groups/${group}/settings` : '/groups'}
              className="text-neutral-400 transition-colors hover:text-white"
            >
              Settings
            </Link>
          </div>
        </div>
      </div>

      <Loader isLoad={loadingAuth} />

      {!loadingAuth && (
        <div className="min-h-screen bg-neutral-900 py-8">
          <div className="mx-auto max-w-6xl px-4">
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-white">Assignments</h1>
              <p className="mt-2 text-neutral-400">View and manage your class assignments</p>
            </div>

            <div className="space-y-8">
              <AssignmentSection
                title="Upcoming Assignments"
                items={upcomingAssignments}
                emptyLabel="No upcoming assignments"
                isTeacher={isTeacher}
                grades={grades}
                showStatusIcons={true}
              />

              <AssignmentSection
                title="Past Assignments"
                items={pastAssignments}
                emptyLabel="No past assignments"
                isTeacher={isTeacher}
                grades={grades}
                showStatusIcons={false}
              />
            </div>
          </div>
        </div>
      )}
      <Footer />
    </>
  );
}
