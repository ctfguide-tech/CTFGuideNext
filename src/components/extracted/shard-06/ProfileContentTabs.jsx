import ActivityCalendar from 'react-activity-calendar';
import CreatedChallenges from '@/components/profile/v2/CreatedChallenges';
import SolvedChallenges from '@/components/profile/v2/SolvedChallenges';
import Badges from '@/components/profile/v2/Badges';
import Writeups from '@/components/profile/v2/Writeups';

const PROFILE_TABS = [
  'SOLVED CHALLENGES',
  'WRITEUPS',
  'CREATED CHALLENGES',
  'BADGES',
];

const MOBILE_PROFILE_TABS = [
  'LIKED CHALLENGES',
  'WRITEUPS',
  'CREATED CHALLENGES',
  'BADGES',
];

function TabPanel({ activeTab, user }) {
  switch (activeTab) {
    case 'SOLVED CHALLENGES':
      return (
        <>
          <h2 className="text-xl font-bold text-white">SOLVED CHALLENGES</h2>
          {user && <SolvedChallenges user={user} />}
        </>
      );
    case 'WRITEUPS':
      return (
        <>
          <h2 className="text-xl font-bold text-white">WRITEUPS</h2>
          {user && <Writeups user={user} />}
        </>
      );
    case 'CREATED CHALLENGES':
      return (
        <>
          <h2 className="text-xl font-bold text-white">CREATED CHALLENGES</h2>
          <CreatedChallenges user={user} />
        </>
      );
    case 'BADGES':
      return (
        <>
          <h2 className="text-xl font-bold text-white">BADGES</h2>
          {user && <Badges user={user} />}
        </>
      );
    default:
      return null;
  }
}

export function ProfileContentTabs({
  user,
  activeTab,
  setActiveTab,
  selectedYear,
  onYearChange,
  activityData,
}) {
  const currentYear = new Date().getFullYear();
  const years = Array.from(
    { length: currentYear - 2023 + 1 },
    (_, i) => 2023 + i
  ).reverse();

  return (
    <div className="grid grid-cols-1 gap-y-4 pt-4">
      <div>
        <div className="pb-2">
          <ul className="hidden w-full list-none text-neutral-500 md:flex">
            {PROFILE_TABS.map((tab) => (
              <li key={tab} className="mr-4">
                <button
                  type="button"
                  className={`cursor-pointer ${
                    activeTab === tab ? 'border-blue-600 font-semibold text-blue-600' : ''
                  }`}
                  onClick={() => setActiveTab(tab)}
                >
                  {tab}
                </button>
              </li>
            ))}
          </ul>
          <label htmlFor="profile-tab-select" className="sr-only">
            Profile section
          </label>
          <select
            id="profile-tab-select"
            className="w-full rounded border-none bg-neutral-800 px-4 text-neutral-50 md:hidden"
            value={activeTab}
            onChange={(e) => setActiveTab(e.target.value)}
          >
            {MOBILE_PROFILE_TABS.map((tab) => (
              <option key={tab} value={tab}>
                {tab}
              </option>
            ))}
          </select>
        </div>

        <div className="border-t-4 border-blue-600 bg-neutral-800 px-4 py-4">
          {user !== undefined && user !== null && <TabPanel activeTab={activeTab} user={user} />}
        </div>

        <div className="w-full">
          <div className="text-white">
            <div className="mt-4 w-full border-t-4 border-blue-600 bg-neutral-800 px-4 py-4">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-xl font-bold text-white">ACTIVITY CALENDAR</h2>
                <label htmlFor="activity-year-select" className="sr-only">
                  Activity year
                </label>
                <select
                  id="activity-year-select"
                  value={selectedYear}
                  onChange={(e) => onYearChange(Number.parseInt(e.target.value, 10))}
                  className="rounded border-none bg-neutral-700 px-3 py-1 text-white focus:ring-2 focus:ring-blue-500"
                >
                  {years.map((year) => (
                    <option key={year} value={year}>
                      {year}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex justify-center">
                {activityData && (
                  <ActivityCalendar
                    data={activityData}
                    showMonthLabels={true}
                    theme={{
                      light: ['#1f1f1f', '#c0d7ff', '#93bfff', '#66a7ff', '#3a8fff'],
                      dark: ['#1f1f1f', '#c0d7ff', '#93bfff', '#66a7ff', '#3a8fff'],
                      level4: '#3a8fff',
                    }}
                  />
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
