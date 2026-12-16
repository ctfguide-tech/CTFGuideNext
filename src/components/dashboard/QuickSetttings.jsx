import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRightIcon } from '@heroicons/react/24/solid';
import request from '@/utils/request';
import { GettingStartedGrid } from '@/components/shared/GettingStartedGrid';
import { CtfGuideAiModal } from '@/components/extracted/shard-04/CtfGuideAiModal';

export function QuickSettings() {
  const [open, setOpen] = useState(false);
  const [expandedFeed, setExpandedFeed] = useState(false);

  useEffect(() => {
    let cancelled = false;

    if (!localStorage.getItem('marketing_ctfguideai')) {
      setOpen(true);
      localStorage.setItem('marketing_ctfguideai', 'true');
    }

    async function loadBio() {
      try {
        const data = await request(`${process.env.NEXT_PUBLIC_API_URL}/account`, 'GET', null);
        if (cancelled || !data) return;
        const bioElement = document.getElementById('bio');
        if (bioElement && typeof data.bio === 'string') {
          bioElement.value = data.bio;
        }
      } catch (err) {
        console.log(err);
      }
    }

    loadBio();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <>
      <div className="mx-auto grid max-w-7xl">
        <div className="mt-10 hidden">
          <h1 className="mt-2 text-xl text-gray-300"> GETTING STARTED</h1>
          <GettingStartedGrid />

          <h1 className="mt-4 text-xl text-gray-300"> YOUR INSIGHTS</h1>
          <div>
            <div className="mt-3 mb-4 w-full pb-4">
              <div className="grid grid-cols-1 gap-x-10">
                <div className="w-full flex-shrink-0 rounded-sm bg-neutral-800/50 px-5 py-4 font-semibold text-white backdrop-blur-lg hover:bg-neutral-800">
                  <h2 className="flex text-xl text-neutral-100">
                    Hmmm, looks like we have no insights for you yet...
                  </h2>
                  <p className="text-sm text-neutral-300">
                    CTFGuide can give you insights based on your past CTF solves. But, it does
                    require you to solve several problems first.
                  </p>
                  <Link
                    href="/practice/community"
                    className="mt-2 inline-flex items-center tracking-loose text-blue-500 hover:underline"
                  >
                    Let&apos;s get hacking
                    <ArrowRightIcon className="ml-1.5 mt-0.5 h-5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <h1 className="mt-10 text-xl text-gray-300"> SITE FEED</h1>

      <div className="mx-auto mt-1 mb-4 w-full gap-4 gap-y-6 rounded-lg">
        <div
          style={{ backgroundColor: '#212121', borderColor: '#3b3a3a' }}
          className="mx-auto w-full rounded-lg px-4 py-2 pt-2 pb-5 text-white"
        >
          <h2 className="mt-2 text-xl font-semibold text-white">v.1.2 Patch Notes</h2>
          <p>A lot of changes in this one!</p>

          {!expandedFeed && (
            <button
              type="button"
              id="feed1readmore"
              className="mt-4 cursor-pointer italic text-blue-500 hover:text-blue-500 hover:underline"
              onClick={() => setExpandedFeed(true)}
            >
              Read More
            </button>
          )}

          {expandedFeed && (
            <div id="feed1rest" className="mt-2">
              <div className="mt-1">
                <span className="font-semibold text-blue-500">CTFGuide Education</span>
                <br />
                <div className="grid grid-cols-6 gap-x-4">
                  <div className="col-span-4">
                    We&apos;re excited to introduce CTFGuide EDU, the world&apos;s first cybersecurity
                    LMS powered by AI. We&apos;ve been working on this for a while and we&apos;re
                    super excited to finally release it.
                    <br />
                    <br />
                    CTFGuide EDU allows for teachers to create custom lab environments for students.
                    Student submissions can be played back in real-time, allowing for teachers to see
                    exactly how a student solved a problem. Submissions are also automatically graded
                    by our AI, allowing for teachers to focus on teaching, rather than grading.
                  </div>
                  <div className="col-span-2">
                    <iframe
                      height="200"
                      src="https://www.youtube-nocookie.com/embed/m0I__kMTziU?si=fI-qPfCgP3LAPAZ0"
                      title="CTFGuide Education demo video"
                      frameBorder="0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      className="mx-auto w-full max-w-4xl rounded-md bg-white/5 shadow-2xl ring-1 ring-white/10"
                      allowFullScreen
                    />
                  </div>
                </div>
                <br />
                <br />
                This feature required us to rework a lot of our internal API&apos;s meaning
                we&apos;ve temporarily disabled some features. We&apos;re working on getting these
                features back up and running as soon as possible.
                <br />
                <br />
                <span className="font-semibold text-yellow-500">
                  Temporarily Disabled Features:
                </span>
                <br />
                • Hints
                <br />
                • Terminals on challenges
                <br />
                • Comments
                <br />
                • Likes
                <br />
                • Create
                <br />
                <br />
                <span className="font-semibold text-yellow-500">
                  The following features are not working and will be fixed in the next patch:
                </span>
                <br />
                • Saving Progress on Learn
                <br />
                • Hub feature on Practice
                <br />
                <br />
                <span className="font-semibold text-blue-500">A word about Learn...</span>
                <br />
                This entire feature is being replaced. We&apos;re partnering with The Pennsylvania
                State University to bring you a new and improved learning experience. We&apos;re
                excited to share more about this in the coming months.
                <br />
                <br />
              </div>
              <button
                type="button"
                id="feed1readless"
                className="mt-4 cursor-pointer italic text-blue-500 hover:text-blue-500 hover:underline"
                onClick={() => setExpandedFeed(false)}
              >
                See Less
              </button>
            </div>
          )}
        </div>

        <CtfGuideAiModal open={open} onClose={setOpen} />
      </div>
    </>
  );
}
