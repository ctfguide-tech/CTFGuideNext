import { MarkDone } from '@/components/learn/MarkDone';
import { FlagIcon } from '@heroicons/react/20/solid';
import TerminalWorkspace from '@/components/terminal/TerminalWorkspace';

export function LearnCoreMaster({ title, children = [] }) {
  return (
    <div className="mx-auto h-full overflow-hidden">
      <div className="my-auto ml-4 flex px-4 py-4 pb-7">
        <h1 className="my-auto mt-3 flex text-2xl">
          {title}
          <FlagIcon className="ml-2 mt-1 h-6 text-blue-500" />
        </h1>

        <div className="my-auto ml-auto mt-3 flex">
          <MarkDone sublesson={4} section={1} href={'../'} />

          <a
            href="../"
            className="my-auto ml-4 rounded-md bg-red-600 px-3 py-1 text-sm font-bold text-white hover:bg-red-500"
          >
            Exit Lab
          </a>
        </div>
      </div>

      <div className="grid h-screen max-h-screen resize-x grid-cols-2 gap-0 md:grid-cols-2 lg:grid-cols-2">
        {children}
        <div className="flex h-[560px] flex-col overflow-hidden bg-neutral-950">
          <TerminalWorkspace challengeId="playground" autoLaunch />
        </div>
      </div>
    </div>
  );
}
