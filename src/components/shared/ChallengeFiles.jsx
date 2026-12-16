import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowDownTrayIcon, DocumentIcon } from '@heroicons/react/24/outline';
import { getAttachments, getFile } from '@/utils/file-api';

function fileSize(size) {
  if (!Number.isFinite(size)) return '';
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KiB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MiB`;
}

function Attachment({ file, challengeId }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function download() {
    setBusy(true);
    setError('');
    try {
      await getFile(file, challengeId);
    } catch (err) {
      setError(err.message || 'Download failed. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <li className="rounded-lg border border-neutral-700 bg-neutral-900/60 p-3">
      <div className="flex min-w-0 flex-wrap items-center gap-3">
        <DocumentIcon aria-hidden="true" className="h-5 w-5 shrink-0 text-blue-400" />
        <div className="min-w-0 flex-1 basis-24">
          <p className="break-all text-sm text-white">{file.name}</p>
          <p className="text-xs text-neutral-400">{fileSize(file.size)}</p>
        </div>
        {!file.error && (
          <button
            type="button"
            className="inline-flex min-h-10 items-center gap-2 rounded-md bg-blue-600 px-3 text-sm font-medium text-white hover:bg-blue-500 focus-visible:outline focus-visible:outline-offset-2 focus-visible:outline-blue-300 disabled:cursor-wait disabled:opacity-60"
            aria-label={`Download ${file.name}`}
            onClick={download}
            disabled={busy}
          >
            <ArrowDownTrayIcon aria-hidden="true" className="h-4 w-4" />
            {busy ? 'Downloading…' : 'Download'}
          </button>
        )}
      </div>
      {(file.error || error) && <p role="alert" className="mt-2 text-sm text-red-300">{file.error || error}</p>}
    </li>
  );
}

export function ChallengeFiles({ challenge, isAuthenticated = true, showEmpty = false }) {
  const [legacy, setLegacy] = useState(null);
  const { attachments, fileIds, id } = challenge || {};
  const needsMetadata = !Array.isArray(attachments) && Boolean(fileIds?.length);

  useEffect(() => {
    if (!isAuthenticated || !needsMetadata) return;
    const controller = new AbortController();
    getAttachments({ id, fileIds }, controller.signal).then((files) => {
      if (!controller.signal.aborted) setLegacy({ id, files });
    }).catch((error) => {
      if (!controller.signal.aborted) setLegacy({ id, error: error.message });
    });
    return () => controller.abort();
  }, [id, fileIds, isAuthenticated, needsMetadata]);

  if (!challenge) return null;
  const files = needsMetadata ? (legacy?.id === id ? legacy.files : null) : attachments;
  if (!showEmpty && !needsMetadata && !files?.length) return null;
  let content;
  if (!isAuthenticated) {
    content = (
      <p className="text-sm text-neutral-300">
        <Link href="/login" className="text-blue-300 underline">Sign in</Link> to download challenge files.
      </p>
    );
  } else if (needsMetadata && !files) {
    content = legacy?.id === id && legacy.error
      ? <p role="alert" className="text-sm text-red-300">{legacy.error}</p>
      : <p role="status" className="text-sm text-neutral-300">Loading files…</p>;
  } else if (files?.length) {
    content = (
      <ul className="space-y-2">
        {files.map((file) => <Attachment key={file.id} file={file} challengeId={id} />)}
      </ul>
    );
  } else {
    content = <p className="text-sm text-neutral-400">This challenge has no attached files.</p>;
  }

  return (
    <section className="mt-4 min-w-0 space-y-3 border-t border-neutral-700 pt-4">
      <h2 className="text-lg font-medium text-white">Challenge files</h2>
      {content}
    </section>
  );
}
