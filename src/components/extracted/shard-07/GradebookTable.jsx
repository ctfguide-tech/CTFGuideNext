function getCellToneClass(cell) {
  if (!cell || cell.grade === null) return 'text-white';
  if (cell.late && cell.grade === -1) return 'text-red-400';
  if (cell.late) return 'text-yellow-400';
  return 'text-green-400';
}

function GradebookCell({
  studentName,
  assignment,
  cell,
  isEditingGrade,
  setIsEditingGrade,
  newGrade,
  setNewGrade,
  saveGrade,
}) {
  if (!cell) {
    return (
      <td className="whitespace-nowrap px-6 py-4 text-sm border-r border-neutral-700 text-neutral-400">
        -
      </td>
    );
  }

  const isEditing =
    isEditingGrade.assignmentId === assignment.id &&
    cell.uid === isEditingGrade.uid;
  const inputId = `grade-input-${assignment.id}-${cell.uid}`;
  const totalDisplay = Number(cell.total || 0).toFixed(1);

  const startEditing = () => {
    setIsEditingGrade({
      isLate: cell.late,
      latePen: assignment.latePenalty,
      total: assignment.totalPoints,
      assignmentId: assignment.id,
      uid: cell.uid,
    });
  };

  if (cell.grade === -1) {
    return (
      <td
        className={`whitespace-nowrap px-6 py-4 text-sm border-r border-neutral-700 ${getCellToneClass(
          cell
        )}`}
      >
        Not Submitted
      </td>
    );
  }

  return (
    <td
      className={`whitespace-nowrap px-6 py-4 text-sm border-r border-neutral-700 ${getCellToneClass(
        cell
      )}`}
    >
      {isEditing ? (
        <span className="inline-flex items-center">
          <label htmlFor={inputId} className="sr-only">
            Grade for {studentName} on {assignment.name}
          </label>
          <input
            id={inputId}
            className="w-14 h-6 bg-neutral-800 text-white border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:border-blue-500 dark:focus:border-blue-400 p-1"
            type="number"
            value={newGrade}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                setIsEditingGrade({});
                saveGrade();
              }
            }}
            onChange={(e) => setNewGrade(e.target.value)}
            onBlur={() => setIsEditingGrade({})}
          />
          <span>/{totalDisplay}</span>
        </span>
      ) : (
        <span>
          <button
            type="button"
            onClick={startEditing}
            className="cursor-pointer hover:underline"
          >
            {cell.grade === null ? '-' : cell.grade.toFixed(1)}
          </button>
          /{totalDisplay}
        </span>
      )}
    </td>
  );
}

export default function GradebookTable({
  students,
  assignments,
  isEditingGrade,
  setIsEditingGrade,
  newGrade,
  setNewGrade,
  saveGrade,
}) {
  return (
    <div className="rounded-lg">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-neutral-700 border-collapse">
          <thead className="bg-neutral-800">
            <tr>
              <th
                scope="col"
                className="px-6 py-4 text-left text-xs font-medium uppercase tracking-wider pb-10 -skew-y-12 text-neutral-400 border-x border-neutral-700"
              >
                Student Name
              </th>
              {assignments.map((assignment) => (
                <th
                  key={assignment.id}
                  scope="col"
                  className="px-6 py-4 text-left text-xs font-medium uppercase tracking-wider -skew-y-12 pb-10 text-neutral-400 border-r border-neutral-700"
                >
                  {assignment.name}
                </th>
              ))}
              <th
                scope="col"
                className="px-6 py-4 text-left text-xs font-medium uppercase tracking-wider pb-10 -skew-y-12 text-neutral-400 border-r border-neutral-700"
              >
                Final Grade
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-700 bg-neutral-900">
            {students.map((student) => {
              const studentKey =
                student.id ?? student.uid ?? student.email ?? student.name;
              return (
                <tr
                  key={studentKey}
                  className="bg-neutral-900 hover:bg-neutral-800/80 border-b border-neutral-700"
                >
                  <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-white border-x border-neutral-700">
                    {student.name}
                  </td>
                  {assignments.map((assignment) => (
                    <GradebookCell
                      key={assignment.id}
                      studentName={student.name}
                      assignment={assignment}
                      cell={student[assignment.name]}
                      isEditingGrade={isEditingGrade}
                      setIsEditingGrade={setIsEditingGrade}
                      newGrade={newGrade}
                      setNewGrade={setNewGrade}
                      saveGrade={saveGrade}
                    />
                  ))}
                  <td className="whitespace-nowrap px-6 py-4 text-sm text-white border-r border-neutral-700">
                    {student.finalGrade === null ||
                    student.finalGrade === undefined
                      ? '-'
                      : `${student.finalGrade.toFixed(2)}%`}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
