import { Menu } from '@headlessui/react';

const ASSIGNMENT_CATEGORIES = ['Test', 'Quiz', 'Homework', 'Assessment'];

const ASSIGNMENT_TYPE_OPTIONS = [
  {
    id: 'customChallenge',
    title: 'Custom Challenge',
    description: 'Create a new CTF challenge with AI-assisted grading',
    iconClass: 'fas fa-hand-sparkles mb-4 text-3xl text-orange-500',
  },
  {
    id: 'dynamicLab',
    title: 'Dynamic Lab',
    description: 'Create an AI-graded simulated security environment',
    iconClass: 'fas fa-robot mb-4 text-3xl text-green-500',
  },
];

export function AssignmentBasicFields({
  title,
  setTitle,
  assignmentPoints,
  setAssignmentPoints,
  selectedCategory,
  setSelectedCategory,
  description,
  setDescription,
}) {
  const handlePointsChange = (e) => {
    const raw = e.target.value;
    if (raw === '') {
      setAssignmentPoints('');
      return;
    }
    const parsed = Number.parseInt(raw, 10);
    if (!Number.isNaN(parsed)) {
      setAssignmentPoints(parsed);
    }
  };

  return (
    <>
      <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-3">
        <div>
          <label
            htmlFor="assignment-title"
            className="block text-sm font-medium text-neutral-300"
          >
            Assignment Title
          </label>
          <input
            id="assignment-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="mt-2 w-full rounded-lg border border-neutral-800 bg-neutral-800 px-4 py-2 text-white placeholder-neutral-500 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            placeholder="ex. Capture Flag 1"
          />
        </div>

        <div>
          <label
            htmlFor="assignment-points"
            className="block text-sm font-medium text-neutral-300"
          >
            Points
          </label>
          <input
            id="assignment-points"
            type="number"
            value={assignmentPoints}
            onChange={handlePointsChange}
            className="mt-2 w-full rounded-lg border border-neutral-800 bg-neutral-800 px-4 py-2 text-white placeholder-neutral-500 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            placeholder="100"
          />
        </div>

        <div>
          <span
            id="assignment-category-label"
            className="block text-sm font-medium text-neutral-300"
          >
            Category
          </span>
          <Menu as="div" className="relative mt-2">
            <Menu.Button
              aria-labelledby="assignment-category-label"
              className="w-full rounded-lg border border-neutral-800 bg-neutral-800 px-4 py-2 text-left text-white focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              {selectedCategory || 'Select category'}
            </Menu.Button>
            <Menu.Items className="absolute z-10 mt-1 w-full rounded-lg border border-neutral-700 bg-neutral-800 py-1 shadow-lg">
              {ASSIGNMENT_CATEGORIES.map((category) => (
                <Menu.Item key={category}>
                  {({ active }) => (
                    <button
                      type="button"
                      onClick={() => setSelectedCategory(category)}
                      className={`w-full px-4 py-2 text-left text-sm ${
                        active ? 'bg-neutral-700 text-white' : 'text-neutral-300'
                      }`}
                    >
                      {category}
                    </button>
                  )}
                </Menu.Item>
              ))}
            </Menu.Items>
          </Menu>
        </div>
      </div>

      <div className="mt-6">
        <label
          htmlFor="assignment-description"
          className="block text-sm font-medium text-neutral-300"
        >
          Description
        </label>
        <textarea
          id="assignment-description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={4}
          className="mt-2 w-full rounded-lg border border-neutral-800 bg-neutral-800 px-4 py-2 text-white placeholder-neutral-500 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          placeholder="Enter assignment description..."
        />
      </div>
    </>
  );
}

export function AssignmentTypeSelector({ selectedOption, setSelectedOption }) {
  return (
    <div className="mt-8">
      <h3 className="mb-4 text-lg font-medium text-white">Assignment Type</h3>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-lg cursor-not-allowed opacity-50 bg-neutral-800 px-2 py-2 text-center border-2 border-neutral-800">
          <div className="p-6 text-center">
            <i className="fas fa-globe mb-4 text-3xl text-neutral-500" aria-hidden="true" />
            <h3 className="text-lg font-medium text-neutral-300">Existing Challenge</h3>
            <p className="mt-2 text-sm text-neutral-400">
              Coming soon - Choose from community challenges
            </p>
          </div>
        </div>

        {ASSIGNMENT_TYPE_OPTIONS.map((option) => {
          const isSelected = selectedOption === option.id;
          return (
            <button
              key={option.id}
              type="button"
              onClick={() => setSelectedOption(option.id)}
              aria-pressed={isSelected}
              className={`cursor-pointer rounded-lg transition-colors text-center ${
                isSelected
                  ? 'border-2 border-blue-500 bg-neutral-800'
                  : 'border border-neutral-800 bg-neutral-800 hover:border-neutral-700'
              }`}
            >
              <div className="p-6 text-center">
                <i className={option.iconClass} aria-hidden="true" />
                <h3 className="text-lg font-medium text-white">{option.title}</h3>
                <p className="mt-2 text-sm text-neutral-400">{option.description}</p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function AssignmentScheduleFields({
  dueDate,
  setDueDate,
  time,
  setTime,
  latePenalty,
  setLatePenalty,
}) {
  const handleLatePenaltyChange = (e) => {
    const raw = e.target.value;
    if (raw === '') {
      setLatePenalty('');
      return;
    }
    const parsed = Number.parseInt(raw, 10);
    if (Number.isNaN(parsed)) return;
    setLatePenalty(parsed < 0 ? '0' : raw);
  };

  return (
    <>
      <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2">
        <div>
          <label
            htmlFor="assignment-due-date"
            className="block text-sm font-medium text-neutral-300"
          >
            Due Date
          </label>
          <input
            id="assignment-due-date"
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="mt-2 w-full rounded-lg border border-neutral-800 bg-neutral-800 px-4 py-2 text-white focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>
        <div>
          <label
            htmlFor="assignment-due-time"
            className="block text-sm font-medium text-neutral-300"
          >
            Due Time
          </label>
          <input
            id="assignment-due-time"
            type="time"
            value={time}
            onChange={(e) => setTime(e.target.value)}
            className="mt-2 w-full rounded-lg border border-neutral-800 bg-neutral-800 px-4 py-2 text-white focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>
      </div>

      <div className="mt-6">
        <label
          htmlFor="assignment-late-penalty"
          className="block text-sm font-medium text-neutral-300"
        >
          Late Penalty (%)
        </label>
        <input
          id="assignment-late-penalty"
          type="number"
          value={latePenalty}
          onChange={handleLatePenaltyChange}
          className="mt-2 w-full max-w-[200px] rounded-lg border border-neutral-800 bg-neutral-800 px-4 py-2 text-white placeholder-neutral-500 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          placeholder="Enter penalty percentage"
        />
      </div>
    </>
  );
}
