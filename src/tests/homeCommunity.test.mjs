import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getHomeCommunity } from '../utils/homeCommunity.js';

test('homepage only publishes the member count and three public leaderboard entries', async (t) => {
  const user = {
    username: 'player',
    status: 'ACTIVE',
    role: 'USER',
    email: 'hidden@example.com',
    id: 'private',
  };
  const leaderboard = [
    { user: { ...user, status: 'SUSPENDED' }, totalPoints: 500 },
    { user: { ...user, role: 'DISABLED' }, totalPoints: 460 },
    ...[400, 390, 350, 300].map((totalPoints) => ({
      user: { ...user, username: 'player' + totalPoints },
      totalPoints,
    })),
  ];
  t.mock.method(globalThis, 'fetch', async (url) =>
    Response.json(
      url.endsWith('/users?size=5')
        ? { totalEntries: 120, result: [user] }
        : { leaderboard },
    ),
  );
  assert.deepEqual(await getHomeCommunity(), {
    members: 120,
    leaders: [
      { rank: 3, username: 'player400', points: 400 },
      { rank: 4, username: 'player390', points: 390 },
      { rank: 5, username: 'player350', points: 350 },
    ],
  });
});

test('community data degrades independently without invented counts or players', async (t) => {
  t.mock.method(globalThis, 'fetch', async (url) => {
    if (url.endsWith('/leaderboard')) throw new Error('timeout');
    return Response.json({ totalEntries: 234 });
  });
  assert.deepEqual(await getHomeCommunity(), { members: 234, leaders: [] });
  globalThis.fetch.mock.mockImplementation(
    async () => new Response(null, { status: 503 }),
  );
  assert.deepEqual(await getHomeCommunity(), { members: null, leaders: [] });
  globalThis.fetch.mock.mockImplementation(async () =>
    Response.json({ totalEntries: -1, leaderboard: [null, {}] }),
  );
  assert.deepEqual(await getHomeCommunity(), { members: null, leaders: [] });
});
