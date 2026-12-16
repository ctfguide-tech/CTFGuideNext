import { useEffect, useState } from 'react';
import { Popover, Transition } from '@headlessui/react';
import {
  Bars3Icon,
  ChevronDownIcon,
  AcademicCapIcon,
  BuildingOfficeIcon,
} from '@heroicons/react/24/outline';
import TextLoop from 'react-text-loop';
import Link from 'next/link';
import { Logo } from '@/components/Logo';
import Banner from '@/components/home/Banner';
import { MobileNavDialog } from '@/components/shared/MobileNavDialog';
import { HeroActivityFeed } from '@/components/extracted/shard-04/HeroActivityFeed';

const navigation = [];

const ACTIVITY_FEED = [
  {
    userName: 'laphatize',
    challengeName: 'Excel-lently Hidden',
    profilePic: 'https://avatars.githubusercontent.com/u/190905122?s=160&v=4',
  },
  {
    userName: 'herronjo',
    challengeName: 'Trading Bananas',
    profilePic:
      'https://imagedelivery.net/1Dym4oPRvM_5USnDWCdSCw/1bd03d05-1057-48fc-3d3f-b3ed512cb500/public',
  },
  {
    userName: 'thunderbird',
    challengeName: 'Sneaky Cat ',
    profilePic:
      'https://imagedelivery.net/1Dym4oPRvM_5USnDWCdSCw/3b312b5f-c90d-490d-80d0-e52b367d4400/public',
  },
  {
    userName: 'stevestef',
    challengeName: 'Pretty Obvious',
    profilePic:
      'https://imagedelivery.net/1Dym4oPRvM_5USnDWCdSCw/3e75c7a3-dfe9-47cc-0d46-736187e62400/public',
  },
];

export function Hero() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [visibleCards, setVisibleCards] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setVisibleCards((prev) => (prev < ACTIVITY_FEED.length ? prev + 1 : prev));
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  return (
    <div className="bg-neutral-900">
      <header className="holiday-lights absolute inset-x-0 top-0 z-50">
        <Banner />

        <nav className="flex items-center justify-between p-6 lg:px-8" aria-label="Global">
          <div className="flex lg:flex-1">
            <Link href="/" aria-label="Home">
              <Logo className="h-10 w-auto" />
            </Link>
          </div>
          <div className="hidden items-center gap-x-5 sm:flex md:gap-x-8">
            <Popover className="relative">
              {({ open }) => (
                <>
                  <Popover.Button className="flex items-center gap-x-1 text-white focus:outline-none">
                    Solutions
                    <ChevronDownIcon
                      className={`${
                        open ? 'rotate-180 transform' : ''
                      } h-5 w-5 transition-transform duration-150 ease-in-out`}
                      aria-hidden="true"
                    />
                  </Popover.Button>
                  <Transition
                    enter="transition duration-100 ease-out"
                    enterFrom="transform scale-95 opacity-0"
                    enterTo="transform scale-100 opacity-100"
                    leave="transition duration-75 ease-out"
                    leaveFrom="transform scale-100 opacity-100"
                    leaveTo="transform scale-95 opacity-0"
                  >
                    <Popover.Panel className="absolute left-1/2 z-10 mt-3 w-screen max-w-md -translate-x-1/2 transform px-2 sm:px-0">
                      <div className="overflow-hidden rounded-lg shadow-lg ring-1 ring-black ring-opacity-5">
                        <div className="relative grid gap-6 bg-neutral-900 px-5 py-6 bg-blend-overlay sm:gap-8 sm:p-8">
                          <Link
                            href="/education"
                            className="-m-3 block rounded-md p-3 transition duration-150 ease-in-out hover:bg-neutral-800"
                          >
                            <div className="flex items-start">
                              <AcademicCapIcon className="mt-1 mr-3 h-8 w-8 text-blue-500" aria-hidden="true" />
                              <div>
                                <p className="pb-1 text-base font-medium text-white">
                                  <span className="font-semibold">CTFGuide</span> Education
                                </p>
                                <p className="text-sm text-white">
                                  A platform for learning and training cybersecurity skills in the
                                  classroom.
                                </p>
                              </div>
                            </div>
                          </Link>
                          <div className="-m-3 block rounded-md p-3 transition duration-150 ease-in-out hover:bg-neutral-800">
                            <div className="flex items-start">
                              <BuildingOfficeIcon className="mt-1 mr-3 h-6 w-6 text-blue-500" aria-hidden="true" />
                              <div className="flex-grow">
                                <div className="flex items-center justify-between text-base font-medium text-white">
                                  <span>
                                    <span className="font-semibold">CTFGuide</span> Enterprise
                                  </span>
                                  <span className="rounded-full bg-blue-800 px-2 text-xs text-white">
                                    Coming Soon
                                  </span>
                                </div>
                                <p className="text-sm text-white">
                                  Train your team to defend against real-world threats.
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </Popover.Panel>
                  </Transition>
                </>
              )}
            </Popover>
            <Link href="/careers" className="text-white">
              Company
            </Link>
          </div>
          <div className="flex lg:hidden">
            <button
              type="button"
              className="-m-2.5 inline-flex items-center justify-center rounded-md p-2.5 text-gray-400"
              onClick={() => setMobileMenuOpen(true)}
            >
              <span className="sr-only">Open main menu</span>
              <Bars3Icon className="h-6 w-6" aria-hidden="true" />
            </button>
          </div>
          <div className="hidden lg:flex lg:gap-x-12">
            {navigation.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className="text-sm font-semibold leading-6 text-white"
              >
                {item.name}
              </Link>
            ))}
          </div>
          <div className="hidden gap-x-4 lg:flex lg:flex-1 lg:justify-end">
            <Link href="/register" className="px-4 py-1 text-sm font-semibold leading-6 text-white">
              Create an account
            </Link>
            <Link
              href="/login"
              className="border border-white px-4 py-1 text-sm font-semibold leading-6 text-white hover:bg-white hover:text-black"
            >
              Log in <span aria-hidden="true">&rarr;</span>
            </Link>
          </div>
        </nav>

        <MobileNavDialog
          open={mobileMenuOpen}
          onClose={setMobileMenuOpen}
          navigation={navigation}
        />
      </header>

      <div className="relative isolate pt-14">
        <div
          className="absolute inset-x-0 -top-40 -z-10 transform-gpu overflow-hidden blur-3xl sm:-top-80"
          aria-hidden="true"
        >
          <div
            className="relative left-[calc(50%-11rem)] aspect-[1155/678] w-[36.125rem] -translate-x-1/3 rotate-[30deg] bg-gradient-to-tr from-[#0e1354] to-[#1223a6] opacity-40 sm:left-[calc(50%-30rem)] sm:w-[72.1875rem]"
            style={{
              clipPath:
                'polygon(74.1% 44.1%, 100% 61.6%, 97.5% 26.9%, 85.5% 0.1%, 80.7% 2%, 72.5% 32.5%, 60.2% 62.4%, 52.4% 68.1%, 47.5% 58.3%, 45.2% 34.5%, 27.5% 76.7%, 0.1% 64.9%, 17.9% 100%, 27.6% 76.8%, 76.1% 97.7%, 74.1% 44.1%)',
            }}
          />
        </div>
        <div className="py-24 sm:py-24 lg:pb-40">
          <div className="mx-auto max-w-7xl px-6 lg:px-8">
            <div className="animate__animated animate__fadeInUp mx-auto max-w-6xl text-left">
              <div className="grid grid-cols-1 sm:grid-cols-6">
                <div className="col-span-4">
                  <h1 className="text-4xl font-normal leading-relaxed tracking-normal text-white sm:text-4xl">
                    <span className="mt-10 mb-2 flex items-center text-3xl text-white sm:text-2xl">
                      <img
                        className="mr-2 ml-0 w-8 text-center"
                        src="/darkLogocrop.png"
                        alt="CTFGuide"
                      />
                      <span className="text-3xl font-normal">
                        <span className="font-semibold text-white">CTFGuide</span>
                      </span>
                    </span>
                    The platform that{' '}
                    <span className="leading-relaxed text-blue-600">
                      <TextLoop>
                        <span>grows</span>
                        <span>develops</span>
                        <span>trains</span>
                      </TextLoop>
                    </span>{' '}
                    <br />
                    <span className="mt-3"> cybersecurity talent.</span>
                  </h1>
                  <p className="mt-6 text-lg leading-8 text-gray-300">
                    The social learning platform for all things cybersecurity.
                  </p>
                  <div className="mt-10 flex items-center gap-x-6">
                    <Link
                      href="/register"
                      className="rounded-md border border-white px-6 py-1.5 text-lg font-semibold text-white hover:bg-white hover:text-black focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400"
                    >
                      Get started
                    </Link>
                    <button
                      type="button"
                      onClick={() => window.scrollTo(0, 1500)}
                      className="cursor-pointer text-lg font-semibold leading-6 text-white"
                    >
                      Learn more <span aria-hidden="true">→</span>
                    </button>
                  </div>
                </div>

                <HeroActivityFeed activityFeed={ACTIVITY_FEED} visibleCards={visibleCards} />
              </div>
            </div>

            <video
              muted
              autoPlay
              width={2432}
              height={1442}
              className="animate__animated animate__fadeInUp mt-16 rounded-md bg-white/5 shadow-2xl ring-1 ring-white/10 sm:mt-28"
            >
              <source src="../sample_vid.mp4" type="video/mp4" />
            </video>
          </div>
        </div>
        <div
          className="inset-x-0 top-[calc(100%-13rem)] -z-10 hidden transform-gpu overflow-hidden blur-3xl sm:top-[calc(100%-30rem)]"
          aria-hidden="true"
        >
          <div
            className="relative left-[calc(50%+3rem)] aspect-[1155/678] w-[36.125rem] -translate-x-1/2 bg-gradient-to-tr from-[#0e1354] to-[#1223a6] opacity-40 sm:left-[calc(50%+36rem)] sm:w-[72.1875rem]"
            style={{
              clipPath:
                'polygon(74.1% 44.1%, 100% 61.6%, 97.5% 26.9%, 85.5% 0.1%, 80.7% 2%, 72.5% 32.5%, 60.2% 62.4%, 52.4% 68.1%, 47.5% 58.3%, 45.2% 34.5%, 27.5% 76.7%, 0.1% 64.9%, 17.9% 100%, 27.6% 76.8%, 76.1% 97.7%, 74.1% 44.1%)',
            }}
          />
        </div>
      </div>
    </div>
  );
}
