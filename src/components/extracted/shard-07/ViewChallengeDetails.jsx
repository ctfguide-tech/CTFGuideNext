import Link from 'next/link';
import { MarkdownViewer } from '@/components/MarkdownViewer';
import { formatUtcDateTime } from '@/utils/formatters';

export default function ViewChallengeDetails({
  challenge,
  files,
  moderatorNotes,
  onModeratorNotesChange,
  basePoints,
  onBasePointsChange,
}) {
  const creator = challenge?.creator || '';

  return (
    <div className="mt-6 px-4 sm:px-6 text-white">
      <div className="bg-neutral-800 p-3 gap-x-4 w-full">
        <p>
          <i className="fas fa-exclamation-triangle" aria-hidden="true" /> Don&apos;t
          forget to make sure the challenge is including an explanation.
        </p>
      </div>
      <div className="mt-6 grid grid-cols-3 gap-y-8">
        <div className="col-span-3">
          <h2 className="font-bold text-blue-600 mb-1">Description</h2>
          <MarkdownViewer
            className="bg-neutral-800 p-3 rounded-md"
            content={challenge?.content || ''}
          />
        </div>
        <div>
          <h2 className="font-bold text-blue-600 mb-1">Flag</h2>
          <p>{challenge?.solution?.keyword || 'N/A'}</p>
        </div>
        <div>
          <h2 className="font-bold text-blue-600 mb-1">Difficulty</h2>
          <p>{challenge?.difficulty}</p>
        </div>
        <div>
          <h2 className="font-bold text-blue-600 mb-1">Creator</h2>
          <p className="text-blue-200">
            {creator ? (
              <Link href={`/users/${creator}`}>
                {creator}{' '}
                <i className="fas fa-external-link-square-alt" aria-hidden="true" />
              </Link>
            ) : (
              'N/A'
            )}
          </p>
        </div>
        <div>
          <h2 className="font-bold text-blue-600 mb-1">Category</h2>
          <p>{challenge?.category}</p>
        </div>
        <div>
          <h2 className="font-bold text-blue-600 mb-1">Date of Creation</h2>
          <p>{formatUtcDateTime(challenge?.createdAt, 'N/A')}</p>
        </div>
        <div>
          <h2 className="font-bold text-blue-600 mb-1">Last Updated</h2>
          <p>{formatUtcDateTime(challenge?.updatedAt, 'N/A')}</p>
        </div>
        <div className="col-span-3">
          <label
            htmlFor="view-challenge-commands"
            className="block font-bold text-blue-600 mb-1"
          >
            Environment Container Configuration
          </label>
          <textarea
            id="view-challenge-commands"
            value={challenge?.commands || ''}
            readOnly
            className="mt-2 w-full border-none bg-black text-white"
          />

          <h2 className="font-bold text-blue-600 mb-1 mt-4">Uploaded Files</h2>
          <div className="mt-2">
            {files.length > 0 ? (
              files.map((file) => (
                <div
                  key={file.id}
                  className="flex items-center justify-between p-2 border-b border-neutral-600"
                >
                  <span className="text-white">{file.name}</span>
                  <a
                    href={file.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-500 hover:text-blue-700"
                  >
                    Download
                  </a>
                </div>
              ))
            ) : (
              <p className="text-neutral-400">No files uploaded</p>
            )}
          </div>

          <label
            htmlFor="moderator-notes"
            className="block font-bold text-blue-600 mb-1 mt-4"
          >
            Moderator Notes
          </label>
          <textarea
            id="moderator-notes"
            value={moderatorNotes}
            onChange={(e) => onModeratorNotesChange(e.target.value)}
            placeholder="Challenge creators can see these notes if you request changes!"
            className="bg-neutral-800 w-full border-neutral-700"
          />

          <div className="mt-6 flex rounded-md items-center">
            <label
              htmlFor="challenge-base-points"
              className="font-bold text-blue-600 mb-1"
            >
              Set Base Points
            </label>
            <div className="ml-auto">
              <p className="mb-2 text-sm font-bold">
                <i className="fas fa-info-circle" aria-hidden="true" />{' '}
                <span className="text-blue-200">Beginner: 100</span>,{' '}
                <span className="text-green-200">Easy: 200</span>,{' '}
                <span className="text-yellow-200">Medium: 300</span>,{' '}
                <span className="text-red-200">Hard: 400</span>,{' '}
                <span className="text-indigo-200">Insane: 500</span>
              </p>
            </div>
          </div>
          <input
            id="challenge-base-points"
            type="number"
            value={basePoints}
            onChange={(e) => onBasePointsChange(e.target.value)}
            placeholder="0"
            className="bg-neutral-800 w-full border-neutral-700"
          />
        </div>
      </div>
    </div>
  );
}
