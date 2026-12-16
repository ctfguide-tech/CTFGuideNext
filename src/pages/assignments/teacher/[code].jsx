import Head from 'next/head';
import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/router';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { StandardNav } from '@/components/StandardNav';
import { Footer } from '@/components/Footer';
import ClassroomNav from '@/components/groups/classroomNav';
import { TerminalChoiceDialog } from '@/components/shared/ChallengeDialogs';
import {
  TeacherAssignmentDetails,
  TeacherAssignmentHeader,
} from '@/components/extracted/shard-11/TeacherAssignmentOverview';
import {
  TeacherAssignmentSidebar,
  TeacherAssignmentTerminalPane,
} from '@/components/extracted/shard-11/TeacherAssignmentLab';
import { useTeacherTerminal } from '@/components/extracted/shard-11/useTeacherTerminal';
import { useTeacherAssignmentData } from '@/components/extracted/shard-11/useTeacherAssignmentData';
import request from '@/utils/request';

const baseUrl = process.env.NEXT_PUBLIC_API_URL;

export default function Id() {
  const [isCodeVisible, setIsCodeVisible] = useState(true);
  const [isMinimized, setIsMinimized] = useState(false);
  const [flagInput, setFlagInput] = useState('');
  const [solved, setSolved] = useState(null);
  const [loading, setLoading] = useState(false);
  const [hints, setHints] = useState([
    { id: 'hint-1', index: 0, message: '', penalty: '' },
    { id: 'hint-2', index: 1, message: '', penalty: '' },
    { id: 'hint-3', index: 2, message: '', penalty: '' },
  ]);

  const router = useRouter();
  const assignmentCode =
    router.query.code ||
    (typeof window !== 'undefined' ? window.location.pathname.split('/')[3] : '');

  const {
    assignment,
    submissions,
    challenge,
    unauthorized,
    isDynamicLab,
    loadingLabStatus,
  } = useTeacherAssignmentData(assignmentCode);

  const {
    terminalPopup,
    setTerminalPopup,
    useDiffTerminal,
    terminalUrl,
    password,
    userName,
    minutesRemaining,
    foundTerminal,
    fetchingTerminal,
    loadingMessage,
    createTerminal,
    fetchTerminal,
    checkIfTerminalExists,
  } = useTeacherTerminal(challenge);

  const checkFlag = async () => {
    if (!assignment) return;
    const url = `${baseUrl}/classroom-assignments/check-flag`;
    setLoading(true);
    try {
      const response = await request(url, 'POST', {
        flag: flagInput,
        challengeId: assignment.challenge.id,
      });
      if (response && response.success) {
        if (response.body.solved) {
          setSolved(true);
          toast.success('Flag is Correct, Good Job!');
        } else {
          toast.error('Flag is incorrect. Try again!');
          setSolved(false);
        }
      }
    } finally {
      setLoading(false);
    }
  };

  const showHint = async (idx) => {
    if (!assignment) return;
    const url = `${baseUrl}/challenges/hints-update`;
    const data = await request(url, 'POST', {
      hintsUsed: idx,
      challengeId: assignment.challenge.id,
    });
    if (data && data.success) {
      setHints((prev) =>
        prev.map((hint) =>
          hint.index === idx
            ? {
                ...hint,
                message: assignment.challenge.hints[idx].message,
                penalty: `(-${assignment.challenge.hints[idx].penalty}) points`,
              }
            : hint
        )
      );
    }
  };

  const routeToSubmission = (subId) => {
    if (!assignment) return;
    router.replace(`/assignments/${assignment.id}/submissions/${subId}?key=t`);
  };

  if (unauthorized) {
    return (
      <>
        <Head>
          <title>Assignment View - CTFGuide</title>
        </Head>
        <StandardNav />
        <div className="mx-auto flex min-h-screen max-w-3xl flex-col items-center justify-center px-6 text-center text-white">
          <h1 className="text-2xl font-semibold">Access Restricted</h1>
          <p className="mt-2 text-neutral-300">
            You do not have teacher permissions for this classroom assignment.
          </p>
          <Link
            href="/groups"
            className="mt-6 rounded-lg bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700"
          >
            Back to Groups
          </Link>
        </div>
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

      {assignment && (
        <div className="mx-auto w-full bg-neutral-800 px-4 animate__animated animate__fadeIn">
          <div className="mx-auto max-w-7xl p-1">
            <ClassroomNav classCode={assignment.classroom.classCode} />
          </div>
        </div>
      )}

      <div className="mx-auto min-h-screen max-w-7xl animate__animated animate__fadeIn">
        <div className="mx-auto">
          <Link
            href="/groups/122ctfguide"
            className="hidden text-neutral-200 hover:text-neutral-500"
          >
            <i className="fas fa-long-arrow-alt-left" aria-hidden="true" /> Return Home
          </Link>

          <TeacherAssignmentHeader assignment={assignment} />

          <div className="mx-auto mt-4 px-10">
            <TeacherAssignmentDetails
              assignment={assignment}
              challenge={challenge}
              isCodeVisible={isCodeVisible}
              onToggleCode={() => setIsCodeVisible((prev) => !prev)}
              isMinimized={isMinimized}
              onToggleMinimized={() => setIsMinimized((prev) => !prev)}
              submissions={submissions}
              onSelectSubmission={routeToSubmission}
            />

            <div className="mt-10 grid h-full grid-cols-6 gap-x-8">
              <TeacherAssignmentSidebar
                isDynamicLab={isDynamicLab}
                loadingLabStatus={loadingLabStatus}
                flagInput={flagInput}
                setFlagInput={setFlagInput}
                onCheckFlag={checkFlag}
                loading={loading}
                solved={solved}
                hints={hints}
                assignment={assignment}
                onShowHint={showHint}
              />

              <TeacherAssignmentTerminalPane
                userName={userName}
                password={password}
                minutesRemaining={minutesRemaining}
                foundTerminal={foundTerminal}
                challenge={challenge}
                fetchingTerminal={fetchingTerminal}
                loadingMessage={loadingMessage}
                terminalUrl={terminalUrl}
                onLaunchTerminal={checkIfTerminalExists}
              />
            </div>
          </div>
        </div>
      </div>

      <TerminalChoiceDialog
        open={terminalPopup}
        onClose={setTerminalPopup}
        useDiffTerminal={useDiffTerminal}
        onUseExisting={() => {
          setTerminalPopup(false);
          fetchTerminal();
        }}
        onCreateNew={() => {
          setTerminalPopup(false);
          createTerminal(true);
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
