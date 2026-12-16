import { useState } from 'react';
import Link from 'next/link';
import { FlagIcon } from '@heroicons/react/20/solid';
import { MarkDone } from '@/components/learn/MarkDone';
import { LabSlideNav, LabTerminalPane } from '@/components/shared/LearnLabShared';
import {
  LinuxLabSlideOne,
  LinuxLabSlideTwo,
  LinuxLabSlideThree,
} from '@/components/extracted/shard-06/LearnCoreSlides';

export function LearnCore() {
  const [slide, setSlide] = useState(1);

  return (
    <div className="mx-auto h-full overflow-hidden">
      <div className="my-auto ml-4 flex px-4 py-4 pb-7">
        <h1 className="my-auto mt-3 flex text-2xl">
          Linux Basics Interactive Lab
          <FlagIcon className="ml-2 mt-1 h-6 text-blue-500" aria-hidden="true" />
        </h1>

        <div className="my-auto ml-auto mt-3 flex">
          <MarkDone sublesson={4} section={1} href="../" />
          <Link
            href="../"
            className="my-auto ml-4 rounded-sm bg-red-600 px-4 py-1 text-xl text-white"
          >
            Exit Lab
          </Link>
        </div>
      </div>

      <div className="grid h-screen max-h-screen resize-x grid-cols-2 gap-0 md:grid-cols-2 lg:grid-cols-2">
        {slide === 1 && <LinuxLabSlideOne />}
        {slide === 2 && <LinuxLabSlideTwo />}
        {slide === 3 && <LinuxLabSlideThree />}

        <LabTerminalPane title="Linux Basics Interactive Lab Terminal" />
      </div>

      <LabSlideNav
        hasPrev={slide > 1}
        hasNext={slide < 3}
        onPrev={() => setSlide((prev) => Math.max(1, prev - 1))}
        onNext={() => setSlide((prev) => Math.min(3, prev + 1))}
      />
    </div>
  );
}
