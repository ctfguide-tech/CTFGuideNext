// Profile URLs are user-controlled. Only embed CTFGuide's public uploads.
export const publicAvatar =
  /^https:\/\/imagedelivery\.net\/1Dym4oPRvM_5USnDWCdSCw\/[0-9a-fA-F]{8}(?:-[0-9a-fA-F]{4}){3}-[0-9a-fA-F]{12}\/public$/;

async function readLeaderboard() {
  try {
    const response = await fetch(
      process.env.NEXT_PUBLIC_API_URL + '/leaderboard',
      { signal: AbortSignal.timeout(3000) },
    );
    if (response.ok) return await response.json();
  } catch {
    // A community API outage should never prevent registration.
  }
  return null;
}

// Only these public fields should reach the homepage HTML and Next.js data.
export async function getHomeCommunity() {
  const scores = await readLeaderboard();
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
      const leader = {
        rank: index + 1,
        username: user.username,
        points: totalPoints,
      };
      if (
        typeof user.profileImage === 'string' &&
        publicAvatar.test(user.profileImage)
      ) {
        leader.profileImage = user.profileImage;
      }
      leaders.push(leader);
      if (leaders.length === 3) break;
    }
  }
  return { leaders };
}
