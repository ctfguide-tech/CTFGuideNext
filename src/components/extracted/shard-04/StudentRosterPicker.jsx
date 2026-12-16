const DEFAULT_IMAGES = [
  '/DefaultKana.png',
  '/CuteKana.png',
  '/FancyKana.png',
  '/ConfusedKana.png',
  '/TophatKana.png',
];

export function StudentRosterPicker({
  searchInput,
  onSearchInputChange,
  filteredStudents,
  blackListedStudents,
  selectedStudent,
  onSelectStudent,
}) {
  return (
    <div className="sm:col-span-6" style={{ maxWidth: '700px' }}>
      <label
        htmlFor="student-search"
        className="block text-sm font-medium leading-6 text-white"
      >
        Students
      </label>
      <div className="mt-2 flex">
        <input
          id="student-search"
          type="text"
          value={searchInput}
          onChange={(e) => onSearchInputChange(e.target.value)}
          placeholder="Search for Student..."
          className="block w-full rounded-md border-none bg-neutral-800 py-1.5 text-white shadow-sm sm:text-sm sm:leading-6"
        />
      </div>
      <div className="mt-4 grid grid-cols-5 gap-x-4 gap-y-2">
        {filteredStudents.map((student, idx) => {
          const avatarSrc = DEFAULT_IMAGES[idx % DEFAULT_IMAGES.length];
          const isSelected = selectedStudent?.username === student.username;
          return (
            <button
              key={student.id || student.username}
              type="button"
              style={{
                width: '140px',
                border: isSelected ? '2px solid lightblue' : undefined,
              }}
              className="flex items-center rounded-lg bg-neutral-900 p-1 text-left"
              onClick={() => onSelectStudent(student)}
            >
              <img src={avatarSrc} alt="" className="ml-1 h-8 w-8" />
              <span className="ml-2 truncate text-white">
                {student.firstName} {student.lastName}
              </span>
            </button>
          );
        })}
        {blackListedStudents.map((name) => {
          const isSelected = selectedStudent?.username === name;
          return (
            <button
              key={`blacklisted-${name}`}
              type="button"
              style={{
                width: '140px',
                border: isSelected ? '2px solid lightblue' : undefined,
              }}
              className="flex items-center rounded-lg bg-neutral-900 p-2 text-left"
              onClick={() => onSelectStudent({ username: name })}
            >
              <i className="fas fa-user-slash text-red-600" aria-hidden="true" />
              <span className="ml-2 truncate text-white">{name}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
