import Link from 'next/link';
import Skeleton from 'react-loading-skeleton';
import { formatUtcDateTime } from '@/utils/formatters';

export function TeacherTopNav({ classCode }) {
  return (
    <div className="border-b border-neutral-800">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-14 items-center space-x-4">
          <Link
            href={`/groups/${classCode}/home`}
            className="text-neutral-400 hover:text-white transition-colors"
          >
            Home
          </Link>
          <Link
            href={`/groups/${classCode}/view-all-assignments`}
            className="text-neutral-400 hover:text-white transition-colors"
          >
            Assignments
          </Link>
          <Link
            href={`/groups/${classCode}/gradebook`}
            className="text-neutral-400 hover:text-white transition-colors"
          >
            Gradebook
          </Link>
          <Link
            href={`/groups/${classCode}/settings`}
            className="text-neutral-400 hover:text-white transition-colors"
          >
            Settings
          </Link>
        </div>
      </div>
    </div>
  );
}

export function TeacherHeaderBar({
  classroom,
  onCreateAssignment,
  onOpenNewPost,
  onOpenInvite,
}) {
  return (
    <div className="flex items-center justify-between mb-8">
      <div>
        <h1 className="text-4xl font-bold text-white mb-2">
          {classroom.name || (
            <Skeleton baseColor="#262626" highlightColor="#262626" width={300} />
          )}
        </h1>
        <div className="flex items-center space-x-4 text-sm text-neutral-400">
          <div className="flex items-center">
            <i className="fas fa-users mr-2" aria-hidden="true" />
            <span>{classroom.students?.length || 0} Students</span>
          </div>
          <div className="flex items-center">
            <i className="fas fa-key mr-2" aria-hidden="true" />
            <span>Class Code: </span>
            <code className="ml-2 px-2 py-0.5 rounded bg-neutral-800 font-mono">
              {classroom.classCode}
            </code>
          </div>
        </div>
      </div>
      <div className="flex items-center space-x-3">
        <button
          type="button"
          onClick={onCreateAssignment}
          className="flex items-center px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition-colors"
          disabled
          data-tooltip-id="new-assignment-tooltip"
          data-tooltip-content="Temporarily disabled due to technical issues"
        >
          <i className="fas fa-plus mr-2" aria-hidden="true" />
          New Assignment
        </button>
        <button
          type="button"
          onClick={onOpenNewPost}
          className="flex items-center px-4 py-2 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-white transition-colors"
          disabled
          data-tooltip-id="new-post-tooltip"
          data-tooltip-content="Temporarily disabled due to technical issues"
        >
          <i className="fas fa-bullhorn mr-2" aria-hidden="true" />
          New Post
        </button>
        <button
          type="button"
          onClick={onOpenInvite}
          className="flex items-center px-4 py-2 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-white transition-colors"
        >
          <i className="fas fa-user-plus mr-2" aria-hidden="true" />
          Invite Students
        </button>
      </div>
    </div>
  );
}

const DEFAULT_IMAGES = [
  '/DefaultKana.png',
  '/CuteKana.png',
  '/FancyKana.png',
  '/ConfusedKana.png',
  '/TophatKana.png',
];

const ASSIGNMENT_ICONS = {
  quiz: 'fas fa-question-circle',
  test: 'fas fa-clipboard-check',
  homework: 'fas fa-book',
  assessment: 'fas fa-file-alt',
};

function AssignmentIcon({ category }) {
  const safeCategory = category || 'assignment';
  const iconClass = ASSIGNMENT_ICONS[safeCategory] || 'fas fa-file';
  const label = safeCategory.charAt(0).toUpperCase() + safeCategory.slice(1);

  return (
    <i
      className={iconClass}
      data-tooltip-id={`${safeCategory}-tooltip`}
      data-tooltip-content={label}
      aria-hidden="true"
    />
  );
}

export function TeacherStatsCards({
  totalAssignments,
  activeAssignments,
  enrolledStudents,
}) {
  return (
    <div className="grid grid-cols-3 gap-6 mb-8">
      <div className="bg-neutral-800/50 rounded-lg p-6 border border-neutral-700/50">
        <div className="flex items-center">
          <i className="fas fa-tasks text-2xl text-blue-400 mr-4" aria-hidden="true" />
          <div>
            <div className="text-2xl font-bold text-white">{totalAssignments}</div>
            <div className="text-sm text-neutral-400">Total Assignments</div>
          </div>
        </div>
      </div>
      <div className="bg-neutral-800/50 rounded-lg p-6 border border-neutral-700/50">
        <div className="flex items-center">
          <i className="fas fa-chart-line text-2xl text-green-400 mr-4" aria-hidden="true" />
          <div>
            <div className="text-2xl font-bold text-white">{activeAssignments}</div>
            <div className="text-sm text-neutral-400">Active Assignments</div>
          </div>
        </div>
      </div>
      <div className="bg-neutral-800/50 rounded-lg p-6 border border-neutral-700/50">
        <div className="flex items-center">
          <i className="fas fa-users text-2xl text-purple-400 mr-4" aria-hidden="true" />
          <div>
            <div className="text-2xl font-bold text-white">{enrolledStudents}</div>
            <div className="text-sm text-neutral-400">Enrolled Students</div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function TeacherMembersCard({ teachers = [], students = [] }) {
  return (
    <div className="bg-neutral-800/50 rounded-lg border border-neutral-700/50 p-6">
      <h2 className="text-xl font-semibold text-white mb-4">Members</h2>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {teachers.map((teacher, idx) => {
          const avatar =
            DEFAULT_IMAGES[DEFAULT_IMAGES.length - 1 - (idx % DEFAULT_IMAGES.length)];
          const fullName = `${teacher.firstName || ''} ${teacher.lastName || ''}`.trim();
          const key = teacher.id || teacher.email || `teacher-${fullName}`;
          return (
            <div
              key={key}
              className="flex items-center p-3 bg-neutral-900/50 rounded-lg border border-neutral-800/50"
            >
              <img
                src={avatar}
                className="h-10 w-10 rounded-full border border-neutral-700"
                alt={fullName || 'Teacher'}
              />
              <div className="ml-3">
                <div className="text-white font-medium">{fullName}</div>
                <div className="text-xs text-neutral-400">
                  <i className="fas fa-user-shield mr-1" aria-hidden="true" /> Teacher
                </div>
              </div>
            </div>
          );
        })}

        {students.map((student, idx) => {
          const avatar = DEFAULT_IMAGES[idx % DEFAULT_IMAGES.length];
          const fullName = `${student.firstName || ''} ${student.lastName || ''}`.trim();
          const key = student.id || student.email || `student-${fullName}`;
          return (
            <div
              key={key}
              className="flex items-center p-3 bg-neutral-900/50 rounded-lg border border-neutral-800/50"
            >
              <img
                src={avatar}
                className="h-10 w-10 rounded-full border border-neutral-700"
                alt={fullName || 'Student'}
              />
              <div className="ml-3">
                <div className="text-white font-medium">{fullName}</div>
                <div className="text-xs text-neutral-400">
                  <i className="fas fa-user mr-1" aria-hidden="true" /> Student
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function TeacherSidebar({ upcomingAssignments }) {
  return (
    <div className="space-y-6">
      <div className="bg-neutral-800/50 rounded-lg border border-neutral-700/50">
        <div className="p-4 border-b border-neutral-700/50">
          <h2 className="text-lg font-semibold text-white">Upcoming Assignments</h2>
        </div>
        <div className="p-4 space-y-3">
          {upcomingAssignments.slice(0, 5).map((assignment) => (
            <Link
              key={assignment.id || assignment.name}
              href={`/assignments/teacher/${assignment.id}`}
              className="block group cursor-pointer bg-neutral-900/50 hover:bg-neutral-900 border border-neutral-800/50 rounded-lg p-4 transition-colors duration-200"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-white font-medium group-hover:text-blue-400 transition-colors flex items-center">
                    <AssignmentIcon category={assignment.category} />
                    <span className="ml-2">{assignment.name}</span>
                    {!assignment.isOpen && (
                      <span className="ml-2 text-red-400 text-sm">(closed)</span>
                    )}
                  </h3>
                  <p className="text-sm text-neutral-400 mt-1">
                    Due: {formatUtcDateTime(assignment.dueDate, 'No due date')}
                  </p>
                </div>
                <span className="text-neutral-500 group-hover:text-neutral-400 transition-colors">
                  <i className="fas fa-chevron-right" aria-hidden="true" />
                </span>
              </div>
            </Link>
          ))}

          {upcomingAssignments.length === 0 && (
            <div className="bg-neutral-900/50 border border-neutral-800/50 rounded-lg p-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-neutral-800/50 rounded-full flex items-center justify-center">
                  <i className="fas fa-calendar text-neutral-400" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="text-white font-medium">No upcoming assignments</h3>
                  <p className="text-sm text-neutral-400">
                    Create an assignment using the button above
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="bg-neutral-800/50 rounded-lg border border-neutral-700/50">
        <div className="p-4 border-b border-neutral-700/50 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-white">Platform Updates</h2>
          <span className="px-2 py-1 text-xs bg-yellow-500/20 text-yellow-500 rounded">
            Alert
          </span>
        </div>
        <div className="p-4">
          <h3 className="text-white font-medium mb-2">Expected Downtime</h3>
          <p className="text-sm text-neutral-300 mb-4">
            Our terminal platform will be receiving updates. During this time,
            students will not be able to complete virtual labs.
          </p>
          <div className="text-sm text-neutral-400 bg-neutral-900/50 p-3 rounded-lg">
            <i className="fas fa-info-circle mr-2" aria-hidden="true" />
            Affected services: EDU, Terminals, Create a VM, and Virtual Labs
          </div>
        </div>
      </div>
    </div>
  );
}
