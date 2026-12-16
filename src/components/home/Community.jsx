import Link from 'next/link';
import { ArrowRight, Trophy } from 'lucide-react';
import styles from './Home.module.css';

export function Community({ members, leaders, signedIn }) {
  return (
    <section
      className={styles.community}
      id="community"
      aria-labelledby="community-heading"
    >
      <div>
        <h2 id="community-heading">Meet our community</h2>
        <p>
          CTFGuide grew out of a high school cybersecurity club in 2019.{' '}
          {members && (
            <>
              Today, <strong>{members.toLocaleString('en-US')} members</strong>{' '}
              call it home.
            </>
          )}{' '}
          Players create challenges, write guides, and help each other get
          unstuck.
        </p>
        <Link
          className={styles.primary}
          href={signedIn ? '/leaderboards' : '/register'}
        >
          {signedIn ? 'View leaderboard' : 'Join the community for free'}
          <ArrowRight size={18} aria-hidden="true" />
        </Link>
      </div>
      {leaders.length > 0 && (
        <div className={styles.board}>
          <div className={styles.boardHeading}>
            <Trophy size={19} aria-hidden="true" />
            <h3>Top players</h3>
            <span>All time</span>
          </div>
          <ol aria-label="Top players by points">
            {leaders.map(({ rank, username, points }) => (
              <li key={rank}>
                <span className={styles.rank}>#{rank}</span>
                <span aria-hidden="true" className={styles.avatar}>
                  {username.slice(0, 2).toUpperCase()}
                </span>
                <span className={styles.name}>{username}</span>
                <span className={styles.points}>
                  {points.toLocaleString('en-US')} pts
                </span>
              </li>
            ))}
          </ol>
        </div>
      )}
    </section>
  );
}
