import Head from 'next/head';
import { useContext } from 'react';
import { Context } from '@/context';
import { HomeHeader, HomeFooter } from '@/components/home/HomeLayout';
import home from '@/components/home/Home.module.css';
import styles from '@/components/home/Story.module.css';

export default function About() {
  const { username } = useContext(Context);

  return (
    <div className={`${home.page} ${styles.page}`}>
      <Head>
        <title>About CTFGuide</title>
        <meta
          name="description"
          content="Pranav Ramesh started CTFGuide in high school in 2019. Read how it grew and meet the people who helped build it."
        />
      </Head>
      <HomeHeader signedIn={Boolean(username)} about />
      <main className={styles.story}>
        <article>
          <h1>About CTFGuide</h1>
          <p className={styles.byline}>A note from Pranav Ramesh</p>
          <p>
            I started CTFGuide in 2019, when I was still in high school. It’s
            been amazing to watch it grow and see what people do here, from
            solving their first challenge to writing one of their own.
          </p>
          <p>
            Along the way, we received funding from Penn State and Bullmont
            Capital. I’m grateful for that early support and for everyone who
            helped build CTFGuide.
          </p>
          <p>
            These days, CTFGuide is free to use. I work on it in my spare time
            because it’s fun, and because I want to keep the spirit of cyber
            alive.
          </p>
          <p>Thanks for being part of it.</p>
        </article>
        <aside aria-label="Contributors">
          <section>
            <h2>Current developer</h2>
            <p>Pranav Ramesh</p>
          </section>
          <section>
            <h2>Former developers</h2>
            <ul>
              <li>Abhi Byreddy</li>
              <li>Jiaming Wang</li>
              <li>David Youm</li>
            </ul>
          </section>
          <section>
            <h2>Former advisor</h2>
            <p>Mish Adelanwa</p>
          </section>
        </aside>
      </main>
      <HomeFooter />
    </div>
  );
}
