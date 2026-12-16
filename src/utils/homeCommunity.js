// Only these public fields should reach the homepage HTML and Next.js data.
async function readPublic(path) {
  try {
    const response = await fetch(process.env.NEXT_PUBLIC_API_URL + path, {
      signal: AbortSignal.timeout(3000),
    });
    if (response.ok) return await response.json();
  } catch {
    // A community API outage should never prevent registration.
  }
  return null;
}

export async function getHomeCommunity() {
  const [directory, scores] = await Promise.all([
    readPublic('/users?size=5'),
    readPublic('/leaderboard'),
  ]);
  const count = directory?.totalEntries;
  const leaders = [];
  if (Array.isArray(scores?.leaderboard)) {
    for (const [index, entry] of scores.leaderboard.entries()) {
      const { user, totalPoints } = entry ?? {};
      if (
        user?.status !== 'ACTIVE' ||
        user.role === 'DISABLED' ||
        typeof user.username !== 'string' ||
        !/^[a-z0-9_-]{1,32}$/i.test(user.username) ||
        !Number.isSafeInteger(totalPoints) ||
        totalPoints <= 0
      )
        continue;
      leaders.push({
        rank: index + 1,
        username: user.username,
        points: totalPoints,
      });
      if (leaders.length === 3) break;
    }
  }
  return {
    members: Number.isSafeInteger(count) && count > 0 ? count : null,
    leaders,
  };
}
