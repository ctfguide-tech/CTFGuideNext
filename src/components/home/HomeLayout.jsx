import Image from 'next/image';
import Link from 'next/link';
import styles from './Home.module.css';

export function HomeHeader({ signedIn, education, about }) {
  return (
    <header className={styles.header}>
      <nav aria-label="Main" className={styles.nav}>
        <Link className={styles.brand} href="/" aria-label="CTFGuide home">
          <Image
            alt=""
            width={27}
            height={32}
            src="/darkLogocrop.png"
            unoptimized
            priority
          />
          CTFGuide
        </Link>
        <div className={styles.links}>
          {education ? (
            <>
              <a href="#secondary-features">Teaching tools</a>
              <a href="#pricing">Pricing</a>
            </>
          ) : (
            <>
              <Link href={about ? '/#how-it-works' : '#how-it-works'}>
                How it works
              </Link>
              <Link href="/education">For educators</Link>
            </>
          )}
        </div>
        <div className={styles.account}>
          {signedIn ? (
            <Link className={styles.outline} href="/dashboard">
              Dashboard
            </Link>
          ) : (
            <>
              <Link href="/login">Log in</Link>
              {education ? (
                <a className={styles.outline} href="#pricing">
                  Get started
                </a>
              ) : (
                <Link className={styles.outline} href="/register">
                  Sign up
                </Link>
              )}
            </>
          )}
        </div>
      </nav>
    </header>
  );
}

export function HomeFooter({ education }) {
  return (
    <footer className={styles.footer}>
      <span suppressHydrationWarning>
        © {new Date().getFullYear()} CTFGuide
      </span>
      <nav aria-label="Footer">
        {education ? (
          <Link href="/">For learners</Link>
        ) : (
          <Link href="/education">For educators</Link>
        )}
        <Link href="/careers">About</Link>
        <Link href="/privacy-policy">Privacy</Link>
        <Link href="/terms-of-service">Terms</Link>
      </nav>
    </footer>
  );
}
