import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  ChevronDown,
  ChevronRight,
  Flag,
  SquareTerminal,
} from 'lucide-react';
import styles from './Home.module.css';

export function HomeHeader({ signedIn }) {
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
          <a href="#how-it-works">How it works</a>
          <Link href="/education">For educators</Link>
        </div>
        <div className={styles.account}>
          {signedIn ? (
            <Link className={styles.outline} href="/dashboard">
              Dashboard
            </Link>
          ) : (
            <>
              <Link href="/login">Log in</Link>
              <Link className={styles.outline} href="/register">
                Sign up
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}

function Laurel() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 24" width="16" height="24">
      <path d="M5 7Q4 3 9 1Q10 5 5 7M3.6 11Q-.4 9 1.6 4.7Q4.6 7 3.6 11M4.5 15.5Q0 15 0 10.2Q4 11.5 4.5 15.5M7.8 19.5Q3 20.4 1.5 16Q6 16 7.8 19.5M14.5 22Q10.4 25 6.5 21Q11 19.8 14.5 22M4.7 11Q4.6 7.2 9.3 6.6Q8 10.5 4.7 11M5.8 15Q4.5 11.7 8.8 10Q9.1 13.1 5.8 15M9 18.5Q5.8 16.7 9.3 13Q10.8 15.6 9 18.5M13.1 20.4Q9.6 19.5 11 15Q13.9 16.8 13.1 20.4" />
    </svg>
  );
}

export function Hero({ signedIn }) {
  return (
    <>
      <section className={styles.hero} aria-labelledby="home-heading">
        <div className={styles.container}>
          <p className={styles.since}>
            <Laurel />
            Since 2019
            <Laurel />
          </p>
          <h1 id="home-heading">
            Learn cybersecurity <br />
            <span>one flag at a time.</span>
          </h1>
          <p className={styles.intro}>
            Solve capture the flag (CTF) challenges in your browser. Get hints
            when you’re stuck and track your progress as you go.
          </p>
          <div className={styles.actions}>
            <Link
              className={styles.primary}
              href={signedIn ? '/dashboard' : '/register'}
            >
              {signedIn ? 'Go to dashboard' : 'Create a free account'}
              <ArrowRight size={19} aria-hidden="true" />
            </Link>
            {signedIn ? (
              <Link className={styles.browse} href="/practice">
                Browse challenges <ChevronRight size={17} aria-hidden="true" />
              </Link>
            ) : (
              <a className={styles.browse} href="#community">
                Meet the community <ChevronDown size={17} aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
      </section>
      <p className={styles.creators}>
        <span>Created by engineers from</span>
        <Image
          src="/companies/jpmorgan.svg"
          alt="J.P. Morgan"
          width={140}
          height={30}
          unoptimized
        />
        <Image
          src="/companies/anduril.svg"
          alt="Anduril"
          width={130}
          height={25}
          unoptimized
        />
        <Image
          src="/companies/amazon.svg"
          alt="Amazon"
          width={102}
          height={34}
          unoptimized
        />
        <span>and more</span>
      </p>
      <ol
        id="how-it-works"
        className={styles.steps}
        aria-label="How CTFGuide works"
      >
        <li>
          <Flag aria-hidden="true" />
          <h2>Pick a challenge</h2>
          <p>
            Choose a topic like cryptography or forensics and start at your
            level.
          </p>
        </li>
        <li>
          <SquareTerminal aria-hidden="true" />
          <h2>Find the flag</h2>
          <p>
            Follow clues in the built-in terminal to find the hidden answer, or
            flag.
          </p>
        </li>
        <li>
          <BookOpen aria-hidden="true" />
          <h2>Compare solutions</h2>
          <p>
            Read other players’ writeups, ask questions, and share your
            approach.
          </p>
        </li>
      </ol>
    </>
  );
}
