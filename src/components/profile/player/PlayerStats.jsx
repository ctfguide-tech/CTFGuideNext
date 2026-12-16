import Link from 'next/link';
import { Trophy, Zap } from 'lucide-react';
import { formatNumber } from '@/utils/formatters';
import { categories, label } from './useProfileData';
import { ResourceState } from './Shared';
import styles from './Player.module.css';

export const levels = {
  BEGINNER: '#75b2ff',
  EASY: '#51d5aa',
  MEDIUM: '#f4bd5d',
  HARD: '#fa8287',
  INSANE: '#b69afa',
  IMPOSSIBLE: '#f394d3',
};

function Breakdown({ items }) {
  const totals = new Map();
  const skills = new Map();
  for (const item of items) {
    const level = item.difficulty || 'UNRATED';
    totals.set(level, (totals.get(level) || 0) + 1);
    for (const name of categories(item)) {
      skills.set(name, (skills.get(name) || 0) + 1);
    }
  }
  const ordered = [...skills.entries()].sort(([a, x], [b, y]) => y - x || a.localeCompare(b));
  const slices = [...new Set([...Object.keys(levels).slice(0, 5), ...totals.keys()])];
  let offset = 0;
  const chart = slices.map((level) => {
    const start = offset;
    offset += ((totals.get(level) || 0) / items.length) * 100;
    return (levels[level] || '#a4aab5') + ' ' + start + '% ' + offset + '%';
  });

  return (
    <>
      <div className={styles.breakdown}>
        <div className={styles.donut} style={{ background: 'conic-gradient(' + chart.join(',') + ')' }}>
          <div>
            <strong>{formatNumber(items.length)}</strong>
            <span>Solved</span>
          </div>
        </div>
        <dl className={styles.legend}>
          {slices.map((level) => (
            <div key={level}>
              <dt>
                <i style={{ background: levels[level] || '#a4aab5' }} />
                {label(level)}
              </dt>
              <dd>{formatNumber(totals.get(level) || 0)}</dd>
            </div>
          ))}
        </dl>
      </div>
      {ordered.length > 0 && (
        <div className={styles.skills}>
          <h2 className={styles.heading}>Skills</h2>
          {ordered.map(([name, count]) => (
            <div key={name}>
              <div className={styles.row}>
                <span>{name}</span>
                <strong>{formatNumber(count)}</strong>
              </div>
              <div className={styles.track} aria-hidden>
                <div style={{ width: (count / items.length) * 100 + '%' }} />
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}

export function PlayerStats({ rank, points, solved }) {
  const position = Number(rank.data?.rank);
  const score = points.data?.totalPoints;
  return (
    <aside className={styles.stats} aria-label="Player statistics">
      <div className={styles.metrics}>
        <Link href="/leaderboards" title="View leaderboards">
          <span>
            <Trophy size={16} aria-hidden />
            Global rank
          </span>
          <strong>
            {rank.loading || rank.error ? '—' : position > 0 ? '#' + formatNumber(position) : 'Unranked'}
          </strong>
        </Link>
        <div>
          <span>
            <Zap size={16} aria-hidden />
            Points
          </span>
          <strong>{Number.isFinite(score) ? formatNumber(score) : '—'}</strong>
        </div>
      </div>
      {(rank.error || points.error) && (
        <button
          type="button"
          className={styles.link}
          onClick={() => {
            rank.reload();
            points.reload();
          }}
        >
          Reload scores
        </button>
      )}
      <section className={styles.difficulty}>
        <h2 className={styles.heading}>Challenge difficulty</h2>
        {!solved.items ? (
          <ResourceState resource={solved} name="statistics" />
        ) : solved.items.length ? (
          <Breakdown items={solved.items} />
        ) : (
          <p className={styles.hint}>
            Difficulty and skill breakdowns appear after the first public solve.
          </p>
        )}
      </section>
    </aside>
  );
}
