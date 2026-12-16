import Head from 'next/head';
import Link from 'next/link';
import { useState } from 'react';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { StandardNav } from '@/components/StandardNav';
import { Footer } from '@/components/Footer';
import { TerminalChoiceDialog } from '@/components/shared/ChallengeDialogs';
import { useStudentTerminal } from '@/components/extracted/shard-10/useStudentTerminal';
import { useStudentAssignment } from '@/components/extracted/shard-10/useStudentAssignment';
import { StudentAssignmentDetails } from '@/components/extracted/shard-10/StudentAssignmentDetails';
import { StudentTerminalPane } from '@/components/extracted/shard-10/StudentTerminalPane';
import { StudentLabWelcomeDialog } from '@/components/extracted/shard-10/StudentLabWelcomeDialog';

export default function StudentAssignmentPage() {
  const [open, setOpen] = useState(true);
  const {
    router,
    assignment,
    challenge,
    flagInput,
    setFlagInput,
    solved,
    hints,
    submitted,
    loading,
    submissionId,
    isDynamicLab,
    loadingLabStatus,
    unauthorized,
    checkFlag,
    showHint,
    submitAssignment,
  } = useStudentAssignment();

  const terminal = useStudentTerminal(challenge);

  const handleSubmitAssignment = () => {
    submitAssignment({
      terminalPassword: terminal.password,
      onBeforeSubmit: terminal.emitDataAsk,
    });
  };

  const routeToSubmission = (id) => {
    if (!assignment) return;
    router.push(`/assignments/${assignment.id}/submissions/${id}`);
  };

  if (unauthorized) {
    return (
      <>
        <Head>
          <title>Assignment View - CTFGuide</title>
        </Head>
        <StandardNav />
        <main className="flex min-h-screen flex-col items-center justify-center bg-neutral-900 px-4 text-white">
          <h1 className="text-2xl font-bold">Access Restricted</h1>
          <p className="mt-2 text-neutral-300">You are not a member of this classroom.</p>
          <Link
            href="/groups"
            className="mt-6 rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
          >
            Return to Groups
          </Link>
        </main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Head>
        <title>Assignment View - CTFGuide</title>
      </Head>
      <StandardNav />

      <div className="mx-auto h-full overflow-hidden border-b border-neutral-600">
        {router.query.former === 'teacher' && assignment && (
          <div className="flex items-center justify-center bg-yellow-900 py-1 text-center text-lg text-white">
            You are viewing this page as a student.{' '}
            <button
              type="button"
              onClick={() => router.push(`/assignments/teacher/${assignment.id}/`)}
              className="ml-4 rounded-lg bg-white px-2 text-sm text-yellow-900"
            >
              Exit Student View
            </button>
          </div>
        )}

        <div className="grid h-screen max-h-screen resize-x grid-cols-2 gap-0 md:grid-cols-2 lg:grid-cols-2">
          <StudentAssignmentDetails
            assignment={assignment}
            challenge={challenge}
            loading={loading}
            loadingLabStatus={loadingLabStatus}
            isDynamicLab={isDynamicLab}
            submitted={submitted}
            submissionId={submissionId}
            flagInput={flagInput}
            setFlagInput={setFlagInput}
            solved={solved}
            hints={hints}
            onBack={() => router.back()}
            onSubmitAssignment={handleSubmitAssignment}
            onCheckFlag={checkFlag}
            onShowHint={showHint}
            onRouteToSubmission={routeToSubmission}
          />

          <StudentTerminalPane
            userName={terminal.userName}
            password={terminal.password}
            minutesRemaining={terminal.minutesRemaining}
            foundTerminal={terminal.foundTerminal}
            fetchingTerminal={terminal.fetchingTerminal}
            loadingMessage={terminal.loadingMessage}
            challenge={challenge}
            terminalUrl={terminal.terminalUrl}
            onLaunchTerminal={terminal.checkIfTerminalExists}
          />
        </div>
      </div>

      <StudentLabWelcomeDialog open={open} onClose={setOpen} />

      <TerminalChoiceDialog
        open={terminal.terminalPopup}
        onClose={terminal.setTerminalPopup}
        useDiffTerminal={terminal.useDiffTerminal}
        onUseExisting={() => {
          terminal.setTerminalPopup(false);
          terminal.fetchTerminal();
        }}
        onCreateNew={() => {
          terminal.setTerminalPopup(false);
          terminal.createTerminal(true);
        }}
      />

      <ToastContainer
        position="bottom-right"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="dark"
      />
      <Footer />
    </>
  );
}
