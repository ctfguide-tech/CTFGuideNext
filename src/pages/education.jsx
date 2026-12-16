import Head from 'next/head';
import Image from 'next/image';
import Link from 'next/link';
import { useContext, useState } from 'react';
import { ArrowRight, Check, ChevronDown, GraduationCap } from 'lucide-react';
import { Context } from '@/context';
import { HomeHeader, HomeFooter } from '@/components/home/HomeLayout';
import { SecondaryFeatures } from '@/components/home/SecondaryFeatures';
import home from '@/components/home/Home.module.css';
import styles from '@/components/home/Education.module.css';

const semesterRate = 10;

function SchoolLogos() {
  return (
    <ul className={styles.schools} aria-label="Schools and universities">
      <li>
        <Image
          src="/schools/garnet-valley.webp"
          width={54}
          height={54}
          alt=""
          unoptimized
        />
        <span>
          Garnet Valley
          <br />
          High School
        </span>
      </li>
      <li>
        <Image
          src="/schools/dcts.jpg"
          width={106}
          height={66}
          alt="Delaware County Technical Schools"
          unoptimized
        />
      </li>
      <li>
        <Image
          src="/schools/penn-state.svg"
          width={184}
          height={53}
          alt="Pennsylvania State University"
          unoptimized
        />
      </li>
      <li>
        <Image
          src="/schools/uc-berkeley.svg"
          width={205}
          height={38}
          alt="UC Berkeley"
          unoptimized
        />
      </li>
    </ul>
  );
}

function Plan({ name, price, term, features }) {
  return (
    <div className={styles.plan}>
      <h3>{name}</h3>
      <p className={styles.rate}>
        <strong>${price}</strong> {term}
      </p>
      <ul>
        {features.map((feature) => (
          <li key={feature}>
            <Check size={18} aria-hidden="true" />
            {feature}
          </li>
        ))}
      </ul>
    </div>
  );
}

function CostEstimate() {
  const [count, setCount] = useState('1');
  const students = Number(count);
  const valid =
    Number.isSafeInteger(students * semesterRate) &&
    Number.isInteger(students) &&
    students > 0;

  return (
    <div className={styles.estimate}>
      <h3>EDU cost estimate</h3>
      <label htmlFor="studentCount">Number of students</label>
      <input
        type="number"
        id="studentCount"
        name="studentCount"
        min="1"
        inputMode="numeric"
        value={count}
        onChange={(event) => setCount(event.target.value)}
        onBlur={() => setCount(valid ? String(students) : '1')}
      />
      <div className={styles.total}>
        Per semester
        <output htmlFor="studentCount" aria-label="Estimated semester cost">
          {valid
            ? '$' + (students * semesterRate).toLocaleString('en-US')
            : '—'}
        </output>
      </div>
      <a className={home.primary} href="mailto:staff@ctfguide.com">
        Contact sales <ArrowRight size={18} aria-hidden="true" />
      </a>
    </div>
  );
}

export default function Education() {
  const { username } = useContext(Context);
  const signedIn = Boolean(username);

  return (
    <div className={home.page}>
      <Head>
        <title>CTFGuide Education | Cybersecurity labs for educators</title>
        <meta
          name="description"
          content="Teach cybersecurity with browser-based labs, replay student submissions, and review AI grading and feedback with CTFGuide Education."
        />
      </Head>
      <HomeHeader signedIn={signedIn} education />
      <main>
        <section
          className={`${home.hero} ${styles.hero}`}
          aria-labelledby="education-heading"
        >
          <div className={home.container}>
            <p className={home.since}>
              <GraduationCap size={21} aria-hidden="true" />
              CTFGuide Education
            </p>
            <h1 id="education-heading">
              Teach cybersecurity <br />
              <span>with hands-on labs.</span>
            </h1>
            <p className={home.intro}>
              Give your students a lab they can open in a browser. Replay their
              sessions, review submissions, and give feedback.
            </p>
            <div className={home.actions}>
              <a className={home.primary} href="#pricing">
                View plans <ArrowRight size={19} aria-hidden="true" />
              </a>
              <a className={home.browse} href="#secondary-features">
                Explore teaching tools{' '}
                <ChevronDown size={17} aria-hidden="true" />
              </a>
            </div>
            {!signedIn && (
              <p className={styles.learner}>
                Learning on your own?{' '}
                <Link href="/register">Sign up for free</Link>
              </p>
            )}
          </div>
        </section>
        <div className={home.container}>
          <SchoolLogos />
          <SecondaryFeatures />
          <section
            className={styles.section}
            id="pricing"
            aria-labelledby="pricing-heading"
          >
            <h2 id="pricing-heading">Plans for educators</h2>
            <div className={styles.pricing}>
              <Plan
                name="Free"
                price={0}
                term="forever"
                features={[
                  'Unlimited students',
                  'Full cybersecurity curriculum',
                  'Community support',
                ]}
              />
              <Plan
                name="CTFGuide EDU"
                price={semesterRate}
                term="per student, per semester"
                features={[
                  'Everything in Free',
                  'AI grading and feedback',
                  'Priority support',
                ]}
              />
              <CostEstimate />
            </div>
          </section>
        </div>
      </main>
      <HomeFooter education />
    </div>
  );
}
