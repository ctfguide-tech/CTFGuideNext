import { MarkdownViewer } from '@/components/MarkdownViewer';

const HINT_KEYS = ['demo-hint-1', 'demo-hint-2', 'demo-hint-3'];

export function DemoAssignmentSlide({
  assignment,
  flagInput,
  setFlagInput,
  checkFlag,
  solved,
  hints,
  showHint,
  submitAssignment,
  submitted,
  loading,
}) {
  return (
    <div style={{ backgroundColor: '#212121' }} className="h-100 resize-x overflow-scroll px-8 py-4">
      <div className="mx-auto mt-4 max-w-6xl">
        <h2 className="text-xl font-semibold text-white">Assignment Description</h2>
        <MarkdownViewer className="text-white" content={assignment && assignment.description} />

        <b className="text-white">ASSOCIATED FILES</b>
        <hr className="rounded-lg border border-blue-600 bg-neutral-900" />
        <div className="mt-4 cursor-pointer rounded-lg border border-neutral-800/50 bg-neutral-800/50 px-4 py-1 text-white hover:bg-neutral-700/10">
          <p className="text-md">
            <i className="fas fa-file-archive mr-2 text-white" aria-hidden="true" />
            this_is_flag.zip
          </p>
        </div>

        <p className="mt-6 font-semibold text-white">FLAG SUBMISSION</p>
        <hr className="rounded-lg border border-blue-600 bg-neutral-900" />

        <label htmlFor="demo-flag-input" className="sr-only">
          Flag Submission
        </label>
        <input
          id="demo-flag-input"
          placeholder="Think you got the flag? Enter it here!"
          className="mt-4 w-full cursor-pointer rounded-lg border border-neutral-800/50 bg-neutral-800/50 px-4 py-1 text-white hover:bg-neutral-700/10"
          onChange={(e) => setFlagInput(e.target.value)}
          value={flagInput}
        />
        <button
          type="button"
          onClick={checkFlag}
          className="mt-3 rounded-lg bg-green-800 px-2 py-1 text-white hover:bg-green-700"
        >
          Check Flag
        </button>

        {solved === true && (
          <i
            className="fa fa-check-circle"
            style={{ color: 'lightgreen', position: 'relative', left: '5px' }}
            aria-hidden="true"
          />
        )}
        {solved === false && (
          <i
            className="fa fa-times"
            style={{ color: '#D8504D', position: 'relative', left: '5px' }}
            aria-hidden="true"
          />
        )}

        <p className="mt-6 font-semibold text-white">HINTS</p>
        <hr className="rounded-lg border border-blue-600 bg-neutral-900" />
        {hints.map((hint, idx) => (
          <button
            key={HINT_KEYS[idx]}
            type="button"
            className="mb-2 mt-3 flex w-full cursor-pointer justify-between border-l-2 border-yellow-600 bg-[#212121] px-4 text-left text-lg"
            onClick={() => showHint(idx)}
          >
            <span className="text-sm text-white">
              Hint {idx + 1}: {hint.message}
            </span>
            <span className="text-white">
              {assignment && assignment.challenge.hints[idx].penalty} points
            </span>
          </button>
        ))}

        <button
          type="button"
          onClick={submitAssignment}
          className="mt-3 rounded-lg bg-green-800 px-2 py-1 text-white hover:bg-green-700"
          disabled={loading}
        >
          {submitted ? 'Resubmit' : 'Submit'}
        </button>
      </div>
    </div>
  );
}

const PAYLOAD_SNIPPET = [
  'var colors = ["red", "blue", "green", "yellow", "orange", "purple"];',
  'var color = colors[Math.floor(Math.random() * colors.length)];',
  'console.log("I spy something " + color);',
  'var key = colors[1] + colors[2] + 21;',
  '// console.log(key)',
].join('\n');

export function DemoWalkthroughSlide() {
  return (
    <div
      style={{ backgroundColor: '#212121' }}
      className="h-screen max-h-screen overflow-y-auto px-8 py-4 text-white"
    >
      <h2 className="text-2xl font-bold text-white">I spy with my little eyes</h2>
      <p className="text-blue-500">@pranavramesh @ray</p>
      <h3 className="mt-4 text-xl font-semibold text-white">Understanding the payload</h3>
      <p className="text-white">
        It looks like this payload is just a malicious node.js file. Strange. Usually, payloads are
        super hidden - but in this case we have access to the actual payload file.
      </p>
      <p className="mt-4">Let&apos;s go ahead and take a look at the code of the payload.</p>
      <div className="mt-4 bg-black p-4 text-white" style={{ fontFamily: 'Arial' }}>
        <p>
          no@ctfguide:~$ <span className="text-yellow-400">nano hackerman.js</span>
        </p>
      </div>
      <p className="mt-4 text-white">The code for this payload seems relatively simple.</p>
      <pre
        className="mt-4 whitespace-pre-wrap bg-black p-4 text-white"
        style={{ fontFamily: 'Arial' }}
      >
        {PAYLOAD_SNIPPET}
      </pre>
      <p className="mt-4 text-white">Are you seeing what I&apos;m seeing?!</p>
      <pre
        className="mt-4 whitespace-pre-wrap bg-black p-4 text-white"
        style={{ fontFamily: 'Arial' }}
      >
        {'var key = colors[1] + colors[2] + 21;\n// console.log(key)'}
      </pre>
      <p className="mt-4 pb-20 text-white">
        It looks like the decryption key is just the second color + the third color +
        &quot;21&quot;. Looking at the array of colors it seems like the key is bluegreen21.
      </p>
    </div>
  );
}

export function DemoCompletionSlide() {
  return (
    <div style={{ backgroundColor: '#212121' }} className="h-100 resize-x px-4 py-4">
      <h2 className="mx-auto mt-20 text-center text-6xl font-semibold text-white">Nice work!</h2>
      <p className="mx-auto mt-4 text-center text-xl font-semibold text-white">
        You&apos;ve finished this lesson.
      </p>
    </div>
  );
}
