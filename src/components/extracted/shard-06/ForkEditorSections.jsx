import { MarkdownViewer } from '@/components/MarkdownViewer';
import { ExistingFilesPanel } from '@/components/shared/ChallengeFormParts';

const HINT_SLOTS = ['hint-1', 'hint-2', 'hint-3'];

export function ForkContentSection({
  newChallengeName,
  creator,
  contentPreview,
  onContentChange,
  hints,
  onHintChange,
  penalty,
  onPenaltyChange,
  penaltyErr,
}) {
  return (
    <div className="grid grid-cols-2 gap-x-4">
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
            onChange={(event) => onContentChange(event.target.value)}
          />

          <div className="py-5">
            {HINT_SLOTS.map((slot, idx) => {
              const hint = hints[idx] ?? '';
              return (
                <div key={slot}>
                  <label
                    htmlFor={`fork-hint-${idx + 1}`}
                    className="mt-4 block truncate text-xl font-medium text-white"
                  >
                    Hint {idx + 1}
                  </label>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                    }}
                  >
                    <textarea
                      id={`fork-hint-${idx + 1}`}
                      onChange={(e) => onHintChange(idx, e.target.value)}
                      value={hint}
                      placeholder="No hint set"
                      className="mt-1 w-full rounded-lg border-neutral-800 bg-neutral-900 text-white shadow-lg"
                      style={{ flexBasis: '85%' }}
                    />
                    <label htmlFor={`fork-penalty-${idx + 1}`} className="sr-only">
                      Hint {idx + 1} Penalty
                    </label>
                    <input
                      id={`fork-penalty-${idx + 1}`}
                      value={penalty[idx]}
                      onChange={(e) => {
                        const raw = e.target.value;
                        if (raw === '') {
                          onPenaltyChange(idx, 0);
                          return;
                        }
                        const parsed = Number.parseInt(raw, 10);
                        onPenaltyChange(idx, Number.isNaN(parsed) ? 0 : parsed);
                      }}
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
              );
            })}
          </div>
        </div>
      </div>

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
            <h1 className="mx-auto my-auto text-4xl font-semibold text-white" id="challengeName2">
              {' '}
              {newChallengeName}{' '}
            </h1>
          </div>
          <div className="mx-auto my-auto text-center text-lg text-white">
            <div className="my-auto flex place-items-center justify-center">
              <p className="my-auto mr-2 text-sm">Created by</p>
              {creator && (
                <img
                  className="my-auto mr-2 h-6 w-6 rounded-full bg-neutral-900"
                  src={`https://robohash.org/${creator}.png?set=set1&size=150x150`}
                  alt={`${creator} avatar`}
                />
              )}
              <p className="my-auto text-sm">{creator}</p>
            </div>
          </div>
        </div>
        <div className="px-5 py-5">
          <div contentEditable={false}>
            <MarkdownViewer content={contentPreview} />
          </div>
        </div>
      </div>
    </div>
  );
}

export function ForkEnvironmentSection({
  solution,
  onSolutionChange,
  existingConfig,
  onExistingConfigChange,
  newConfig,
  onNewConfigChange,
  existingFiles,
  onToggleFile,
  onDownloadFile,
  selectedFile,
  onFileChange,
}) {
  return (
    <>
      <div className="900 mt-5 rounded-sm bg-neutral-800/40 shadow-lg">
        <h3 className="mt-6 rounded-t-lg bg-blue-800 px-4 py-1.5 text-xl font-medium leading-6 text-white">
          Challenge Solution
        </h3>
        <div className="px-5 py-5">
          <label htmlFor="solution" className="sr-only">
            Challenge Solution
          </label>
          <textarea
            value={solution}
            onChange={(e) => onSolutionChange(e.target.value)}
            id="solution"
            placeholder="Not having a solution, is a different kinda evil."
            className="mt-1 w-full rounded-lg border-neutral-800 bg-neutral-900 text-white shadow-lg"
          />
        </div>
      </div>

      <div className="900 mt-5 rounded-sm bg-neutral-800/40 shadow-lg">
        <h3 className="mt-6 rounded-t-lg bg-blue-800 px-4 py-1.5 text-xl font-medium leading-6 text-white">
          Environment Container Configuration
        </h3>
        <div className="grid w-full grid-cols-2 gap-x-8 px-5 py-5">
          <div>
            <label htmlFor="existing-config" className="block text-lg">
              Existing Configuration
            </label>
            <textarea
              id="existing-config"
              value={existingConfig}
              onChange={(e) => onExistingConfigChange(e.target.value)}
              className="mt-4 w-full border-none bg-black text-white"
            />
          </div>
          <div className="text-lg">
            <label htmlFor="new-config" className="block text-lg">
              Add your own configurations
            </label>
            <textarea
              id="new-config"
              value={newConfig}
              onChange={(e) => onNewConfigChange(e.target.value)}
              className="mt-4 w-full border-none bg-black text-white"
            />
          </div>
        </div>
        <div className="px-4">
          <div className="bg-neutral-850 mt-2 rounded-lg border border-neutral-500 px-4 py-2 text-white">
            <b>✨ What is this?</b>
            <p>
              When we spin up your container, we will run the commands in this configuration file. If
              you are modifying a fork, you should assume their configuration file will be run first,
              then yours is run afterwards.
            </p>
          </div>
          <br />
        </div>

        <ExistingFilesPanel
          existingFiles={existingFiles}
          onToggleFile={onToggleFile}
          onDownloadFile={onDownloadFile}
          selectedFile={selectedFile}
          onFileChange={onFileChange}
          inputId="fork-existing-upload"
        />
      </div>
    </>
  );
}
