import Head from 'next/head';
import { useState, useContext } from 'react';
import { useRouter } from 'next/router';
import { toast } from 'react-toastify';
import { StandardNav } from '@/components/StandardNav';
import request from '@/utils/request';
import { Context } from '@/context';
import {
  ChallengeBreadcrumb,
  ChallengePreviewPanel,
} from '@/components/shared/ChallengeFormParts';
import {
  ChallengeEditorPane,
  ChallengeHeaderFields,
} from '@/components/extracted/shard-12/ChallengeEditorParts';
import {
  uploadOptionalChallengeFile,
  validateChallengePenalties,
} from '@/components/extracted/shard-12/challengeEditorUtils';
import {
  ChallengeContainerSection,
  ChallengeFormOverlays,
  ChallengeSolutionCard,
} from '@/components/extracted/shard-12/ChallengeContainerSection';

const BREADCRUMB_PAGES = [
  { name: 'Creator Dashboard', href: '/create', current: false },
  { name: 'Challenge Creation', href: '/create/new', current: true },
];

export default function NewChallengePage() {
  const { role } = useContext(Context);
  const router = useRouter();
  const [contentPreview, setContentPreview] = useState('');
  const [penalty, setPenalty] = useState([0, 0, 0]);
  const [sending, setSending] = useState(false);
  const [hints, setHints] = useState(['No hints set', 'No hints set', 'No hints set']);
  const [solution, setSolution] = useState('');
  const [difficulty, setDifficulty] = useState('easy');
  const [category, setCategory] = useState('forensics');
  const [newChallengeName, setNewChallengeName] = useState('');
  const [newConfig, setNewConfig] = useState('');
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [isRoot, setIsRoot] = useState(true);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);

  const selectedFile = uploadedFiles[0] || null;

  const uploadChallenge = async (fileId) => {
    setSending(true);
    try {
      const nConfig = newConfig.replaceAll('\n', ' && ');
      const challengeInfo = {
        name: newChallengeName,
        category: [category],
        hints,
        penalty: penalty.map((p) => Number(p)),
        content: contentPreview,
        solution,
        difficulty,
        commands: nConfig,
        fileId,
        isRoot,
      };

      const url = `${process.env.NEXT_PUBLIC_API_URL}/challenges/create`;
      const body = {
        challengeInfo,
        username: localStorage.getItem('username'),
      };
      const data = await request(url, 'POST', body);

      if (data && data.success) {
        toast.success(data.message);
        router.push('/create');
      }
    } catch (err) {
      console.error('Error during challenge upload:', err);
      toast.error('An error occurred during challenge upload');
    }
    setSending(false);
  };

  const sendToFileApi = async () => {
    if (!validateChallengePenalties(penalty)) return;
    try {
      const fileId = await uploadOptionalChallengeFile(selectedFile);
      if (fileId !== null) {
        await uploadChallenge(fileId);
      }
    } catch (error) {
      console.error('Error during file upload:', error);
      toast.error('An error occurred during file upload');
    }
  };

  const handleConfirmSubmit = () => {
    setIsConfirmModalOpen(false);
    sendToFileApi();
  };

  const attachFile = (file) => {
    if (!file) return;
    if (uploadedFiles.length > 0) {
      toast.error('Only one file can be uploaded at a time. Please zip multiple files.');
      return;
    }
    const maxBytes = role === 'PRO' ? 100 * 1024 * 1024 : 30 * 1024 * 1024;
    if (file.size > maxBytes) {
      const msg =
        role === 'PRO'
          ? 'File size is too large. Please upload a file less than 100MB.'
          : 'File size is too large. Please upload a file less than 30MB or upgrade to PRO to upload larger files.';
      toast.error(msg);
      return;
    }
    setUploadedFiles([file]);
  };

  const handleHintChange = (idx, value) => {
    setHints((prev) => prev.map((item, i) => (i === idx ? value : item)));
  };

  const handlePenaltyChange = (idx, value) => {
    setPenalty((prev) => prev.map((item, i) => (i === idx ? value : item)));
  };

  return (
    <>
      <Head>
        <title>Create - CTFGuide</title>
      </Head>
      <StandardNav />
      <main>
        <ChallengeBreadcrumb
          pages={BREADCRUMB_PAGES}
          className="mx-auto px-20 mt-10 flex text-center"
        />

        <div id="createChallenges" className="mx-auto mt-10 px-20 text-white">
          <ChallengeHeaderFields
            newChallengeName={newChallengeName}
            onNameChange={setNewChallengeName}
            difficulty={difficulty}
            setDifficulty={setDifficulty}
            category={category}
            setCategory={setCategory}
          />

          <div className="grid grid-cols-6 gap-x-1 mt-6">
            <ChallengeEditorPane
              isExpanded={isExpanded}
              toggleExpand={() => setIsExpanded((prev) => !prev)}
              contentPreview={contentPreview}
              onContentChange={setContentPreview}
              hints={hints}
              onHintChange={handleHintChange}
              penalty={penalty}
              onPenaltyChange={handlePenaltyChange}
            />

            <ChallengePreviewPanel
              isExpanded={isExpanded}
              toggleExpand={() => setIsExpanded((prev) => !prev)}
              contentPreview={contentPreview}
              hints={hints}
              penalty={penalty}
              onHintClick={() => toast.info("Psst, you're in preview mode.")}
            />
          </div>

          <ChallengeSolutionCard
            title="Challenge Solution"
            solution={solution}
            onSolutionChange={setSolution}
          />

          <ChallengeContainerSection
            newConfig={newConfig}
            onConfigChange={setNewConfig}
            onOpenModal={() => setIsModalOpen(true)}
            selectedFile={selectedFile}
            uploadedFiles={uploadedFiles}
            onFileChange={(event) => attachFile(event.target.files?.[0])}
            onFileDelete={(index) =>
              setUploadedFiles((prev) => prev.filter((_, i) => i !== index))
            }
            onDrop={(event) => {
              event.preventDefault();
              attachFile(event.dataTransfer.files?.[0]);
            }}
            onDragOver={(event) => event.preventDefault()}
            isRoot={isRoot}
            onRootChange={setIsRoot}
          />

          <button
            type="button"
            className="mr-2 mt-6 hidden rounded-lg border-blue-800 bg-blue-800 px-4 py-2 text-lg text-white shadow-lg hover:bg-blue-800"
          >
            <i className="fas fa-save" aria-hidden="true" /> Save
          </button>

          <button
            type="button"
            onClick={() => setIsConfirmModalOpen(true)}
            disabled={sending}
            className="mr-2 mt-6 rounded-lg border-green-600 bg-green-900 px-4 py-2 text-lg text-white shadow-lg hover:bg-green-800"
          >
            <i className="fas fa-send" aria-hidden="true" /> Save &amp; Submit for Review
          </button>
        </div>
      </main>

      <ChallengeFormOverlays
        isModalOpen={isModalOpen}
        onCloseModal={() => setIsModalOpen(false)}
        isConfirmModalOpen={isConfirmModalOpen}
        onCloseConfirmModal={() => setIsConfirmModalOpen(false)}
        onConfirmSubmit={handleConfirmSubmit}
      />
    </>
  );
}
