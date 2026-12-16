import Head from 'next/head';
import Link from 'next/link';
import { useContext } from 'react';
import { Context } from '@/context';
import { Hero, HomeHeader } from '@/components/home/Hero';
import { Community } from '@/components/home/Community';
import { getHomeCommunity } from '@/utils/homeCommunity';
import styles from '@/components/home/Home.module.css';

const title = 'CTFGuide | Learn cybersecurity with hands-on CTF challenges';
const description =
  'Practice cybersecurity in your browser with capture the flag challenges, interactive labs, hints, and community writeups. Create a free CTFGuide account.';

export async function getStaticProps() {
  const community = await getHomeCommunity();
  return {
    props: { community },
    revalidate: community.members && community.leaders.length ? 900 : 60,
  };
}

export default function Home({ community }) {
  const { username } = useContext(Context);
  const signedIn = Boolean(username);

  return (
    <div className={styles.page}>
      <Head>
        <title>{title}</title>
        <meta name="description" content={description} />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
        <meta
          property="og:image"
          content="https://ctfguide.com/newSiteBanner.png"
        />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://ctfguide.com/" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={title} />
        <meta name="twitter:description" content={description} />
        <meta
          name="twitter:image"
          content="https://ctfguide.com/newSiteBanner.png"
        />
      </Head>
      <HomeHeader signedIn={signedIn} />
      <main>
        <Hero signedIn={signedIn} />
        <Community {...community} signedIn={signedIn} />
      </main>
      <footer className={styles.footer}>
        <span suppressHydrationWarning>
          © {new Date().getFullYear()} CTFGuide
        </span>
        <nav aria-label="Footer">
          <Link href="/education">For educators</Link>
          <Link href="/careers">Careers</Link>
          <Link href="/privacy-policy">Privacy</Link>
          <Link href="/terms-of-service">Terms</Link>
        </nav>
      </footer>
    </div>
  );
}
