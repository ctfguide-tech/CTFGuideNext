import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { Download } from 'lucide-react';
import {
  getAttachments,
  getFile,
  selectedAttachmentIds,
  MAX_FILE_BYTES,
} from '@/utils/file-api';
import { CHALLENGE_CATEGORIES } from '@/components/extracted/shard-12/challengeEditorUtils';
import { StudioLayout, StudioDialog, Notice } from './StudioLayout';
import { studioApi } from './studioApi';
import MarkdownEditor from './MarkdownEditor';
import s from './Studio.module.css';

const difficulties = [
  'Beginner',
  'Easy',
  'Medium',
  'Hard',
  'Insane',
  'Impossible',
];
const blank = {
  category: ['forensics'],
  difficulty: 'EASY',
  Hints: [],
  isRoot: true,
  attachments: [],
};

function ChallengeForm({ challenge }) {
  const router = useRouter();
  const { id, category, Hints } = challenge;
  const [files, setFiles] = useState(() =>
    challenge.attachments.map((f) => ({ ...f, using: true })),
  );
  const [content, setContent] = useState(challenge.content || '');
  const [review, setReview] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [fileError, setFileError] = useState('');
  const [categoryName] = category;
  const existingCategory = categoryName?.toLowerCase();
  const download = async (file) => {
    setFileError('');
    try {
      await getFile(file, id);
    } catch (err) {
      setFileError(err.message);
    }
  };
  function prepare(event) {
    event.preventDefault();
    setError('');
    const data = new FormData(event.currentTarget);
    const name = data.get('name').trim();
    const solution = data.get('solution');
    if (!name || !content.trim())
      return setError('Enter a title and a description.');
    if ((!id || solution) && !solution.trim())
      return setError('Enter a valid answer.');
    const hints = [],
      penalties = [];
    for (const i of [1, 2, 3]) {
      const hint = data.get('hint-' + i).trim();
      if (!hint) continue;
      hints.push(hint);
      penalties.push(Number(data.get('penalty-' + i)));
    }
    if (penalties.reduce((a, b) => a + b, 0) > 100)
      return setError('Hint penalties cannot add up to more than 100%.');
    const file = data.get('file');
    if (file?.name && (!file.size || file.size > MAX_FILE_BYTES))
      return setError('Choose a nonempty file up to 16 MiB.');
    const selected = data.get('category');
    const config = data.get('commands');
    const fields = {
      content,
      difficulty: data.get('difficulty'),
      hints,
      isRoot: data.has('isRoot'),
      commands:
        config === (challenge.commands || '')
          ? config
          : config.trim().replaceAll(/\r?\n/g, ' && '),
    };
    const payload = id
      ? {
          ...fields,
          title: name,
          category: selected === existingCategory ? category : [selected],
          penalties,
          ...(solution ? { keyword: solution } : {}),
        }
      : { ...fields, name, category: selected, penalty: penalties, solution };
    setReview({ payload, file: file?.name ? file : null, name });
  }
  async function submit() {
    if (saving) return;
    setSaving(true);
    try {
      const fileIds = await selectedAttachmentIds(files, review.file);
      const data = { ...review.payload, fileIds };
      const result = await studioApi(
        id ? '/challenges/' + encodeURIComponent(id) : '/challenges/create',
        {
          method: id ? 'PUT' : 'POST',
          data: id ? data : { challengeInfo: data },
        },
      );
      if (!result?.success) throw new Error('Could not save the challenge.');
      await router.push('/create?success=true');
    } catch (err) {
      setSaving(false);
      setReview(null);
      setError(err.message);
    }
  }
  return (
    <form onSubmit={prepare}>
      <section className={s.panel}>
        <div className={s.fields}>
          <label>
            Challenge title
            <input
              id="challengeName"
              name="name"
              defaultValue={challenge.title}
              required
              maxLength={50}
              placeholder="Give your challenge a name"
            />
          </label>
          <label>
            Category
            <select
              name="category"
              defaultValue={existingCategory}
              id="category"
            >
              {existingCategory &&
                !CHALLENGE_CATEGORIES.some(
                  (c) => c.value === existingCategory,
                ) && <option value={existingCategory}>{categoryName}</option>}
              {CHALLENGE_CATEGORIES.map((c) => (
                <option value={c.value} key={c.value}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Difficulty
            <select
              name="difficulty"
              defaultValue={challenge.difficulty}
              id="difficulty"
            >
              {difficulties.map((d) => (
                <option value={d.toUpperCase()} key={d}>
                  {d}
                </option>
              ))}
            </select>
          </label>
        </div>
        <MarkdownEditor
          label="Description"
          value={content}
          onChange={setContent}
          maxLength={3000}
          required
        />
        <label className={s.field}>
          {id ? 'Replace answer (optional)' : 'Accepted answer'}
          <input
            id="solution"
            name="solution"
            required={!id}
            autoComplete="off"
            maxLength={500}
            placeholder={
              id
                ? 'Leave blank to keep the current answer'
                : 'Enter the exact answer to accept'
            }
          />
        </label>
      </section>
      <section className={s.panel}>
        <h2>Hints</h2>
        <p className={s.sub}>
          Add up to three hints. Each penalty reduces the points earned when a
          player uses that hint.
        </p>
        {[1, 2, 3].map((i) => {
          const hint = Hints[i - 1];
          return (
            <div key={i} className={s.hint}>
              <label>
                Hint {i}
                <input
                  id={'hint-' + i}
                  name={'hint-' + i}
                  defaultValue={
                    hint?.message === 'No hints set' ? '' : hint?.message
                  }
                  placeholder="Optional"
                />
              </label>
              <label>
                Penalty %
                <input
                  id={'penalty-' + i}
                  name={'penalty-' + i}
                  aria-label={'Hint ' + i + ' penalty percentage'}
                  type="number"
                  min="0"
                  max="100"
                  step="1"
                  defaultValue={Math.abs(hint?.penalty ?? 0)}
                />
              </label>
            </div>
          );
        })}
      </section>
      <section className={s.panel}>
        <h2>Attachments</h2>
        {files.map((file) => (
          <div key={file.id} className={s.file}>
            <label className={s.check}>
              <input
                type="checkbox"
                checked={file.using}
                onChange={() =>
                  setFiles((all) =>
                    all.map((f) =>
                      f.id === file.id ? { ...f, using: !f.using } : f,
                    ),
                  )
                }
              />
              {file.name}
            </label>
            {file.error ? (
              <small>{file.error}</small>
            ) : (
              <button
                type="button"
                className={s.link}
                onClick={() => download(file)}
              >
                <Download size={16} aria-hidden />
                Download
              </button>
            )}
          </div>
        ))}
        {fileError && (
          <p role="alert" className={s.error}>
            {fileError}
          </p>
        )}
        <label className={s.field}>
          Add a file (optional)
          <input type="file" name="file" id="challenge-file" />
        </label>
        <p className={s.sub}>
          Up to 16 MiB per file and 24 MiB total.
          {files.length > 0 && ' Uncheck a file to remove it.'}
        </p>
      </section>
      <details className={s.panel}>
        <summary>Environment settings</summary>
        <label className={s.field}>
          Startup commands (optional)
          <textarea
            name="commands"
            rows={3}
            defaultValue={challenge.commands || ''}
          />
        </label>
        <label className={s.check}>
          <input
            type="checkbox"
            name="isRoot"
            defaultChecked={challenge.isRoot}
          />
          Allow root access
        </label>
      </details>
      {error && (
        <p className={s.error} role="alert">
          {error}
        </p>
      )}
      <div className={s.actions + ' ' + s.submit}>
        <Link className={s.button} href="/create">
          Cancel
        </Link>
        <button className={s.primary} disabled={saving}>
          Submit for review
        </button>
      </div>
      {review && (
        <StudioDialog
          title="Submit for review?"
          close={() => setReview(null)}
          busy={saving}
        >
          <p>
            Moderators will review “{review.name}” before it appears in
            Practice.
          </p>
          <div className={s.actions}>
            <button
              type="button"
              className={s.button}
              onClick={() => setReview(null)}
              disabled={saving}
            >
              Keep editing
            </button>
            <button
              type="button"
              className={s.primary}
              onClick={submit}
              disabled={saving}
            >
              {saving ? 'Submitting…' : 'Submit challenge'}
            </button>
          </div>
        </StudioDialog>
      )}
    </form>
  );
}

export default function ChallengeEditor({ id }) {
  const [challenge, setChallenge] = useState(id ? null : blank);
  const [error, setError] = useState('');
  const [attempt, retry] = useState(0);
  useEffect(() => {
    if (!id) return;
    const controller = new AbortController();
    const { signal } = controller;
    setError('');
    async function load() {
      const result = await studioApi(
        '/challenges/' + encodeURIComponent(id) + '/editor',
        { signal },
      );
      const body = result?.body;
      if (
        body?.id !== id ||
        !Array.isArray(body.Hints) ||
        !Array.isArray(body.category)
      )
        throw new Error('Could not load this challenge.');
      const attachments = await getAttachments(body, signal);
      if (!signal.aborted) setChallenge({ ...body, attachments });
    }
    load().catch((err) => {
      if (!signal.aborted) setError(err.message);
    });
    return () => controller.abort();
  }, [id, attempt]);
  const title = id ? 'Edit challenge' : 'New challenge';
  return (
    <StudioLayout title={title} back="/create">
      <div className={s.heading}>
        <div>
          <h1>{title}</h1>
          <p className={s.sub}>
            Players see the description and any files you attach. Your answer
            stays private.
          </p>
        </div>
      </div>
      {error ? (
        <Notice retry={() => retry((n) => n + 1)}>{error}</Notice>
      ) : challenge ? (
        <ChallengeForm challenge={challenge} />
      ) : (
        <Notice>Loading challenge…</Notice>
      )}
    </StudioLayout>
  );
}
