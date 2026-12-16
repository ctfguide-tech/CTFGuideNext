import Head from 'next/head';
import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';

export default function Enterprise() {
  return (
    <>
      <Head>
        <title>Enterprise - CTFGuide</title>
        <meta
          name="description"
          content="Cybersecurity made easy for everyone"
        />
      </Head>

      <Header />
      <main>
        <div className="mx-auto mt-20 mb-20 w-full max-w-6xl text-center">
          <div className="bg-neutral-800 py-10 rounded-lg">
            <p className="mt-2 text-5xl font-bold text-white">
              CTFGuide for Universities
            </p>
            <p className="mt-2 text-2xl font-bold text-white">
              Realtime AI powered insight into your students&apos; cybersecurity skills.
            </p>
          </div>
          <div className="grid grid-cols-2 mt-10">
            <div className="text-center mx-auto">
              <img src="/group6.png" alt="CTFGuide university platform overview" />
            </div>
            <div>
              <h1 className="text-white text-6xl text-right">Create.</h1>
              <h1 className="text-white text-6xl text-right">Assign.</h1>
              <h1 className="text-white text-6xl text-right">Analyze.</h1>

              <br />
              <br />
              <br />
              <br />
              <br />
              <br />
              <img className="mt-30" src="/group9.png" alt="Student cybersecurity skill analytics" />
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}
