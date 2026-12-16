import { useContext, useEffect, useState } from 'react';
import Head from 'next/head';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, ChevronRight, RefreshCw, Search, Trophy, X } from 'lucide-react';
import { StandardNav } from '@/components/StandardNav';
import { Footer } from '@/components/Footer';
import { PlayerPodium } from '@/components/home/PlayerPodium';
import { Context } from '@/context';
import { fetchJson } from '@/utils/request';
import { publicAvatar } from '@/utils/homeCommunity';
import s from '@/components/leaderboards/Leaderboard.module.css';

const periods = { all: 'All time', '7d': '7 days', '30d': '30 days' };
const format = value => value.toLocaleString('en-US', { maximumFractionDigits: 2 });

function Avatar({ player }) {
  const [failed, setFailed] = useState(false);
  return (
    <span className={s.avatar} aria-hidden>
      {failed || !player.profileImage ? player.username.slice(0, 2).toUpperCase() : (
        <Image src={player.profileImage} width={36} height={36} unoptimized alt="" onError={() => setFailed(true)} />
      )}
    </span>
  );
}

function Standing({ standing, username, players, onJump }) {
  const gap = standing?.ahead == null ? null : Math.ceil(standing.ahead - standing.points);
  return (
    <section className={s.standing} aria-labelledby="standing-title">
      <h2 id="standing-title">Your standing</h2>
      {standing ? (
        <>
          <div className={s.personal}>
            <strong>#{format(standing.rank)}</strong>
            <span>of {format(players)}</span>
            <b>{format(standing.points)} pts</b>
          </div>
          <p>{standing.rank === 1 ? 'You’re leading the board.' : gap === 0
            ? 'You’re tied on points with the player ahead.'
            : gap > 0 ? `${format(gap)} ${gap === 1 ? 'point' : 'points'} behind #${format(standing.rank - 1)}.` : username}</p>
        </>
      ) : <p>Solve a challenge to earn your first points for this period.</p>}
      {standing && standing.rank <= 50 ? (
        <button type="button" onClick={onJump}>Find me on the board <ArrowRight size={15} aria-hidden /></button>
      ) : (
        <Link href="/practice">Practice challenges <ArrowUpRight size={15} aria-hidden /></Link>
      )}
    </section>
  );
}

function Rankings({ data, period, username }) {
  const [query, setQuery] = useState('');
  const [showMe, setShowMe] = useState(false);
  const players = data.leaderboard.map(({ user, rank, totalPoints }, i) => ({
    rank: rank || i + 1, username: user.username, points: totalPoints, role: user.role,
    profileImage: publicAvatar.test(user.profileImage) ? user.profileImage : '',
  }));
  const filter = query.trim().toLowerCase();
  const matches = players.filter(p => p.username.toLowerCase().includes(filter));
  const standing = data.standing ?? players.find(p => p.username === username);
  useEffect(() => {
    if (!showMe) return;
    const me = document.getElementById('my-rank');
    me?.scrollIntoView({ block: 'center' });
    me?.querySelector('a')?.focus({ preventScroll: true });
    setShowMe(false);
  }, [showMe]);

  if (!players.length) return (
    <div className={s.blank}>
      <Trophy aria-hidden size={28} />
      <h2>No scores yet</h2>
      <p>Be the first to complete a challenge for this period.</p>
      <Link href="/practice">Practice challenges <ArrowRight size={16} aria-hidden /></Link>
    </div>
  );

  return (
    <div className={s.grid}>
      <aside>
        <div className={s.podium}>
          <PlayerPodium leaders={players.slice(0, 3)} period={periods[period]} profiles />
        </div>
        {username && <Standing standing={standing} players={data.players ?? players.length} username={username}
          onJump={() => { setQuery(''); setShowMe(true); }} />}
      </aside>
      <section className={s.board} aria-labelledby="players-heading">
        <div className={s.toolbar}>
          <h2 id="players-heading">Top {players.length} <span>{players.length === 1 ? 'player' : 'players'}</span></h2>
          <div className={s.search}>
            <Search size={16} aria-hidden />
            <input type="search" aria-label="Search ranked players" placeholder="Find a player" value={query}
              maxLength={64} onChange={e => setQuery(e.target.value)} />
            {query && <button type="button" aria-label="Clear search" onClick={() => setQuery('')}><X size={16} aria-hidden /></button>}
          </div>
        </div>
        {matches.length ? (
          <table>
            <thead><tr><th scope="col">Rank</th><th scope="col">Player</th><th scope="col">Points</th></tr></thead>
            <tbody>
              {matches.map(player => {
                const mine = player.username === username;
                return (
                  <tr key={player.username} id={mine ? 'my-rank' : undefined} data-mine={mine}>
                    <td><span className={s.rank} data-rank={player.rank}>{player.rank}</span></td>
                    <th scope="row">
                      <Link href={`/users/${encodeURIComponent(player.username)}`} className={s.profile}>
                        <Avatar player={player} />
                        <span className={s.username} title={player.username}>{player.username}</span>
                        {mine && <span className={s.you}>You</span>}
                        {player.role === 'ADMIN' && <span className={s.admin}>Admin</span>}
                        {player.role === 'PRO' && <span className={s.pro}>Pro</span>}
                      </Link>
                    </th>
                    <td>{format(player.points)} <ChevronRight size={15} aria-hidden /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : (
          <div className={s.blank} role="status">
            <h3>No matching players</h3>
            <p>Search by username within these rankings.</p>
            <button type="button" onClick={() => setQuery('')}>Clear search</button>
          </div>
        )}
      </section>
    </div>
  );
}

export default function Leaderboards() {
  const { username } = useContext(Context);
  const [period, setPeriod] = useState('all');
  const [result, setResult] = useState(null);
  const [revision, setRevision] = useState(0);
  const selected = result?.period === period && result?.revision === revision ? result : null;
  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    let current = true;
    async function load() {
      let rankings;
      try {
        const response = await fetchJson(`${process.env.NEXT_PUBLIC_API_URL}/leaderboard?period=${period}`, {
          includeAuth: true, cache: 'no-store', signal: controller.signal,
        });
        if (response.ok && Array.isArray(response.data?.leaderboard)) rankings = response.data;
      } catch {
        // Preserve the period so a retry returns to the same board.
      } finally {
        clearTimeout(timer);
      }
      if (current) setResult({ period, revision, rankings });
    }
    load();
    return () => { current = false; clearTimeout(timer); controller.abort(); };
  }, [period, revision]);
  return (
    <div className={s.page}>
      <Head><title>Leaderboards | CTFGuide</title></Head>
      <StandardNav />
      <main className={s.main}>
        <header className={s.header}>
          <div>
            <h1>Leaderboards</h1>
            <p>{period === 'all' ? 'Ranked by total challenge points.' : `Ranked by challenge points earned in the last ${periods[period]}.`}</p>
          </div>
          <div className={s.periods} role="group" aria-label="Ranking period">
            {Object.entries(periods).map(([value, label]) => (
              <button type="button" key={value} aria-pressed={period === value} onClick={() => setPeriod(value)}>{label}</button>
            ))}
          </div>
        </header>
        {!selected ? <div role="status" className={s.loading}>Loading rankings…</div> : selected.rankings ? (
          <Rankings key={period} data={selected.rankings} username={username} period={period} />
        ) : (
          <div role="alert" className={s.blank}>
            <h2>Couldn’t load the leaderboard</h2>
            <button type="button" onClick={() => setRevision(revision + 1)}><RefreshCw size={15} aria-hidden /> Try again</button>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
