import Link from 'next/link';

function ClassroomCardContent({ classroom, showUnpaidBadge }) {
  return (
    <>
      <div className="flex items-center justify-between mb-4">
        <h3 className="truncate text-xl font-semibold text-white">{classroom.name}</h3>
        {showUnpaidBadge && !classroom.isPayedFor && (
          <span className="inline-flex items-center rounded-full bg-red-400/10 px-3 py-1 text-xs font-medium text-red-400">
            <i className="fas fa-times-circle mr-1" aria-hidden="true" />
            Unpaid
          </span>
        )}
      </div>
      <div className="flex items-center space-x-6 text-neutral-400">
        <div className="flex items-center">
          <i className="fas fa-user-shield mr-2" aria-hidden="true" />
          <span>{classroom.teachers?.length || 0} Teachers</span>
        </div>
        <div className="flex items-center">
          <i className="fas fa-users mr-2" aria-hidden="true" />
          <span>{classroom.students?.length || 0} Students</span>
        </div>
      </div>
    </>
  );
}

export default function ClassroomSection({
  title,
  isLoading,
  classrooms,
  emptyIconClass,
  emptyTitle,
  emptySubtitle,
  emptyAction,
  requirePaid = false,
}) {
  return (
    <div className="mt-12 mb-6">
      <h2 className="text-2xl font-semibold text-white mb-4">{isLoading ? null : title}</h2>
      {!isLoading && classrooms.length === 0 ? (
        <div className="flex items-center space-x-3 text-neutral-400 bg-neutral-800/30 rounded-lg p-6 border border-neutral-700/50">
          <div className="w-12 h-12 bg-neutral-700/50 rounded-full flex items-center justify-center">
            <i className={`${emptyIconClass} text-xl text-neutral-400`} aria-hidden="true" />
          </div>
          <div className="flex-1">
            <p className="font-medium text-white">{emptyTitle}</p>
            <p className="text-sm text-neutral-400">{emptySubtitle}</p>
          </div>
          {emptyAction}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {classrooms.map((classroom) => {
            const key = classroom.classCode || classroom.id || classroom.name;
            const canOpen = !requirePaid || classroom.isPayedFor;
            const cardClasses =
              'animate__fadeIn animate__animated block rounded-lg bg-neutral-800/90 p-6 hover:bg-neutral-800 transition-colors duration-200 border border-neutral-700/50';

            return canOpen ? (
              <Link key={key} href={`/groups/${classroom.classCode}/home`} className={cardClasses}>
                <ClassroomCardContent classroom={classroom} showUnpaidBadge={requirePaid} />
              </Link>
            ) : (
              <div key={key} className={cardClasses}>
                <ClassroomCardContent classroom={classroom} showUnpaidBadge={requirePaid} />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
