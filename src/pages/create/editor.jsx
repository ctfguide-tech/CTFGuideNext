import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import {
  StudioLayout,
  StudioDialog,
  Notice,
} from '@/components/create/StudioLayout';
import MarkdownEditor from '@/components/create/MarkdownEditor';
import { studioApi } from '@/components/create/studioApi';
import { extractSafeYoutubeId } from '@/utils/formatters';
import s from '@/components/create/Studio.module.css';

const back = '/create?tab=writeups';

function WriteupForm({ item }) {
  const router = useRouter();
  const [title, setTitle] = useState(item.title || '');
  const [content, setContent] = useState(item.content || '');
  const [video, setVideo] = useState(item.hasVideo ? item.videoUrl || '' : '');
  const [draft, setDraft] = useState(item.draft);
  const [busy, setBusy] = useState(false);
  const [action, setAction] = useState('');
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const deleting = action === 'delete';
  const videoId = extractSafeYoutubeId(video);
  const path = '/writeups/' + encodeURIComponent(item.id);
  const dirty = () => {
    setStatus('Unsaved changes');
    setError('');
  };
  async function save() {
    if (busy) return;
    setBusy(true);
    setError('');
    setStatus('');
    try {
      if (deleting) {
        await studioApi(path, { method: 'DELETE' });
        await router.replace(back + '&wdeleted=true');
        return;
      }
      if (video.trim() && !videoId)
        throw new Error('Enter a valid YouTube link or clear the video field.');
      if (
        (!draft || action === 'publish') &&
        (!title.trim() || (!content.trim() && !videoId))
      )
        throw new Error(
          'Add a title and either text or a video before publishing.',
        );
      const saved = await studioApi(path, {
        method: 'PUT',
        data: {
          title: title.trim(),
          content,
          hasVideo: Boolean(videoId),
          videoUrl: videoId ? 'https://www.youtube.com/watch?v=' + videoId : '',
        },
      });
      if (!saved?.updatedWriteUp)
        throw new Error('Could not save your changes.');
      setTitle(saved.updatedWriteUp.title);
      if (action === 'publish') {
        const result = await studioApi(path + '/publish', { method: 'PUT' });
        if (result?.publishedWriteUp?.draft !== false)
          throw new Error('Your draft was saved, but could not be published.');
        setDraft(false);
        setStatus('Writeup published.');
      } else setStatus(draft ? 'Draft saved.' : 'Changes saved.');
    } catch (err) {
      setError(err.message);
    } finally {
      setAction('');
      setBusy(false);
    }
  }
  return (
    <>
      <div className={s.heading}>
        <div>
          <h1>Writeup editor</h1>
          <p className={s.sub} role="status">
            {draft ? 'Draft' : 'Published'}
            {status ? ' · ' + status : ''}
          </p>
        </div>
        <div className={s.actions}>
          <button
            type="button"
            className={s.button}
            disabled={busy}
            onClick={() => setAction('delete')}
          >
            Delete
          </button>
          <button
            type="button"
            className={draft ? s.button : s.primary}
            disabled={busy}
            onClick={save}
          >
            {busy && !action
              ? 'Saving…'
              : draft
                ? 'Save draft'
                : 'Save changes'}
          </button>
          {draft && (
            <button
              type="button"
              className={s.primary}
              disabled={busy}
              onClick={() => setAction('publish')}
            >
              Publish
            </button>
          )}
        </div>
      </div>
      {error && (
        <p role="alert" className={s.error}>
          {error}
        </p>
      )}
      <fieldset className={s.panel} disabled={busy}>
        <label>
          Title
          <input
            id="writeup-title"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              dirty();
            }}
            placeholder="Name your writeup"
          />
        </label>
        <MarkdownEditor
          label="Writeup"
          value={content}
          onChange={(value) => {
            setContent(value);
            dirty();
          }}
        >
          {videoId && (
            <iframe
              title="Video preview"
              src={'https://www.youtube-nocookie.com/embed/' + videoId}
              allowFullScreen
            />
          )}
        </MarkdownEditor>
        <label className={s.field}>
          YouTube video (optional)
          <input
            id="writeup-video"
            type="text"
            inputMode="url"
            placeholder="Paste a YouTube URL or video ID"
            value={video}
            onChange={(e) => {
              setVideo(e.target.value);
              dirty();
            }}
          />
        </label>
      </fieldset>
      {!draft && item.challenge?.id && (
        <Link
          className={s.link}
          href={
            '/challenges/' +
            encodeURIComponent(item.challenge.id) +
            '/write-up/' +
            encodeURIComponent(item.id)
          }
        >
          View published writeup
        </Link>
      )}
      {action && (
        <StudioDialog
          title={deleting ? 'Delete this writeup?' : 'Publish this writeup?'}
          close={() => setAction('')}
          busy={busy}
        >
          <p>
            {deleting
              ? 'This permanently removes your writeup.'
              : 'Your latest changes will be saved and shared on the challenge page.'}
          </p>
          <div className={s.actions}>
            <button
              type="button"
              className={s.button}
              disabled={busy}
              onClick={() => setAction('')}
            >
              Cancel
            </button>
            <button
              type="button"
              className={deleting ? s.danger : s.primary}
              disabled={busy}
              onClick={save}
            >
              {busy
                ? 'Please wait…'
                : deleting
                  ? 'Delete writeup'
                  : 'Publish writeup'}
            </button>
          </div>
        </StudioDialog>
      )}
    </>
  );
}

function LoadWriteup({ id }) {
  const [item, setItem] = useState(null);
  const [error, setError] = useState('');
  const [attempt, retry] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    setError('');
    studioApi('/writeups/fetch/' + encodeURIComponent(id), {
      signal: controller.signal,
    })
      .then((data) => {
        if (!data?.isOwner || data.id !== id)
          throw new Error('Only the author can edit this writeup.');
        if (!controller.signal.aborted) setItem(data);
      })
      .catch((err) => {
        if (!controller.signal.aborted) setError(err.message);
      });
    return () => controller.abort();
  }, [id, attempt]);
  if (error) return <Notice retry={() => retry((n) => n + 1)}>{error}</Notice>;
  return item ? <WriteupForm item={item} /> : <Notice>Loading writeup…</Notice>;
}

export default function Editor() {
  const {
    isReady,
    query: { cid },
  } = useRouter();
  return (
    <StudioLayout title="Writeup editor" back={back}>
      {isReady && typeof cid === 'string' && cid ? (
        <LoadWriteup id={cid} key={cid} />
      ) : (
        <Notice>
          {isReady
            ? 'Select a writeup in Creator Studio to edit it.'
            : 'Loading writeup…'}
        </Notice>
      )}
    </StudioLayout>
  );
}
