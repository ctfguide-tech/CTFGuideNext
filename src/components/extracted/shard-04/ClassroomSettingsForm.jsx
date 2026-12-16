import { StudentRosterPicker } from './StudentRosterPicker';

export function ClassroomSettingsForm({
  classCode,
  numberOfSeats,
  onNumberOfSeatsChange,
  nameOfClassroom,
  onNameOfClassroomChange,
  isOpen,
  onIsOpenChange,
  emailDomain,
  onEmailDomainChange,
  inviteEmail,
  onInviteEmailChange,
  onInviteLink,
  inviteActivated,
  inviteLink,
  description,
  onDescriptionChange,
  searchInput,
  onSearchInputChange,
  filteredStudents,
  blackListedStudents,
  selectedStudent,
  onSelectStudent,
  onCopyValue,
}) {
  return (
    <div className="grid grid-cols-1 gap-y-6 sm:grid-cols-6 sm:gap-x-6">
      <div className="sm:col-span-6">
        <p className="mt-1 text-sm text-white">
          All changes will be applied after clicking the save button
        </p>
      </div>

      <div className="sm:col-span-6">
        <div className="mx-auto mb-4 text-center">
          <p className="mt-3 text-white">
            Invite students to your group by sharing the join code.
          </p>
          <div className="mx-auto mt-2 flex w-1/3 items-center justify-center gap-2 rounded-lg bg-neutral-800 p-2">
            <p className="text-center text-white" style={{ fontSize: '20px' }}>
              {classCode}
            </p>
            <button
              type="button"
              onClick={() => onCopyValue(classCode)}
              aria-label="Copy join code"
              className="text-white hover:text-neutral-400"
            >
              <i className="far fa-copy" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      <div className="sm:col-span-3">
        <label
          htmlFor="number-of-seats"
          className="block text-sm font-medium leading-6 text-white"
        >
          Number of seats
        </label>
        <input
          id="number-of-seats"
          type="text"
          autoComplete="off"
          value={numberOfSeats}
          onChange={(e) => {
            if (/^[0-9]*$/.test(e.target.value)) {
              onNumberOfSeatsChange(e.target.value);
            }
          }}
          className="mt-2 block w-full rounded-md border-none bg-neutral-800 py-1.5 text-white shadow-sm sm:text-sm sm:leading-6"
        />
      </div>

      <div className="sm:col-span-3">
        <label
          htmlFor="classroom-name"
          className="block text-sm font-medium leading-6 text-white"
        >
          Name of classroom
        </label>
        <input
          id="classroom-name"
          type="text"
          autoComplete="off"
          value={nameOfClassroom}
          onChange={(e) => onNameOfClassroomChange(e.target.value)}
          className="mt-2 block w-full rounded-md border-none bg-neutral-800 py-1.5 text-white shadow-sm sm:text-sm sm:leading-6"
        />
      </div>

      <div className="sm:col-span-3">
        <label
          htmlFor="classroom-status"
          className="block text-sm font-medium leading-6 text-white"
        >
          Classroom status
        </label>
        <select
          id="classroom-status"
          value={isOpen}
          onChange={(e) => onIsOpenChange(e.target.value)}
          className="mt-2 block w-full rounded-md border-none bg-neutral-800 py-1.5 text-white shadow-sm sm:text-sm sm:leading-6"
        >
          <option value="open">Open</option>
          <option value="close">Close</option>
        </select>
      </div>

      <div className="sm:col-span-3">
        <label
          htmlFor="email-domain"
          className="block text-sm font-medium leading-6 text-white"
        >
          Email Domain
        </label>
        <input
          id="email-domain"
          type="text"
          autoComplete="off"
          value={emailDomain}
          onChange={(e) => onEmailDomainChange(e.target.value)}
          className="mt-2 block w-full rounded-md border-none bg-neutral-800 py-1.5 text-white shadow-sm sm:text-sm sm:leading-6"
        />
      </div>

      <div className="sm:col-span-6">
        <label
          htmlFor="invite-teacher-email"
          className="block text-sm font-medium leading-6 text-white"
        >
          Invite a Teacher (Enter the email of the user you want to invite)
        </label>
        <div className="mt-2 flex rounded-md shadow-sm">
          <input
            id="invite-teacher-email"
            name="username"
            type="email"
            value={inviteEmail}
            onChange={(e) => onInviteEmailChange(e.target.value)}
            placeholder="johnDoe@ctfguide.com"
            className="block w-full rounded-md border-none bg-neutral-800 py-1.5 text-white shadow-sm sm:text-sm sm:leading-6"
          />
          <button
            type="button"
            className="ml-4 rounded-lg bg-blue-600 px-2 py-1 text-white hover:bg-blue-600/50"
            onClick={onInviteLink}
          >
            invite
          </button>
        </div>
        <div className="mt-2 flex items-center rounded-lg bg-black p-2">
          <p
            className="text-white"
            style={{
              fontSize: '15px',
              color: inviteActivated ? 'white' : 'gray',
            }}
          >
            {inviteLink}
          </p>
          <div className="ml-auto">
            <button
              type="button"
              onClick={() => onCopyValue(inviteLink)}
              aria-label="Copy invite link"
              className="text-white hover:text-neutral-400"
            >
              <i className="far fa-copy" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      <div className="sm:col-span-6">
        <label
          htmlFor="classroom-description"
          className="block text-sm font-medium leading-6 text-white"
        >
          Classroom Description
        </label>
        <div className="mt-2">
          <textarea
            id="classroom-description"
            name="bio"
            value={description}
            onChange={(e) => onDescriptionChange(e.target.value)}
            rows={6}
            className="block w-full rounded-md border-0 border-none bg-neutral-800 text-white shadow-sm placeholder:text-slate-400 focus:ring-2 focus:ring-inset focus:ring-blue-500 sm:py-1.5 sm:text-sm sm:leading-6"
          />
        </div>
        <p className="mt-3 text-sm text-white">Brief description for your classroom.</p>
      </div>

      <StudentRosterPicker
        searchInput={searchInput}
        onSearchInputChange={onSearchInputChange}
        filteredStudents={filteredStudents}
        blackListedStudents={blackListedStudents}
        selectedStudent={selectedStudent}
        onSelectStudent={onSelectStudent}
      />
    </div>
  );
}
