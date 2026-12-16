export default function ClassroomSummaryCards({ teacherClassrooms, studentClassrooms }) {
  const totalStudents = teacherClassrooms.reduce(
    (acc, classroom) => acc + (classroom.students?.length || 0),
    0
  );

  return (
    <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
      <div className="bg-neutral-800/30 rounded-lg p-4 border border-neutral-700/50">
        <div className="flex items-center">
          <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center mr-3">
            <i className="fas fa-chalkboard-teacher text-blue-500" aria-hidden="true" />
          </div>
          <div>
            <p className="text-sm text-neutral-400">Teaching</p>
            <p className="text-xl font-semibold text-white">{teacherClassrooms.length} Classes</p>
          </div>
        </div>
      </div>

      <div className="bg-neutral-800/30 rounded-lg p-4 border border-neutral-700/50">
        <div className="flex items-center">
          <div className="w-10 h-10 rounded-full bg-green-500/10 flex items-center justify-center mr-3">
            <i className="fas fa-user-graduate text-green-500" aria-hidden="true" />
          </div>
          <div>
            <p className="text-sm text-neutral-400">Learning</p>
            <p className="text-xl font-semibold text-white">{studentClassrooms.length} Classes</p>
          </div>
        </div>
      </div>

      <div className="bg-neutral-800/30 rounded-lg p-4 border border-neutral-700/50">
        <div className="flex items-center">
          <div className="w-10 h-10 rounded-full bg-purple-500/10 flex items-center justify-center mr-3">
            <i className="fas fa-users text-purple-500" aria-hidden="true" />
          </div>
          <div>
            <p className="text-sm text-neutral-400">Total Students</p>
            <p className="text-xl font-semibold text-white">{totalStudents}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
