import Head from 'next/head';
import { StandardNav } from '@/components/StandardNav';
import TerminalWorkspace from '@/components/terminal/TerminalWorkspace';

export default function TerminalPage() {
  return (
    <>
      <Head>
        <title>Terminal - CTFGuide</title>
        <meta name="description" content="Open and manage your CTFGuide terminal workspaces." />
      </Head>
      <div className="flex h-dvh min-h-0 flex-col overflow-hidden text-white">
        <StandardNav alignCenter={false} />
        <main className="flex min-h-0 flex-1 overflow-hidden p-2">
          <div className="min-w-0 flex-1 overflow-hidden rounded-md">
            <TerminalWorkspace challengeId="playground" autoLaunch resumeAny />
          </div>
        </main>
      </div>
    </>
  );
}
