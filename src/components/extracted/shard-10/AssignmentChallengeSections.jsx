import { MarkdownViewer } from '@/components/MarkdownViewer';
import { ChallengeFileDropzone } from '@/components/shared/ChallengeFormParts';

const HINT_KEYS = ['hint-1', 'hint-2', 'hint-3'];

export function ChallengeMetadataFields({
  newChallengeName,
  setNewChallengeName,
  difficulty,
  setDifficulty,
  category,
  setCategory,
}) {
  return (
    <>
      <label htmlFor="challengeName" className="sr-only">
        Challenge Name
      </label>
      <input
        value={newChallengeName}
        id="challengeName"
        onChange={(event) => setNewChallengeName(event.target.value)}
        className="w-3/4 rounded-lg border border-neutral-600 bg-neutral-900/90 px-4 py-2 text-3xl font-semibold text-white shadow-lg"
        placeholder="Untitled Challenge"
      />

      <div className="mt-4 flex flex-shrink-0">
        <div className="w-full">
          <label htmlFor="difficulty" className="block text-base font-medium text-white">
            Difficulty
          </label>
          <select
            id="difficulty"
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
            name="difficulty"
            className="mb-4 mt-1 w-1/3 rounded-md border-neutral-600 bg-neutral-900/90 py-2 pl-3 pr-20 text-base text-white focus:outline-none sm:text-sm"
          >
            <option value="beginner">Beginner</option>
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
            <option value="insane">Insane</option>
          </select>
        </div>
        <div className="w-full">
          <label htmlFor="category" className="block text-base font-medium text-white">
            Category
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            id="category"
            name="category"
            className="mb-4 ml-4 mt-1 w-1/3 rounded-md border-neutral-600 bg-neutral-900/90 py-2 pl-3 pr-20 text-base text-white focus:outline-none sm:text-sm"
          >
            <option value="forensics">forensics</option>
            <option value="cryptography">cryptography</option>
            <option value="web">web</option>
            <option value="reverse engineering">reverse engineering</option>
            <option value="programming">programming</option>
            <option value="pwn">pwn</option>
            <option value="basic">basic</option>
            <option value="other">other</option>
          </select>
        </div>
      </div>
    </>
  );
}

export function ChallengeContentSection({
  contentPreview,
  setContentPreview,
  hints,
  setHints,
  penalty,
  setPenalty,
  penaltyErr,
  newChallengeName,
  username,
}) {
  const safeUsername = username || 'anonymous';
  const avatarSrc = `https://robohash.org/${encodeURIComponent(safeUsername)}.png?set=set1&size=150x150`;

  return (
    <div className="grid grid-cols-2 gap-x-4">
      <div className="mt-5 rounded-sm border border-gray-900 bg-neutral-800/40 shadow-lg ring-1 ring-black ring-opacity-5">
        <h3 className="rounded-t-lg bg-blue-800 px-4 py-1.5 text-xl font-medium leading-6 text-white">
          Challenge Content
        </h3>
        <div className="px-5 py-5">
          <label htmlFor="content" className="block truncate text-xl font-medium text-white">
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
            {hints.map((hint, idx) => (
              <div key={HINT_KEYS[idx]}>
                <label
                  htmlFor={`hint-input-${idx}`}
                  className="mt-4 block truncate text-xl font-medium text-white"
                >
                  Hint {idx + 1}
                </label>
                <div className="flex justify-between gap-2">
                  <textarea
                    id={`hint-input-${idx}`}
                    onChange={(e) => {
                      const val = e.target.value;
                      setHints((prevState) => {
                        const newState = [...prevState];
                        newState[idx] = val;
                        return newState;
                      });
                    }}
                    value={hint}
                    placeholder="No hint set"
                    className="mt-1 w-full rounded-lg border-neutral-800 bg-neutral-900 text-white shadow-lg"
                    style={{ flexBasis: '85%' }}
                  />
                  <label htmlFor={`hint-penalty-${idx}`} className="sr-only">
                    Hint {idx + 1} Penalty
                  </label>
                  <input
                    id={`hint-penalty-${idx}`}
                    value={penalty[idx]}
                    onChange={(e) => {
                      const rawValue = e.target.value;
                      const parsed = rawValue ? Number(rawValue) : 0;
                      const safeValue = Number.isFinite(parsed) ? Math.trunc(parsed) : 0;
                      setPenalty((prevState) => {
                        const newState = [...prevState];
                        newState[idx] = safeValue;
                        return newState;
                      });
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
            ))}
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
            <h2
              className="mx-auto my-auto text-4xl font-semibold text-white"
              id="challengeName2"
            >
              {newChallengeName}
            </h2>
          </div>
          <div className="mx-auto my-auto text-center text-lg text-white">
            <div className="my-auto flex place-items-center justify-center">
              <p className="my-auto mr-2 text-sm">Created by</p>
              <img
                className="my-auto mr-2 h-6 w-6 rounded-full bg-neutral-900"
                src={avatarSrc}
                alt=""
              />
              <p className="my-auto text-sm">{safeUsername}</p>
            </div>
          </div>
        </div>
        <div className="px-5 py-5">
          <MarkdownViewer content={contentPreview} />
        </div>
      </div>
    </div>
  );
}

export function ChallengeSolutionSection({ solution, setSolution }) {
  return (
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
  newConfig,
  setNewConfig,
  selectedFile,
  onFileChange,
}) {
  return (
    <div className="900 mt-5 rounded-sm bg-neutral-800/40 shadow-lg">
      <h3 className="mt-6 rounded-t-lg bg-blue-800 px-4 py-1.5 text-xl font-medium leading-6 text-white">
        Environment Container Configuration
      </h3>
      <div className="grid w-full grid-cols-1 gap-x-8 px-5 py-5">
        <div className="text-lg">
          <label htmlFor="container-config" className="block text-lg font-medium text-white">
            Add your own configurations
          </label>
          <textarea
            id="container-config"
            value={newConfig}
            onChange={(e) => setNewConfig(e.target.value)}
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
      </div>

      <div className="mt-4 px-5 py-1">
        <p className="text-lg font-medium text-white">Import files from your computer</p>
        <ChallengeFileDropzone
          inputId="assignment-challenge-file-upload"
          selectedFile={selectedFile}
          onChange={onFileChange}
        />

        <div className="bg-neutral-850 mb-10 mt-10 rounded-lg border border-neutral-500 px-4 py-2 text-white">
          <b>🗒️ A note about file uploads</b>
          <p>Please assume that files are placed in the home directory.</p>
        </div>
      </div>
    </div>
  );
}
