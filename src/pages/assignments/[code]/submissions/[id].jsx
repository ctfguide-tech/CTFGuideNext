import { useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { StandardNav } from '@/components/StandardNav';
import { Footer } from '@/components/Footer';
import { useSubmissionViewer } from '@/components/extracted/shard-09/useSubmissionViewer';
import { SubmissionHeaderBanner } from '@/components/extracted/shard-09/SubmissionHeaderBanner';
import { SubmissionsSidebar } from '@/components/extracted/shard-09/SubmissionsSidebar';
import { KanaTimeline } from '@/components/extracted/shard-09/KanaTimeline';
import { PenaltyExplanationModal } from '@/components/extracted/shard-09/PenaltyExplanationModal';

export default function Id() {
  const [open, setOpen] = useState(false);
  const {
    demoContainerRef,
    assignment,
    submission,
    isLoading,
    kanaLog,
    role,
    submissions,
    accessDenied,
    seekToTime,
  } = useSubmissionViewer();

  return (
    <>
      <Head>
        <title>Submission Review - CTFGuide</title>
      </Head>
      <StandardNav />
      <main className="min-h-screen">
        {accessDenied ? (
          <div className="mx-auto max-w-2xl px-4 py-16 text-center text-white">
            <h1 className="text-2xl font-bold mb-3">Access Restricted</h1>
            <p className="text-neutral-300 mb-6">
              You are not a member of this classroom.
            </p>
            <Link
              href="/groups"
              className="inline-block rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-500"
            >
              Back to Groups
            </Link>
          </div>
        ) : (
          <div className="mx-auto mt-4">
            <SubmissionHeaderBanner
              submission={submission}
              assignment={assignment}
              role={role}
            />
            <div className="mx-auto mt-4 px-4">
              <div className="grid grid-cols-4 gap-x-8">
                {role === 't' && (
                  <SubmissionsSidebar
                    isLoading={isLoading}
                    submissions={submissions}
                    assignmentId={assignment?.id}
                  />
                )}
                <div className={role !== 't' ? 'col-span-3' : 'col-span-2'}>
                  <div
                    ref={demoContainerRef}
                    className="h-1/2 w-full border border-neutral-800"
                    id="demo"
                  />
                </div>
                <KanaTimeline kanaLog={kanaLog} onSeek={seekToTime} />
                <PenaltyExplanationModal open={open} setOpen={setOpen} />
              </div>
            </div>
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}
