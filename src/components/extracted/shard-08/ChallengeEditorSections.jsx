import { MarkdownViewer } from '@/components/MarkdownViewer';
import { ExistingFilesPanel } from '@/components/shared/ChallengeFormParts';
import ClassroomNav from '@/components/groups/classroomNav';

export function ClassroomHeaderBar({ classCode, onNewAssignment }) {
  return (
    <header className="bg-neutral-800">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-10 justify-between">
          <ClassroomNav classCode={classCode} />
          <div className="flex items-center">
            <button
              type="button"
              onClick={onNewAssignment}
              className="rounded-lg bg-neutral-800/80 px-4 py-0.5 text-white"
            >
              <i className="fas fa-plus-circle pe-2" aria-hidden="true" /> New Assignment
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}

export function ChallengeContentPane({
  contentPreview,
  setContentPreview,
  hintItems,
  onHintChange,
  onPenaltyChange,
  penaltyErr,
}) {
  return (
    <div className="mt-5 rounded-sm border border-gray-900 bg-neutral-800/40 shadow-lg ring-1 ring-black ring-opacity-5">
      <h3 className="rounded-t-lg bg-blue-800 px-4 py-1.5 text-xl font-medium leading-6 text-white">
        Challenge Content
      </h3>
      <div className="px-5 py-5">
        <label
          htmlFor="content"
          className="block truncate text-xl font-medium text-white"
        >
          Challenge Instructions
        </label>
        <textarea
          value={contentPreview}
          id="content"
          placeholder="You can use Markdown here! "
          className="mt-2 h-40 w-full rounded-lg border-neutral-800 bg-neutral-900 px-5 py-4 text-white shadow-lg"
          onChange={(event) => setContentPreview(event.target.value)}
        />

        <div className="py-5">
          {hintItems.map((hint, idx) => (
            <div key={hint.id}>
              <label
                htmlFor={`hint-text-${hint.id}`}
                className="mt-4 block truncate text-xl font-medium text-white"
              >
                Hint {idx + 1}
              </label>
              <div className="flex justify-between">
                <textarea
                  id={`hint-text-${hint.id}`}
                  onChange={(e) => onHintChange(idx, e.target.value)}
                  value={hint.message}
                  placeholder="No hint set"
                  className="mt-1 w-full rounded-lg border-neutral-800 bg-neutral-900 text-white shadow-lg"
                  style={{ flexBasis: '85%' }}
                />
                <label htmlFor={`hint-penalty-${hint.id}`} className="sr-only">
                  Hint {idx + 1} penalty
                </label>
                <input
                  id={`hint-penalty-${hint.id}`}
                  value={hint.penalty}
                  onChange={(e) => onPenaltyChange(idx, e.target.value)}
                  max={0}
                  placeholder={String(-idx * 5)}
                  type="number"
                  className={
                    penaltyErr === ''
                      ? 'mt-1 w-full rounded-lg border-neutral-800 bg-neutral-900 text-white shadow-lg'
                      : 'mt-1 w-full rounded-lg border-red-800 bg-neutral-900 text-white shadow-lg'
                  }
                  style={{ flexBasis: '15%' }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function ChallengeEditorPreviewPane({
  newChallengeName,
  creator,
  contentPreview,
}) {
  const creatorName = creator || 'anonymous';

  return (
    <div className="mt-5 rounded-sm border border-gray-900 bg-neutral-800/40 shadow-lg ring-1 ring-black ring-opacity-5">
      <h3 className="rounded-t-lg bg-blue-800 px-4 py-1.5 text-xl font-medium leading-6 text-white">
        Challenge Content Preview
      </h3>
      <div
        className="w-full py-10"
        style={{
          backgroundSize: 'cover',
          backgroundImage:
            'url("https://images.unsplash.com/photo-1633259584604-afdc243122ea?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1770&q=80")',
        }}
      >
        <div className="mx-auto my-auto flex text-center">
          <h1
            className="mx-auto my-auto text-4xl font-semibold text-white"
            id="challengeName2"
          >
            {' '}
            {newChallengeName}{' '}
          </h1>
        </div>
        <div className="mx-auto my-auto text-center text-lg text-white">
          <div className="my-auto flex place-items-center justify-center">
            <p className="my-auto mr-2 text-sm">Created by</p>
            <img
              className="my-auto mr-2 h-6 w-6 rounded-full bg-neutral-900"
              src={`https://robohash.org/${encodeURIComponent(creatorName)}.png?set=set1&size=150x150`}
              alt=""
            />
            <p className="my-auto text-sm">{creatorName}</p>
          </div>
        </div>
      </div>
      <div className="px-5 py-5">
        <MarkdownViewer content={contentPreview} />
      </div>
    </div>
  );
}

export function ChallengeSolutionSection({ solution, setSolution }) {
  return (
    <div className="mt-5 rounded-sm bg-neutral-800/40 shadow-lg">
      <h3 className="mt-6 rounded-t-lg bg-blue-800 px-4 py-1.5 text-xl font-medium leading-6 text-white">
        Challenge Solution
      </h3>
      <div className="px-5 py-5">
        <label htmlFor="solution" className="sr-only">
          Challenge Solution
        </label>
        <textarea
          value={solution}
          onChange={(e) => setSolution(e.target.value)}
          id="solution"
          placeholder="Not having a solution, is a different kinda evil."
          className="mt-1 w-full rounded-lg border-neutral-800 bg-neutral-900 text-white shadow-lg"
        />
      </div>
    </div>
  );
}

export function ChallengeContainerConfigSection({
  existingConfig,
  setExistingConfig,
  newConfig,
  setNewConfig,
  existingFiles,
  onToggleFile,
  onDownloadFile,
  selectedFile,
  onFileChange,
}) {
  const configFields = [
    {
      id: 'existing-config',
      label: 'Existing Configuration',
      value: existingConfig,
      onChange: setExistingConfig,
    },
    {
      id: 'new-config',
      label: 'Add your own configurations',
      value: newConfig,
      onChange: setNewConfig,
    },
  ];

  return (
    <div className="mt-5 rounded-sm bg-neutral-800/40 shadow-lg">
      <h3 className="mt-6 rounded-t-lg bg-blue-800 px-4 py-1.5 text-xl font-medium leading-6 text-white">
        Environment Container Configuration
      </h3>
      <div className="grid w-full grid-cols-2 gap-x-8 px-5 py-5">
        {configFields.map((field) => (
          <div key={field.id}>
            <label htmlFor={field.id} className="block text-lg">
              {field.label}
            </label>
            <textarea
              id={field.id}
              value={field.value}
              onChange={(e) => field.onChange(e.target.value)}
              className="mt-4 w-full border-none bg-black text-white"
            />
          </div>
        ))}
      </div>

      <div className="px-4">
        <div className="bg-neutral-850 mt-2 rounded-lg border border-neutral-500 px-4 py-2 text-white">
          <b>✨ What is this?</b>
          <p>
            When we spin up your container, we will run the commands in this
            configuration file. If you are modifying a fork, you should assume
            their configuration file will be run first, then yours is run
            afterwards.
          </p>
        </div>
        <br />
      </div>

      <div className="flex px-5">
        <span>Existing Challenge Files </span>
        <span style={{ marginLeft: '35%' }}>Import files from your computer</span>
      </div>
      <ExistingFilesPanel
        existingFiles={existingFiles}
        onToggleFile={onToggleFile}
        onDownloadFile={onDownloadFile}
        selectedFile={selectedFile}
        onFileChange={onFileChange}
        inputId="update-challenge-file-upload"
      />
    </div>
  );
}
