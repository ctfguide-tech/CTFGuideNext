import React from 'react';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { SavedChangesToast } from '@/components/shared/ChallengeFormParts';
import {
  ForkContentSection,
  ForkEnvironmentSection,
} from '@/components/extracted/shard-06/ForkEditorSections';
import { useForkEditor } from '@/components/extracted/shard-06/useForkEditor';

const Editor = (props) => {
  const {
    newChallengeName,
    setChallengeTitle,
    contentPreview,
    setContentPreview,
    hints,
    handleHintChange,
    penalty,
    handlePenaltyChange,
    penaltyErr,
    solution,
    setSolution,
    existingConfig,
    setExistingConfig,
    newConfig,
    setNewConfig,
    existingFiles,
    handleToggleFile,
    downloadFile,
    selectedFile,
    handleFileChange,
    isCreating,
    submitChallenge,
  } = useForkEditor(props);

  return (
    <div>
      <div id="createChallenges" className="mx-auto mt-10 max-w-7xl text-white">
        <label htmlFor="challengeName" className="sr-only">
          Challenge Name
        </label>
        <input
          value={newChallengeName}
          id="challengeName"
          onChange={(event) => setChallengeTitle(event.target.value)}
          className="w-3/4 rounded-lg border border-neutral-600 bg-neutral-900/90 px-4 py-2 text-3xl font-semibold text-white shadow-lg"
          placeholder="Untitled Challenge"
        />

        <div className="mt-4">
          <i className="fas fa-code-branch" aria-hidden="true" /> You are forking{' '}
          <span className="mt-4 font-semibold text-blue-500">{props.title}</span>
        </div>

        <div id="error" className="mt-4 hidden rounded-md bg-red-500 px-4 py-1">
          Something went wrong on our end. Your changes have not been saved. You
          can try again now or later.
        </div>

        <ForkContentSection
          newChallengeName={newChallengeName}
          creator={props.creator}
          contentPreview={contentPreview}
          onContentChange={setContentPreview}
          hints={hints}
          onHintChange={handleHintChange}
          penalty={penalty}
          onPenaltyChange={handlePenaltyChange}
          penaltyErr={penaltyErr}
        />

        <ForkEnvironmentSection
          solution={solution}
          onSolutionChange={setSolution}
          existingConfig={existingConfig}
          onExistingConfigChange={setExistingConfig}
          newConfig={newConfig}
          onNewConfigChange={setNewConfig}
          existingFiles={existingFiles}
          onToggleFile={handleToggleFile}
          onDownloadFile={downloadFile}
          selectedFile={selectedFile}
          onFileChange={handleFileChange}
        />

        <button
          type="button"
          onClick={submitChallenge}
          disabled={isCreating}
          className="mr-2 mt-6 rounded-lg border-green-600 bg-green-900 px-4 py-2 text-2xl text-white shadow-lg hover:bg-green-800"
        >
          <i className="fas fa-send" aria-hidden="true" />{' '}
          {isCreating ? 'Creating...' : 'Create Challenge'}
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
};

export default Editor;
