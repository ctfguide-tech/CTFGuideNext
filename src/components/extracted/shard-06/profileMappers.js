export const MOCK_ACTIVITY_DATA = [
  { date: '2024-01-01', count: 0, level: 0 },
  { date: '2024-12-21', count: 0, level: 0 },
];

export const INITIAL_COMPLETION_DATA = [
  { name: 'Beginner', amount: 0, color: '#3b82f6', textColor: 'text-blue-500' },
  { name: 'Easy', amount: 0, color: '#10b981', textColor: 'text-green-500' },
  { name: 'Medium', amount: 0, color: '#f59e0b', textColor: 'text-orange-500' },
  { name: 'Hard', amount: 0, color: '#ef4444', textColor: 'text-red-500' },
  { name: 'Insane', amount: 0, color: '#8b5cf6', textColor: 'text-purple-500' },
];

export function buildYearActivityData(data, year) {
  const yearStart = new Date(year, 0, 1);
  const yearEnd = new Date(year, 11, 31);

  const activityMap = new Map(
    data
      .filter((activity) => {
        const activityDate = new Date(activity.date);
        return activityDate >= yearStart && activityDate <= yearEnd;
      })
      .map((activity) => [activity.date, activity])
  );

  const yearData = [];
  for (let d = new Date(yearStart); d <= yearEnd; d.setDate(d.getDate() + 1)) {
    const dateStr = d.toISOString().split('T')[0];
    const existingActivity = activityMap.get(dateStr);

    yearData.push({
      date: dateStr,
      count: existingActivity ? existingActivity.count : 0,
      level: existingActivity ? existingActivity.level : 0,
    });
  }

  return yearData;
}

export function mapCategoryChallenges(response) {
  return [
    { name: 'Forensics', completed: response.forensicsChallenges?.length || 0 },
    { name: 'Crypto', completed: response.cryptographyChallenges?.length || 0 },
    { name: 'RE', completed: response.reverseEngineeringChallenges?.length || 0 },
    { name: 'Web', completed: response.webChallenges?.length || 0 },
    { name: 'Pwn', completed: response.pwnChallenges?.length || 0 },
    { name: 'Pgrming', completed: response.programmingChallenges?.length || 0 },
    { name: 'Basic', completed: response.basicChallenges?.length || 0 },
    { name: 'Other', completed: response.otherChallenges?.length || 0 },
  ];
}

export function mapCompletionBreakdown(resp) {
  return [
    {
      name: 'Beginner',
      amount: resp.beginnerChallenges?.length || 0,
      color: '#3b82f6',
      textColor: 'text-blue-500',
    },
    {
      name: 'Easy',
      amount: resp.easyChallenges?.length || 0,
      color: '#10b981',
      textColor: 'text-green-500',
    },
    {
      name: 'Medium',
      amount: resp.mediumChallenges?.length || 0,
      color: '#f59e0b',
      textColor: 'text-orange-500',
    },
    {
      name: 'Hard',
      amount: resp.hardChallenges?.length || 0,
      color: '#ef4444',
      textColor: 'text-red-500',
    },
    {
      name: 'Insane',
      amount: resp.insaneChallenges?.length || 0,
      color: '#8b5cf6',
      textColor: 'text-purple-500',
    },
  ];
}
