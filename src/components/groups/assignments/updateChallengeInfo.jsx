import Head from 'next/head';
import React, { useEffect, useState } from 'react';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { StandardNav } from '@/components/StandardNav';
import CreateAssignment from '@/components/groups/assignments/createAssignment';
import { getFileName, getFile } from '@/utils/file-api';
import request from '@/utils/request';
import { SavedChangesToast } from '@/components/shared/ChallengeFormParts';
import {
  ChallengeContainerConfigSection,
  ChallengeContentPane,
  ChallengeEditorPreviewPane,
  ChallengeSolutionSection,
  ClassroomHeaderBar,
} from '@/components/extracted/shard-08/ChallengeEditorSections';
import {
  buildInitialHints,
  submitChallengeUpdate,
} from '@/components/extracted/shard-08/challengeUpdateHelpers';

function EditorContent({ challenge, classCode = '', assignmentName = '', title = '' }) {
  const [contentPreview, setContentPreview] = useState(() => challenge?.content || '');
  const [hintItems, setHintItems] = useState(() => buildInitialHints(challenge));
  const [solution, setSolution] = useState(() => challenge?.solution || '');
  const [newChallengeName, setNewChallengeName] = useState(
    () => challenge?.title || title || ''
  );
  const [errMessage] = useState('');
  const [penaltyErr, setPenaltyErr] = useState('');
  const [existingFiles, setExistingFiles] = useState([]);
  const [existingConfig, setExistingConfig] = useState(() =>
    (challenge?.commands || '').replace(/ && /g, '\n')
  );
  const [newConfig, setNewConfig] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [isCreating, setIsCreating] = useState(false);
  const [viewCreateAssignment, setViewCreateAssignment] = useState(false);

  const challengeId = challenge?.id;
  const challengeFileIds = challenge?.fileIds;

  useEffect(() => {
    if (!challengeId) return undefined;
    let cancelled = false;

    const loadChallengeAssets = async () => {
      const fileIds = Array.isArray(challengeFileIds) ? challengeFileIds : [];
      const names = await Promise.all(fileIds.map((fileId) => getFileName(fileId)));
      if (cancelled) return;

      setExistingFiles(
        fileIds.map((fileId, idx) => ({
          name: names[idx] || `File ${idx}`,
          using: true,
          fileId,
        }))
      );

      const solutionUrl = `${process.env.NEXT_PUBLIC_API_URL}/challenges/solution/${challengeId}/${classCode}`;
      const data = await request(solutionUrl, 'GET', null);
      if (cancelled) return;
      if (data && data.success) {
        setSolution(data.body.keyword);
      }
    };

    loadChallengeAssets();

    return () => {
      cancelled = true;
    };
  }, [challengeId, challengeFileIds, classCode]);

  if (viewCreateAssignment) {
    return <CreateAssignment classCode={classCode} />;
  }

  const validateNewChallenge = () => {
    for (const item of hintItems) {
      if (item.penalty > 0) {
        toast.error('Please enter negative values for the points');
        setPenaltyErr("Can't have a positive value for penalties");
        return false;
      }
    }
    setPenaltyErr('');
    return true;
  };

  const handleSave = async () => {
    if (!validateNewChallenge()) return;
    setIsCreating(true);
    try {
      await submitChallengeUpdate({
        challenge,
        newChallengeName,
        hintItems,
        contentPreview,
        solution,
        existingConfig,
        newConfig,
        existingFiles,
        selectedFile,
      });
    } finally {
      setIsCreating(false);
    }
  };

  const handleHintChange = (idx, value) => {
    setHintItems((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, message: value } : item))
    );
  };

  const handlePenaltyChange = (idx, rawValue) => {
    const parsed = rawValue === '' ? 0 : Number.parseInt(rawValue, 10);
    if (Number.isNaN(parsed)) return;
    setHintItems((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, penalty: parsed } : item))
    );
  };

  const handleToggleFile = (idx) => {
    setExistingFiles((prev) =>
      prev.map((file, i) => (i === idx ? { ...file, using: !file.using } : file))
    );
  };

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setSelectedFile(file);
    toast.success('File uploaded successfully');
  };

  return (
    <div>
      <Head>
        <title>Edit Assignment - CTFGuide</title>
      </Head>
      <StandardNav />
      <ClassroomHeaderBar
        classCode={classCode}
        onNewAssignment={() => setViewCreateAssignment(true)}
      />

      <div id="createChallenges" className="mx-auto mt-10 max-w-7xl text-white">
        <h1 style={{ fontSize: '40px' }}>
          Challenge Editor for &quot;{assignmentName}&quot;
        </h1>
        <label htmlFor="challengeName" className="sr-only">
          Challenge Name
        </label>
        <input
          value={newChallengeName}
          id="challengeName"
          onChange={(event) => setNewChallengeName(event.target.value)}
          className={
            errMessage !== ''
              ? 'w-3/4 rounded-lg border border-red-600 bg-neutral-900/90 px-4 py-2 text-3xl font-semibold text-white shadow-lg'
              : 'w-3/4 rounded-lg border border-neutral-600 bg-neutral-900/90 px-4 py-2 text-3xl font-semibold text-white shadow-lg'
          }
          placeholder="Untitled Challenge"
        />
        <div style={{ color: '#ff4c4c', fontWeight: 'bold' }}>{errMessage}</div>

        <div className="mt-4">
          Original Challenge:{' '}
          <span className="mt-4 font-semibold text-blue-500">
            {challenge?.title}
          </span>
        </div>

        <div id="error" className="mt-4 hidden rounded-md bg-red-500 px-4 py-1">
          Something went wrong on our end. Your changes have not been saved. You
          can try again now or later.
        </div>

        <div className="grid grid-cols-2 gap-x-4">
          <ChallengeContentPane
            contentPreview={contentPreview}
            setContentPreview={setContentPreview}
            hintItems={hintItems}
            onHintChange={handleHintChange}
            onPenaltyChange={handlePenaltyChange}
            penaltyErr={penaltyErr}
          />
          <ChallengeEditorPreviewPane
            newChallengeName={newChallengeName}
            creator={challenge?.creator}
            contentPreview={contentPreview}
          />
        </div>

        <ChallengeSolutionSection solution={solution} setSolution={setSolution} />

        <ChallengeContainerConfigSection
          existingConfig={existingConfig}
          setExistingConfig={setExistingConfig}
          newConfig={newConfig}
          setNewConfig={setNewConfig}
          existingFiles={existingFiles}
          onToggleFile={handleToggleFile}
          onDownloadFile={getFile}
          selectedFile={selectedFile}
          onFileChange={handleFileChange}
        />

        <button
          type="button"
          onClick={handleSave}
          disabled={isCreating}
          className="mr-2 mt-6 rounded-lg border-green-600 bg-green-900 px-4 py-2 text-2xl text-white shadow-lg hover:bg-green-800"
          style={{ margin: '10px' }}
        >
          <i className="fas fa-send" aria-hidden="true" />{' '}
          {isCreating ? 'Updating…' : 'Update Challenge'}
        </button>

        <button
          type="button"
          className="mr-2 mt-6 hidden rounded-sm border-blue-600 bg-blue-700 px-4 py-2 text-2xl text-white shadow-lg hover:bg-blue-800"
        >
          <i className="fas fa-save" aria-hidden="true" /> Save as draft
        </button>
      </div>

      <SavedChangesToast />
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
    </div>
  );
}

const Editor = (props) => (
  <EditorContent
    key={props.challenge?.id || 'empty'}
    challenge={props.challenge}
    classCode={props.classCode}
    assignmentName={props.assignmentName}
    title={props.title}
  />
);

export default Editor;
