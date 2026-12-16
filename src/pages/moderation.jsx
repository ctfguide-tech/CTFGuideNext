import Head from 'next/head';
import { StandardNav } from '@/components/StandardNav';
import { Footer } from '@/components/Footer';
import ViewChallenge from '@/components/moderation/ViewChallenge';
import ViewReport from '@/components/moderation/ViewReport';
import { useModerationData } from '@/components/extracted/shard-09/useModerationData';
import { ModerationActionsPanel } from '@/components/extracted/shard-09/ModerationActionsPanel';
import { ModerationQueuesPanel } from '@/components/extracted/shard-09/ModerationQueuesPanel';
import { ModerationStatsPanel } from '@/components/extracted/shard-09/ModerationStatsPanel';

export default function Competitions() {
  const {
    selectedChallenges,
    selectedChallengeSet,
    selectedId,
    setSelectedId,
    pendingChallenges,
    challengeIsOpen,
    setChallengeIsOpen,
    reports,
    selectedReport,
    setSelectedReport,
    reportIsOpen,
    setReportIsOpen,
    stats,
    targetUsername,
    setTargetUsername,
    userReason,
    setUserReason,
    challengeId,
    setChallengeId,
    challengeReason,
    setChallengeReason,
    handleSelectChallenge,
    runUserAction,
    runChallengeAction,
    handleApproveChallenge,
    handleResyncLeaderboard,
    deleteBulk,
  } = useModerationData();

  return (
    <>
      <Head>
        <title>CTFGuide Moderation Panel</title>
        <meta name="description" content="Practice Problems" />
      </Head>
      <div className="flex min-h-screen flex-col">
        <StandardNav />
        <main>
          <div className="max-w-6xl mx-auto">
            <div className="flex mt-10">
              <div>
                <h1 className="text-white text-3xl font-semibold">ADMIN CENTER</h1>
                <p className="text-white text-xl">ΥΠΕΡΑΣΠΙΣΗ ΤΟΥ CTFGUIDE ΑΠΟ ΤΟ OPS</p>
              </div>
              <div className="ml-auto">
                <i className="text-4xl fa fa-shield-alt text-white" aria-hidden="true" />
                <button
                  type="button"
                  className="hidden px-2 py-1 bg-green-600 text-white ml-4"
                  onClick={handleApproveChallenge}
                >
                  Quick Approve
                </button>
                <button
                  type="button"
                  className="hidden ml-4 px-2 py-1 bg-red-600 text-white"
                >
                  Quick Deny
                </button>
              </div>
            </div>

            <br />
            <ModerationActionsPanel
              targetUsername={targetUsername}
              setTargetUsername={setTargetUsername}
              userReason={userReason}
              setUserReason={setUserReason}
              onUserAction={runUserAction}
              challengeId={challengeId}
              setChallengeId={setChallengeId}
              challengeReason={challengeReason}
              setChallengeReason={setChallengeReason}
              onChallengeAction={runChallengeAction}
              onResyncLeaderboard={handleResyncLeaderboard}
            />

            <ModerationQueuesPanel
              pendingChallenges={pendingChallenges}
              selectedChallenges={selectedChallenges}
              selectedChallengeSet={selectedChallengeSet}
              onSelectChallenge={handleSelectChallenge}
              onOpenChallenge={(id) => {
                setSelectedId(id);
                setChallengeIsOpen(true);
              }}
              onDeleteBulk={deleteBulk}
              reports={reports}
              onOpenReport={(report) => {
                setSelectedReport(report);
                setReportIsOpen(true);
              }}
            />

            <ModerationStatsPanel stats={stats} />

            <h2 className="mt-20 text-white hidden">Selected Content ID&apos;s</h2>
            <label htmlFor="selected-content-ids" className="sr-only">
              Selected Content IDs
            </label>
            <textarea
              id="selected-content-ids"
              readOnly
              value={selectedChallenges.join(', ') || 'N/A'}
              className="hidden text-white bg-neutral-800 border-none w-full"
            />
          </div>
        </main>
        <div className="flex w-full h-full grow basis-0" />
        <ViewChallenge
          open={challengeIsOpen}
          setOpen={setChallengeIsOpen}
          selected={selectedId}
        />
        <ViewReport
          open={reportIsOpen}
          setOpen={setReportIsOpen}
          report={selectedReport}
        />
        <Footer />
      </div>
    </>
  );
}
