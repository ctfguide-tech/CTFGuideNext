import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { StandardNav } from '@/components/StandardNav';
import { Footer } from '@/components/Footer';
import { ProfileIdentity } from '@/components/profile/player/ProfileIdentity';
import { Activity } from '@/components/profile/player/Activity';
import { Portfolio } from '@/components/profile/player/Portfolio';
import { PlayerStats } from '@/components/profile/player/PlayerStats';
import { useProfileData } from '@/components/profile/player/useProfileData';
import styles from '@/components/profile/player/Player.module.css';

function Loading() {
  return (
    <div className={styles.loading} role="status">
      <span className="sr-only">Loading profile…</span>
    </div>
  );
}

function Player({ username }) {
  const { profile, user, visible, rank, points, activity, collections } = useProfileData(username);
  if (profile.loading) return <Loading />;
  if (!visible) {
    const missing = !profile.error || [404, 409].includes(profile.error.status);
    return (
      <section className={styles.unavailable} role="status">
        <h1>{missing ? 'Profile unavailable' : 'Couldn’t load this profile'}</h1>
        {missing ? (
          <Link className={styles.secondary} href="/leaderboards">
            Browse leaderboards
          </Link>
        ) : (
          <button type="button" className={styles.secondary} onClick={profile.reload}>
            Try again
          </button>
        )}
      </section>
    );
  }
  return (
    <>
      <Head>
        <title>{user.username} · CTFGuide</title>
      </Head>
      <ProfileIdentity user={user} />
      <div className={styles.layout}>
        <PlayerStats rank={rank} points={points} solved={collections.solved} />
        <Activity activity={activity} createdAt={user.createdAt} />
        <Portfolio collections={collections} username={user.username} />
      </div>
    </>
  );
}

export default function UserProfile() {
  const router = useRouter();
  const target = router.query.user;
  return (
    <>
      <Head>
        <title>Player profile · CTFGuide</title>
      </Head>
      <StandardNav />
      <main className={styles.page}>
        {router.isReady && typeof target === 'string' ? (
          <Player key={target} username={target} />
        ) : (
          <Loading />
        )}
      </main>
      <Footer />
    </>
  );
}
