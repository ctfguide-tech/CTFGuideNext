import Link from 'next/link';

export function EditAssignmentForm({
  classCode,
  name,
  setName,
  description,
  setDescription,
  dueDate,
  setDueDate,
  dueTime,
  setDueTime,
  aiObjectives,
  setAiObjectives,
  totalPoints,
  setTotalPoints,
  category,
  setCategory,
  latePenalty,
  setLatePenalty,
  isOpen,
  setIsOpen,
  onOpenConfirm,
  onEditChallenge,
}) {
  return (
    <div id="general" className="">
      <div className="mx-auto flex max-w-6xl">
        <div className="flex-1 xl:overflow-y-auto">
          <div className="max-w-4.5xl mx-auto px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
            <div className="flex">
              <h1 className="text-3xl font-bold tracking-tight text-white">
                Editing Assignment &ldquo;{name}&rdquo;
              </h1>

              <div className="ml-auto">
                <Link
                  href={`/groups/${classCode}/home`}
                  className="inline-flex items-center rounded-lg bg-blue-600 px-2 py-1 text-white hover:bg-blue-600/50"
                  style={{ fontSize: '15px' }}
                >
                  <i
                    className="fa fa-arrow-left mr-1"
                    style={{ color: 'white' }}
                    aria-hidden="true"
                  />
                  Back
                </Link>
              </div>
            </div>

            <div className="mt-6 space-y-8">
              <div className="grid grid-cols-1 gap-y-6 sm:grid-cols-6 sm:gap-x-6">
                <div className="sm:col-span-6">
                  <p className="mt-1 text-sm text-white">
                    All changes will be applied after clicking the save button
                  </p>
                </div>

                <div className="sm:col-span-3">
                  <label
                    htmlFor="assignment-total-points"
                    className="block text-sm font-medium leading-6 text-white"
                  >
                    Total Points
                  </label>
                  <input
                    id="assignment-total-points"
                    type="number"
                    autoComplete="off"
                    value={totalPoints}
                    onChange={(e) => setTotalPoints(e.target.value)}
                    className="mt-2 block w-full rounded-md border-none bg-neutral-800 py-1.5 text-white shadow-sm sm:text-sm sm:leading-6"
                  />
                </div>

                <div className="sm:col-span-3">
                  <label
                    htmlFor="assignment-name"
                    className="block text-sm font-medium leading-6 text-white"
                  >
                    Assignment Title
                  </label>
                  <input
                    id="assignment-name"
                    type="text"
                    autoComplete="off"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="mt-2 block w-full rounded-md border-none bg-neutral-800 py-1.5 text-white shadow-sm sm:text-sm sm:leading-6"
                  />
                </div>

                <div className="sm:col-span-3">
                  <label
                    htmlFor="assignment-due-date"
                    className="block text-sm font-medium leading-6 text-white"
                  >
                    Due Date
                  </label>
                  <input
                    id="assignment-due-date"
                    type="date"
                    autoComplete="off"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="mt-2 block w-full rounded-md border-none bg-neutral-800 py-1.5 text-white shadow-sm sm:text-sm sm:leading-6"
                  />
                </div>

                <div className="sm:col-span-3">
                  <label
                    htmlFor="assignment-due-time"
                    className="block text-sm font-medium leading-6 text-white"
                  >
                    Time
                  </label>
                  <input
                    id="assignment-due-time"
                    type="time"
                    autoComplete="off"
                    value={dueTime}
                    onChange={(e) => setDueTime(e.target.value)}
                    className="mt-2 block w-full rounded-md border-none bg-neutral-800 py-1.5 text-white shadow-sm sm:text-sm sm:leading-6"
                  />
                </div>

                <div className="sm:col-span-6">
                  <label
                    htmlFor="assignment-ai-objectives"
                    className="block text-sm font-medium leading-6 text-white"
                  >
                    AI Objectives
                  </label>
                  <div className="mt-2">
                    <textarea
                      id="assignment-ai-objectives"
                      name="aiObjectives"
                      value={aiObjectives}
                      onChange={(e) => setAiObjectives(e.target.value)}
                      rows={3}
                      className="block w-full rounded-md border-0 border-none bg-neutral-800 text-white shadow-sm placeholder:text-slate-400 focus:ring-2 focus:ring-inset focus:ring-blue-500 sm:py-1.5 sm:text-sm sm:leading-6"
                    />
                  </div>
                </div>

                <div className="sm:col-span-3">
                  <label
                    htmlFor="assignment-status"
                    className="block text-sm font-medium leading-6 text-white"
                  >
                    Assignment Status
                  </label>
                  <select
                    id="assignment-status"
                    value={isOpen ? 'open' : 'close'}
                    onChange={(e) => setIsOpen(e.target.value === 'open')}
                    className="mt-2 block w-full rounded-md border-none bg-neutral-800 py-1.5 text-white shadow-sm sm:text-sm sm:leading-6"
                  >
                    <option value="open">Open</option>
                    <option value="close">Closed</option>
                  </select>
                </div>

                <div className="sm:col-span-3">
                  <label
                    htmlFor="assignment-category"
                    className="block text-sm font-medium leading-6 text-white"
                  >
                    Assignment Category
                  </label>
                  <select
                    id="assignment-category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="mt-2 block w-full rounded-md border-none bg-neutral-800 py-1.5 text-white shadow-sm sm:text-sm sm:leading-6"
                  >
                    <option value="test">Test</option>
                    <option value="quiz">Quiz</option>
                    <option value="homework">Homework</option>
                    <option value="assessment">Assessment</option>
                  </select>
                </div>

                <div className="sm:col-span-6">
                  <label
                    htmlFor="assignment-description"
                    className="block text-sm font-medium leading-6 text-white"
                  >
                    Assignment Description
                  </label>
                  <div className="mt-2">
                    <textarea
                      id="assignment-description"
                      name="description"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      rows={3}
                      className="block w-full rounded-md border-0 border-none bg-neutral-800 text-white shadow-sm placeholder:text-slate-400 focus:ring-2 focus:ring-inset focus:ring-blue-500 sm:py-1.5 sm:text-sm sm:leading-6"
                    />
                  </div>
                  <div className="p-1 sm:col-span-3">
                    <label
                      htmlFor="assignment-late-penalty"
                      className="block text-sm font-medium leading-6 text-white"
                    >
                      Late Penalty (%)
                    </label>
                    <input
                      id="assignment-late-penalty"
                      type="number"
                      autoComplete="off"
                      value={latePenalty}
                      onChange={(e) => setLatePenalty(e.target.value)}
                      className="mt-2 block w-full rounded-md border-none bg-neutral-800 py-1.5 text-white shadow-sm sm:text-sm sm:leading-6"
                    />
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onOpenConfirm('save')}
                className="ml-4 rounded-lg bg-blue-600 px-2 py-1 text-white hover:bg-blue-700"
              >
                Save
              </button>
              <button
                type="button"
                className="ml-4 rounded-lg bg-blue-600 px-2 py-1 text-white hover:bg-blue-700"
                onClick={onEditChallenge}
              >
                Edit Challenge
              </button>
              <button
                type="button"
                onClick={() => onOpenConfirm('delete')}
                className="ml-4 rounded-lg bg-red-600 px-2 py-1 text-white hover:bg-red-600/50"
              >
                Delete Assignment
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
