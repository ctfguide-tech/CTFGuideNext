import Head from 'next/head';
import { StandardNav } from '@/components/StandardNav';
import { Footer } from '@/components/Footer';
import { PracticeNav } from '@/components/practice/PracticeNav';
import { ChallengeBreadcrumb } from '@/components/shared/ChallengeFormParts';

const pages = [
  { name: 'Hub', href: '/practice', current: false },
  { name: "Solving CTF's", href: '/guides/solve', current: true },
];

export default function CTFGuide() {
  return (
    <>
      <Head>
        <title>Learn - CTFGuide</title>
        <meta
          name="description"
          content="Cybersecurity made easy for everyone"
        />
      </Head>
      <StandardNav />

      <main>
        <div className=" w-full " style={{ backgroundColor: '#212121' }}>
          <div className="mx-auto my-auto flex h-28 text-center">
            <h1 className="mx-auto my-auto text-4xl font-semibold text-white">
              Guides
            </h1>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row">
          <div className="flex w-full max-w-7xl px-8 md:mx-auto md:h-screen md:w-1/5 md:justify-center md:px-16">
            <PracticeNav />
          </div>

          <div className="w-full border-l border-gray-800 px-8 text-neutral-200 md:w-4/5 xl:px-16">
            <ChallengeBreadcrumb
              homeHref="/dashboard"
              pages={pages}
              className="mx-auto mt-10 flex text-center"
            />

            <h1 className="mb-4 mt-5 text-3xl font-bold">Solving CTF’s</h1>
            <p className="mb-4 text-lg">
              To solve a CTF challenge, you typically need to gather
              information, find vulnerabilities to exploit, and escalate your
              privileges to extract a flag that proves you completed the
              challenge.
            </p>

            <h1 className="mb-4 mt-5 text-2xl font-bold text-blue-500">
              Gathering Information
            </h1>
            <p className="mb-4 text-lg">
              The first step in solving a CTF challenge is to gather
              information. This can be done by reading the challenge
              description, looking at the source code, and using tools like nmap
              to scan the target.
            </p>
            <img
              src="/solve1.png"
              alt="Gathering information using CTF challenge tools"
              className="mx-auto"
              width={400}
            />

            <h1 className="mb-4 mt-5 text-2xl font-bold text-blue-500">
              Locating the Flag
            </h1>
            <p className="mb-4 text-lg">
              The flag for challenges are always going to be one string of text.
              If you think you&apos;ve arrived to a spot where the flag might be,
              look for the word &quot;flag&quot;.
            </p>
            <img
              src="/solve2.png"
              alt="Locating a flag string inside challenge output"
              width={600}
              className="mx-auto mt-10"
            />
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
