import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getHomeCommunity } from '../utils/homeCommunity.js';

test('homepage only fetches the leaderboard and publishes three public entries', async (t) => {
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
  const request = t.mock.method(globalThis, 'fetch', async () =>
    Response.json({ leaderboard }),
  );
  assert.deepEqual(await getHomeCommunity(), {
    leaders: [
      { rank: 3, username: 'player400', points: 400 },
      { rank: 4, username: 'player390', points: 390 },
      { rank: 5, username: 'player350', points: 350 },
    ],
  });
  assert.equal(request.mock.callCount(), 1);
  assert.match(request.mock.calls[0].arguments[0], /\/leaderboard$/);
});

test('homepage only embeds public profile images from CTFGuide’s Cloudflare account', async (t) => {
  const account = '1Dym4oPRvM_5USnDWCdSCw';
  const id = '12345678-1234-1234-1234-123456789abc';
  const avatar = 'https://imagedelivery.net/' + account + '/' + id + '/public';
  const user = { username: 'player', status: 'ACTIVE', profileImage: avatar };
  t.mock.method(globalThis, 'fetch', async () =>
    Response.json({ leaderboard: [{ user, totalPoints: 120 }] }),
  );
  const leader = { rank: 1, username: 'player', points: 120 };
  assert.deepEqual((await getHomeCommunity()).leaders, [
    { ...leader, profileImage: avatar },
  ]);

  for (const invalid of [
    null,
    [avatar],
    avatar.replace('https:', 'http:'),
    avatar.replace('.net/', '.net.example.org/'),
    avatar.replace(account, 'another-account'),
    avatar.replace(id, 'not-an-upload'),
    avatar.replace('/public', '/private'),
    avatar + '?extra=tracking',
    avatar + '#fragment',
  ]) {
    user.profileImage = invalid;
    assert.deepEqual((await getHomeCommunity()).leaders, [leader]);
  }
});

test('homepage omits players when leaderboard data is unavailable or malformed', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => {
    throw new Error('timeout');
  });
  assert.deepEqual(await getHomeCommunity(), { leaders: [] });
  globalThis.fetch.mock.mockImplementation(
    async () => new Response(null, { status: 503 }),
  );
  assert.deepEqual(await getHomeCommunity(), { leaders: [] });
  globalThis.fetch.mock.mockImplementation(async () =>
    Response.json({ leaderboard: [null, {}] }),
  );
  assert.deepEqual(await getHomeCommunity(), { leaders: [] });
});
