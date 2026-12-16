import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { PlayerPodium } from './PlayerPodium';
import styles from './Home.module.css';

export function Community({ leaders, signedIn }) {
  return (
    <section
      className={styles.community}
      id="community"
      aria-labelledby="community-heading"
    >
      <div>
        <h2 id="community-heading">Meet our community</h2>
        <p>
          CTFGuide started in a high school cybersecurity club in 2019. Since
          then, <strong>3K+ members</strong> have joined to solve challenges and
          share what they learn.
        </p>
        <Link
          className={styles.primary}
          href={signedIn ? '/leaderboards' : '/register'}
        >
          {signedIn ? 'View leaderboard' : 'Join the community for free'}
          <ArrowRight size={18} aria-hidden="true" />
        </Link>
      </div>
      {leaders.length > 0 && <PlayerPodium leaders={leaders} />}
    </section>
  );
}
