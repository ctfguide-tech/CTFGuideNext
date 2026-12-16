import Head from 'next/head';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { StandardNav } from '@/components/StandardNav';
import { Footer } from '@/components/Footer';
import Menu from '@/components/editor/Menu';
import { useCreatorStudio } from '@/components/extracted/shard-05/useCreatorStudio';
import {
  CreatorStatsOverview,
  CreatorStudioBanner,
  CreatorSubNav,
} from '@/components/extracted/shard-05/CreatorStudioHeader';
import CreatorContentGrid from '@/components/extracted/shard-05/CreatorContentGrid';
import {
  CreatorModeConfirmDialog,
  TutorialVideoDialog,
} from '@/components/extracted/shard-05/CreatorStudioDialogs';

export default function Create() {
  const {
    challengeState,
    challenges,
    isCreating,
    setIsCreating,
    moduleState,
    modules,
    writeupState,
    setWriteupState,
    writeups,
    stats,
    solvedChallenges,
    creatorMode,
    isEnableModalOpen,
    setIsEnableModalOpen,
    isDisableModalOpen,
    setIsDisableModalOpen,
    isVideoModalOpen,
    setIsVideoModalOpen,
    currentVideo,
    fetchChallenges,
    fetchModules,
    handleEnableCreatorMode,
    handleDisableCreatorMode,
    openTutorialVideo,
  } = useCreatorStudio();

  return (
    <>
      <Head>
        <title>Creator Studio - CTFGuide</title>
      </Head>
      <StandardNav />
      <main className="min-h-screen bg-gradient-to-b from-neutral-900/50 via-neutral-900/30 to-neutral-800/20 backdrop-blur-xl">
        <CreatorSubNav />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <CreatorStudioBanner
            creatorMode={creatorMode}
            onToggleCreatorMode={() =>
              creatorMode ? setIsDisableModalOpen(true) : setIsEnableModalOpen(true)
            }
            onOpenTutorial={openTutorialVideo}
          />

          <CreatorStatsOverview stats={stats} />

          <CreatorContentGrid
            challengeState={challengeState}
            challenges={challenges}
            onSelectChallengeState={fetchChallenges}
            moduleState={moduleState}
            modules={modules}
            onSelectModuleState={fetchModules}
            writeupState={writeupState}
            writeups={writeups}
            onSelectWriteupState={setWriteupState}
            onNewWriteup={() => setIsCreating(true)}
          />
        </div>
      </main>
      <Footer />

      <Menu open={isCreating} setOpen={setIsCreating} solvedChallenges={solvedChallenges} />
      <ToastContainer position="bottom-right" theme="dark" />

      <CreatorModeConfirmDialog
        open={isEnableModalOpen}
        onClose={() => setIsEnableModalOpen(false)}
        title="Enable Creator Mode"
        description="Are you sure you want to enable creator mode? This will allow you to see metrics on challenges."
        confirmLabel="Enable"
        confirmClassName="inline-flex justify-center rounded-lg border border-transparent bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 focus:outline-none"
        onConfirm={handleEnableCreatorMode}
      />

      <CreatorModeConfirmDialog
        open={isDisableModalOpen}
        onClose={() => setIsDisableModalOpen(false)}
        title="Disable Creator Mode"
        description="Are you sure you want to disable creator mode? You won't be able to create new content until you enable it again."
        confirmLabel="Disable"
        confirmClassName="inline-flex justify-center rounded-lg border border-transparent bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 focus:outline-none"
        onConfirm={handleDisableCreatorMode}
      />

      <TutorialVideoDialog
        open={isVideoModalOpen}
        onClose={() => setIsVideoModalOpen(false)}
        title={currentVideo.title}
        videoId={currentVideo.videoId}
      />
    </>
  );
}