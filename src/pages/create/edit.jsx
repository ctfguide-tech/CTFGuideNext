import Head from 'next/head';
import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/router';
import { toast } from 'react-toastify';
import { StandardNav } from '@/components/StandardNav';
import request from '@/utils/request';
import { getAttachments, getFile, selectedAttachmentIds } from '@/utils/file-api';
import {
  ChallengeBreadcrumb,
  ExistingFilesPanel,
  ChallengePreviewPanel,
} from '@/components/shared/ChallengeFormParts';
import {
  ChallengeEditorPane,
  ChallengeHeaderFields,
} from '@/components/extracted/shard-12/ChallengeEditorParts';
import {
  validateChallengePenalties,
} from '@/components/extracted/shard-12/challengeEditorUtils';
import {
  ChallengeFormOverlays,
  ChallengeSolutionCard,
} from '@/components/extracted/shard-12/ChallengeContainerSection';

const BREADCRUMB_PAGES = [
  { name: 'Creator Dashboard', href: '/create', current: false },
  { name: 'Challenge Edit', href: '/create/edit', current: true },
];

export default function EditChallengePage() {
  const [contentPreview, setContentPreview] = useState('');
  const [penalty, setPenalty] = useState([0, 0, 0]);
  const [sending, setSending] = useState(false);
  const [hints, setHints] = useState(['No hints set', 'No hints set', 'No hints set']);
  const [solution, setSolution] = useState('');
  const [difficulty, setDifficulty] = useState('easy');
  const [category, setCategory] = useState('forensics');
  const [newChallengeName, setNewChallengeName] = useState('');
  const [isExpanded, setIsExpanded] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);

  const [existingFiles, setExistingFiles] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const contentRef = useRef(null);
  const router = useRouter();

  useEffect(() => {
    if (!router.isReady || !router.query.id) return undefined;
    let cancelled = false;
    setExistingFiles(null);
    setSelectedFile(null);
    const controller = new AbortController();

    const loadChallengeData = async () => {
      try {
        const challengeId = router.query.id;
        const url = `${process.env.NEXT_PUBLIC_API_URL}/challenges/${challengeId}`;
        const hintURL = `${process.env.NEXT_PUBLIC_API_URL}/challenges/${challengeId}/getHints`;

        const [data, hintData] = await Promise.all([
          request(url, 'GET', null, { signal: controller.signal }),
          request(hintURL, 'GET', null, { signal: controller.signal }),
        ]);

        if (cancelled) return;

        if (data && data.success && data.body) {
          const challenge = data.body;
          const files = await getAttachments(challenge, controller.signal);
          if (cancelled) return;
          setExistingFiles(files.map((file) => ({ ...file, using: true })));
          setNewChallengeName(challenge.title || '');
          if (Array.isArray(challenge.category) && challenge.category[0]) {
            setCategory(challenge.category[0]);
          }
          if (Array.isArray(hintData?.hintArray) && hintData.hintArray.length > 0) {
            setHints(hintData.hintArray.map((hint) => hint.message ?? ''));
            setPenalty(hintData.hintArray.map((hint) => hint.penalty ?? 0));
          }
          setContentPreview(challenge.content || '');
          setSolution(challenge.solution?.keyword || '');
          if (challenge.difficulty) {
            setDifficulty(challenge.difficulty.toLowerCase());
          }
        } else {
          toast.error(data?.message || 'This challenge could not be loaded.');
        }
      } catch (error) {
        if (!cancelled) {
          console.error('Error loading challenge data:', error);
          toast.error('An error occurred while loading challenge data');
        }
      }
    };

    loadChallengeData();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [router.isReady, router.query.id]);

  const insertText = (text) => {
    const textarea = contentRef.current;
    if (!textarea) return;
    const startPos = textarea.selectionStart;
    const endPos = textarea.selectionEnd;
    const newValue =
      textarea.value.substring(0, startPos) +
      text +
      textarea.value.substring(endPos);
    setContentPreview(newValue);
    textarea.focus();
    textarea.selectionEnd = startPos + text.length;
  };

  const magicSnippet = () => {
    const id = Math.random().toString(36).substring(7);
    insertText(`[Click to run: ${id}](https://ctfguide.com/magic/)`);
  };

  const uploadChallenge = async () => {
    if (sending || !validateChallengePenalties(penalty)) return;
    setSending(true);
    try {
      const challengeInfo = {
        title: newChallengeName,
        category: [category],
        content: contentPreview,
        difficulty: difficulty.toUpperCase(),
        hints,
        penalties: penalty.map((p) => Number(p)),
        ...(solution ? { keyword: solution } : {}),
        fileIds: await selectedAttachmentIds(existingFiles, selectedFile),
      };

      const challengeUrl = `${process.env.NEXT_PUBLIC_API_URL}/challenges/${router.query.id}`;
      const challengeData = await request(challengeUrl, 'PUT', challengeInfo);

      if (challengeData && challengeData.slug) {
        toast.success('Challenge updated successfully');
        router.push('/create');
      } else {
        toast.error(challengeData?.message || challengeData?.error || 'Could not update the challenge.');
      }
    } catch (err) {
      toast.error(err.message || 'Could not update the challenge.');
    } finally {
      setSending(false);
    }
  };

  const handleConfirmSubmit = () => {
    setIsConfirmModalOpen(false);
    uploadChallenge();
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
              contentRef={contentRef}
              showToolbar={true}
              onInsertText={insertText}
              onMagicSnippet={magicSnippet}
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
            title="Edit Challenge Solution"
            solution={solution}
            onSolutionChange={setSolution}
          />

          <section className="mt-5 rounded-md bg-neutral-800/40 py-4">
            <h2 className="px-5 text-xl text-white">Challenge files</h2>
            <ExistingFilesPanel
              existingFiles={existingFiles}
              onToggleFile={(index) => setExistingFiles((files) => files.map((file, i) =>
                i === index ? { ...file, using: !file.using } : file
              ))}
              onDownloadFile={(file) => getFile(file, router.query.id)}
              selectedFile={selectedFile}
              onFileChange={(event) => setSelectedFile(event.target.files?.[0] || null)}
            />
          </section>

          <button
            type="button"
            onClick={() => setIsConfirmModalOpen(true)}
            disabled={sending || !existingFiles}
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
