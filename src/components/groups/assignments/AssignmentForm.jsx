import Link from 'next/link';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { MarkdownViewer } from '@/components/MarkdownViewer';
import { CHALLENGE_CATEGORIES } from '@/components/extracted/shard-12/challengeEditorUtils';
import { ChallengeFiles } from '@/components/shared/ChallengeFiles';
import { getAttachments, selectedAttachmentIds } from '@/utils/file-api';
import { api, failure, Modal, Notice } from '../ClassroomLayout';
import s from '../Classroom.module.css';

function localTime(value) {
  if (!value) return '';
  const date = new Date(value);
  return new Date(
    date.getTime() - date.getTimezoneOffset() * 60000,
  ).toISOString();
}

function Details({ assignment }) {
  const date = localTime(assignment?.dueDate);
  return (
    <>
      <h2>Details</h2>
      <label>
        Assignment title
        <input
          id="assignment-title"
          name="title"
          required
          defaultValue={assignment?.name}
        />
      </label>
      <label>
        Description
        <textarea
          id="assignment-description"
          name="description"
          rows={3}
          defaultValue={assignment?.description}
          placeholder="What should students learn?"
        />
      </label>
      <div className={s.pair}>
        <label>
          Category
          <select
            id="assignment-category"
            name="category"
            defaultValue={assignment?.category || 'homework'}
          >
            <option value="homework">Homework</option>
            <option value="test">Test</option>
            <option value="quiz">Quiz</option>
            <option value="assessment">Assessment</option>
          </select>
        </label>
        <label>
          Points
          <input
            id="assignment-points"
            name="points"
            type="number"
            min="0.01"
            step="0.01"
            required
            defaultValue={assignment?.totalPoints ?? 100}
          />
        </label>
        <label>
          Due date
          <input
            id="assignment-due-date"
            name="dueDate"
            type="date"
            required
            defaultValue={date.slice(0, 10)}
          />
        </label>
        <label>
          Due time
          <input
            id="assignment-due-time"
            name="time"
            type="time"
            required
            defaultValue={date.slice(11, 16) || '23:59'}
          />
        </label>
      </div>
      <p className={s.muted}>
        Times are in {Intl.DateTimeFormat().resolvedOptions().timeZone}.
      </p>
      <label>
        Late penalty (%)
        <input
          name="latePenalty"
          id="assignment-late-penalty"
          type="number"
          min={0}
          max={100}
          step={1}
          required
          defaultValue={assignment?.latePenalty ?? 0}
        />
      </label>
      {assignment && (
        <>
          <label>
            Grading objectives
            <textarea
              name="objectives"
              defaultValue={assignment.aiObjectives?.join('\n') || ''}
              rows={3}
            />
            <small>One objective per line.</small>
          </label>
          <label className={s.check}>
            <input
              type="checkbox"
              name="open"
              defaultChecked={assignment.isOpen}
            />
            Accept submissions
          </label>
        </>
      )}
    </>
  );
}

function Lab({ challenge, files, answer }) {
  const [content, setContent] = useState(challenge?.content || '');
  const [preview, setPreview] = useState(false);
  const [dynamic, setDynamic] = useState(Boolean(challenge && !answer));
  const hints = [...(challenge?.hints || [])].sort((a, b) => a.order - b.order);
  return (
    <>
      <h2>Lab</h2>
      {!challenge && (
        <label>
          Assignment type
          <select
            value={dynamic ? 'dynamicLab' : 'customChallenge'}
            name="type"
            onChange={(e) => setDynamic(e.target.value === 'dynamicLab')}
          >
            <option value="customChallenge">Challenge with a flag</option>
            <option value="dynamicLab">Dynamic lab without a flag</option>
          </select>
        </label>
      )}
      <label>
        Challenge name
        <input
          id="challengeName"
          name="challengeName"
          defaultValue={challenge?.title}
          required
        />
      </label>
      {!challenge && (
        <div className={s.pair}>
          <label>
            Difficulty
            <select name="difficulty" id="difficulty" defaultValue="easy">
              {[
                'beginner',
                'easy',
                'medium',
                'hard',
                'insane',
                'impossible',
              ].map((d) => (
                <option key={d} value={d}>
                  {d[0].toUpperCase() + d.slice(1)}
                </option>
              ))}
            </select>
          </label>
          <label>
            Topic
            <select name="topic" id="category">
              {CHALLENGE_CATEGORIES.map(({ name, value }) => (
                <option key={value} value={value}>
                  {name}
                </option>
              ))}
            </select>
          </label>
        </div>
      )}
      <label>
        Challenge instructions
        <textarea
          name="content"
          id="content"
          required
          rows={6}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Describe the lab. Markdown is supported."
        />
      </label>
      <button
        type="button"
        className={s.link}
        onClick={() => setPreview((value) => !value)}
        aria-expanded={preview}
      >
        {preview ? 'Hide preview' : 'Preview instructions'}
      </button>
      {preview && (
        <div className={s.notice}>
          <MarkdownViewer
            content={content || 'Write your instructions above.'}
          />
        </div>
      )}
      {dynamic ? (
        <p className={s.muted}>
          This lab has no flag. Review submitted work in the gradebook.
        </p>
      ) : (
        <label>
          Correct flag
          <input
            id="solution"
            name="solution"
            defaultValue={answer || ''}
            autoComplete="off"
            required
          />
        </label>
      )}
      <details>
        <summary className="cursor-pointer">Hints and deductions</summary>
        <div className={`${s.form} mt-4`}>
          {[0, 1, 2].map((i) => (
            <div key={i} className={s.pair}>
              <label>
                Hint {i + 1}
                <input
                  name={'hint' + i}
                  defaultValue={hints[i]?.message || ''}
                />
              </label>
              <label>
                Points deducted
                <input
                  type="number"
                  name={'penalty' + i}
                  min={0}
                  step={1}
                  defaultValue={Math.abs(hints[i]?.penalty || 0)}
                />
              </label>
            </div>
          ))}
        </div>
      </details>
      <label>
        Lab setup (optional)
        <textarea
          id="container-config"
          name="commands"
          rows={3}
          defaultValue={challenge?.commands || ''}
        />
      </label>
      {challenge && <ChallengeFiles challenge={challenge} />}
      {files.map((file) => (
        <label key={file.id} className={s.check}>
          <input type="checkbox" name="keep" value={file.id} defaultChecked />
          Keep {file.name}
        </label>
      ))}
      <label>
        Attach a file (optional)
        <input
          id="assignment-challenge-file-upload"
          type="file"
          name="attachment"
        />
        <small>Up to 16 MiB per file.</small>
      </label>
    </>
  );
}

async function labPayload(data, challenge, files) {
  const name = data.get('challengeName').trim();
  const content = data.get('content').trim();
  const solution = data.get('solution') || '';
  if (!name || !content || (data.has('solution') && !solution.trim()))
    throw Error(
      'Enter a challenge name, instructions, and a valid flag if required.',
    );
  const hints = [0, 1, 2].map((i) => data.get('hint' + i).trim());
  const penalty = hints.map((hint, i) =>
    hint ? -Number(data.get('penalty' + i)) : 0,
  );
  const file = data.get('attachment');
  const kept = data.getAll('keep');
  const fileIds = await selectedAttachmentIds(
    files.map((f) => ({ ...f, using: kept.includes(String(f.id)) })),
    file?.name ? file : null,
  );
  return {
    name,
    content,
    solution,
    hints,
    penalty,
    fileIds,
    commands:
      data.get('commands') === challenge?.commands
        ? challenge.commands
        : data.get('commands').trim().replaceAll(/\r?\n/g, ' && '),
    ...(challenge
      ? { id: challenge.id }
      : { category: [data.get('topic')], difficulty: data.get('difficulty') }),
  };
}

export function AssignmentForm({ classCode, assignment }) {
  const router = useRouter();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [editLab, setEditLab] = useState(false);
  const [lab, setLab] = useState(null);
  const back = assignment
    ? `/assignments/teacher/${assignment.id}`
    : `/groups/${classCode}/view-all-assignments`;
  const challenge = assignment?.challenge;
  useEffect(() => {
    if (!challenge || !editLab) return;
    const controller = new AbortController();
    const { signal } = controller;
    Promise.all([
      api(
        `/challenges/solution/${challenge.id}/${classCode}`,
        'GET',
        null,
        signal,
      ),
      getAttachments(challenge, signal),
    ])
      .then(([result, files]) => {
        if (!signal.aborted)
          setLab(
            result?.success ? { answer: result.body.keyword, files } : false,
          );
      })
      .catch(() => {
        if (!signal.aborted) setLab(false);
      });
    return () => controller.abort();
  }, [challenge, classCode, editLab]);
  async function remove() {
    setBusy(true);
    const deleted = await api(
      `/classroom-assignments/delete-assignment/${assignment.id}/${classCode}`,
      'DELETE',
    );
    if (deleted?.success)
      await router.replace(`/groups/${classCode}/view-all-assignments`);
    else setError(failure(deleted, 'We couldn’t delete the assignment.'));
    setBusy(false);
  }
  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    const data = new FormData(event.currentTarget);
    setBusy(true);
    setError('');
    try {
      let result;
      if (editLab) {
        const payload = await labPayload(data, challenge, lab.files);
        result = await api(
          '/challenges/update-assignment-challenge',
          'POST',
          payload,
        );
      } else {
        const name = data.get('title').trim();
        const date = new Date(data.get('dueDate') + 'T' + data.get('time'));
        if (!name) throw Error('Enter an assignment title.');
        if (!assignment && date.getTime() <= Date.now())
          throw Error('Choose a due date and time in the future.');
        const dueDate = date.toISOString();
        const description = data.get('description').trim();
        const totalPoints = Number(data.get('points'));
        const category = data.get('category');
        const latePenalty = Number(data.get('latePenalty'));
        if (assignment) {
          result = await api(
            `/classroom-assignments/update-assignment/${assignment.id}/${classCode}`,
            'PUT',
            {
              name,
              description,
              dueDate,
              totalPoints,
              category,
              latePenalty,
              isOpen: data.has('open'),
              aiObjectives: data
                .get('objectives')
                .split('\n')
                .map((v) => v.trim())
                .filter(Boolean),
            },
          );
        } else {
          const challengeInfo = await labPayload(data, null, []);
          const assignmentInfo = {
            classCode,
            title: name,
            description,
            dueDate,
            assignmentPoints: totalPoints,
            selectedCategory: category,
            latePenalty,
            option: data.get('type'),
          };
          result = await api(
            '/classroom-assignments/create-new-assignment/' +
              encodeURIComponent(classCode),
            'POST',
            { challengeInfo, assignmentInfo },
          );
        }
      }
      if (!result?.success)
        throw Error(failure(result, 'We couldn’t save the assignment.'));
      await router.push(
        !assignment && result.body?.id
          ? `/assignments/teacher/${result.body.id}`
          : back,
      );
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  const action = editLab
    ? 'Save challenge'
    : assignment
      ? 'Save assignment'
      : 'Create assignment';
  return (
    <div className={s.narrow}>
      <div className={s.title}>
        <h1>
          {editLab
            ? 'Edit challenge'
            : assignment
              ? 'Edit assignment'
              : 'New assignment'}
        </h1>
        {assignment && (
          <button
            type="button"
            className={s.action}
            disabled={busy}
            onClick={() => {
              setError('');
              setEditLab((v) => !v);
            }}
          >
            {editLab ? 'Assignment details' : 'Edit challenge'}
          </button>
        )}
      </div>
      <form onSubmit={submit} className={`${s.panel} ${s.body} ${s.form}`}>
        <fieldset hidden={editLab} disabled={editLab} className="min-w-0">
          <div className={s.form}>
            <Details assignment={assignment} />
          </div>
        </fieldset>
        {(!assignment || editLab) &&
          (assignment && !lab ? (
            <Notice>
              {lab === null
                ? 'Loading challenge…'
                : 'Challenge details unavailable. Refresh to try again.'}
            </Notice>
          ) : (
            <Lab
              challenge={challenge}
              files={lab?.files || []}
              answer={lab?.answer}
            />
          ))}
        {error && !confirm && (
          <p role="alert" className={s.error}>
            {error}
          </p>
        )}
        <div className={s.actionBar}>
          <Link href={back} className={s.action}>
            Cancel
          </Link>
          <button className={s.primary} disabled={busy || (editLab && !lab)}>
            {busy ? 'Saving…' : action}
          </button>
        </div>
      </form>
      {assignment && !editLab && (
        <button
          className={`${s.danger} mt-6`}
          type="button"
          onClick={() => {
            setError('');
            setConfirm(true);
          }}
          disabled={busy}
        >
          Delete assignment
        </button>
      )}
      {confirm && (
        <Modal
          title="Delete assignment?"
          onClose={() => setConfirm(false)}
          busy={busy}
        >
          <div className={s.form}>
            <p>
              This will permanently remove {assignment.name} and its
              submissions.
            </p>
            {error && (
              <p role="alert" className={s.error}>
                {error}
              </p>
            )}
            <div className={s.actionBar}>
              <button
                onClick={() => setConfirm(false)}
                disabled={busy}
                className={s.action}
              >
                Cancel
              </button>
              <button className={s.danger} disabled={busy} onClick={remove}>
                Delete assignment
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
