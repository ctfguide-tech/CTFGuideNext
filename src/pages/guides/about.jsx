import Head from 'next/head';
import Link from 'next/link';
import { StandardNav } from '@/components/StandardNav';
import { Footer } from '@/components/Footer';
import { PracticeNav } from '@/components/practice/PracticeNav';
import { ChallengeBreadcrumb } from '@/components/shared/ChallengeFormParts';
import { ArrowRightIcon } from '@heroicons/react/24/outline';

const pages = [
  { name: 'Hub', href: '/practice', current: false },
  { name: 'About CTFGuide', href: '/guides/about', current: true },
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
        <div className="w-full" style={{ backgroundColor: '#212121' }}>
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
            <div className="mt-5 rounded-md px-4 py-4">
              <h1 className="mb-2 text-3xl font-bold">What is CTFGuide?</h1>
              <p className="mb-8 text-xl text-blue-500">
                Hello there, we&apos;re so happy to have you here!
              </p>
              <p className="mb-4 text-lg">
                We are CTFGuide, a platform to help you master cybersecurity
                through a personalized and community-based approach.
                <br />
              </p>
              <p className="mb-4 text-lg">
                We offer cloud terminals, hundreds of practice problems, and
                competitions that allow you to enhance your cybersecurity
                skills. We use AI-driven feedback to help you identify your
                strengths and weaknesses so you can improve your skills!
                <br />
              </p>
            </div>
            <div className="rounded-md px-4 py-4">
              <h1 className="mb-3 mt-5 text-3xl font-bold">What is &quot;CTF&quot;?</h1>
              <p className="mb-2 text-2xl text-blue-500">
                CTF = Capture The Flag
              </p>
              <p className="mb-8 text-lg">
                <span className="font-semibold">Capture The Flag</span> is a
                type of cybersecurity challenge problem where people use
                analytical skills, network and security tools, and computer
                environments to solve problems.
                <br />
                <br />
                Solving these challenges can help you get familiar with real
                world cybersecurity tools as well as build your critical
                thinking and analytical skills!
              </p>
              <p className="mb-2 text-2xl text-blue-500">
                State of the CTF World
              </p>
              <p className="mb-4 text-lg">
                A lot of people play CTFs for fun and CTFs are also a
                cornerstone of competitive cybersecurity events.
                <br />
                In fact, our founding team comes from this background. Our
                founder, Pranav, was a big time player in University of
                Delaware&apos;s Blue Hen CTF in 2019/2020.
              </p>
              <img
                className="mb-8 mt-4 w-1/6"
                src="/organization.png"
                alt="CTFGuide founding team and university community"
              />
              <p className="mb-2 text-2xl text-blue-500">Where next?</p>
              <p className="mb-4 text-lg">
                Aside from competitive cybersecurity and education, the concept
                of simulating realistic scenarios is incredibly important for
                evaluating skillsets.
                <br />
                <br />
                CTFGuide is a data-centric, simplicity-loving team of cyber
                enthusiasts and cloud engineers aiming to revolutionize skills
                evaluation in cybersecurity.
              </p>
            </div>
            <div className="rounded-md px-4 py-4">
              <h1 className="mb-3 mt-5 text-3xl font-bold">
                Our Principles 🏆
              </h1>
              <p className="mt-6 text-2xl text-blue-500">Simplicity</p>
              <p className="mb-4 text-lg text-white">
                We aim to be as beginner friendly as possible.
              </p>
              <img className="mb-8 h-16" src="/practice.png" alt="Simplicity principle emblem" />
              <p className="text-2xl text-blue-500">Accessibility</p>
              <p className="mb-4 text-lg text-white">
                We&apos;re free to use, from anywhere, forever.
              </p>
              <img className="mb-8 h-16" src="/free.png" alt="Accessibility principle emblem" />
              <p className="text-2xl text-blue-500">Data-Driven</p>
              <p className="mb-4 text-lg text-white">
                We use data to help you discover your skills and interests with
                us!
              </p>
              <img className="mb-8 h-16" src="/stats.png" alt="Data-driven skills emblem" />
            </div>
            <div className="rounded-md px-4 py-4">
              <h1 className="mb-3 mt-5 text-3xl font-bold">Get Started!</h1>
              <Link href="/guides/solve" className="flex">
                <p className="mt-4 text-2xl text-blue-400 hover:text-blue-300">
                  Learn how to solve your first CTF
                </p>
                <ArrowRightIcon
                  className="ml-2 mt-5 block h-6 w-6 text-blue-400 hover:text-blue-300"
                  aria-hidden="true"
                />
              </Link>
              <Link href="/guides/create" className="flex">
                <p className="mt-4 text-2xl text-blue-400 hover:text-blue-300">
                  Create a CTF challenge
                </p>
                <ArrowRightIcon
                  className="ml-2 mt-5 block h-6 w-6 text-blue-400 hover:text-blue-300"
                  aria-hidden="true"
                />
              </Link>
              <Link href="/guides/approve" className="flex">
                <p className="mt-4 text-2xl text-blue-400 hover:text-blue-300">
                  Getting a CTF challenge approved
                </p>
                <ArrowRightIcon
                  className="ml-2 mt-5 block h-6 w-6 text-blue-400 hover:text-blue-300"
                  aria-hidden="true"
                />
              </Link>
            </div>
            <p className="mt-10 rounded-md bg-neutral-800 px-4 py-2">
              Join our{' '}
              <a
                href="https://discord.gg/q3hgRBvgkX"
                target="_blank"
                rel="noopener noreferrer"
                className="cursor-pointer text-blue-500 hover:underline"
              >
                Discord Community
              </a>{' '}
              to get updates and chat with fellow hackers!
            </p>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
