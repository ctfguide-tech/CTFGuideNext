import { useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import {
  ArrowRight,
  ArrowLeft,
  Check,
  ChevronRight,
  Circle,
  CircleCheck,
  Clock3,
  Copy,
  LockKeyhole,
  Sparkles,
  BookOpen,
  List,
} from 'lucide-react';
import {
  Access,
  AccountPrompt,
  Breadcrumb,
  Progress,
  Shell,
  Status,
} from '@/components/learn/academy/Shared';
import {
  allLessons,
  lessonUrl,
  pathUrl,
  submit,
  useCatalog,
  useResource,
} from '@/components/learn/academy/learning';
import s from '@/components/learn/academy/Learn.module.css';

function CopyButton({ text, label }) {
  const [status, setStatus] = useState('');
  return (
    <button
      type="button"
      className={s.copy}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setStatus('Copied');
        } catch {
          setStatus('Select the text to copy');
        }
        setTimeout(() => setStatus(''), 2500);
      }}
    >
      {status === 'Copied' ? <Check size={14} /> : <Copy size={14} />}{' '}
      <span aria-live="polite">{status || label}</span>
    </button>
  );
}

function AiExercise({ lesson, initialUsage }) {
  const [focus, setFocus] = useState('standard');
  const [usage, setUsage] = useState(initialUsage);
  const [running, setRunning] = useState(false);
  const [answer, setAnswer] = useState(null);
  const [failure, setFailure] = useState(null);
  const styles = {
    standard: 'Original prompt',
    evidence: 'Cite the evidence',
    uncertainty: 'Identify assumptions',
  };
  async function run() {
    if (running) return;
    setRunning(true);
    setFailure(null);
    const result = await submit(lesson.id, 'ai', { focus });
    if (result.ok && result.data?.response) {
      setAnswer({ text: result.data.response, focus });
      setUsage(result.data.usage);
    } else
      setFailure(
        result.data?.error || 'Unable to run this exercise. Please try again.',
      );
    setRunning(false);
  }
  return (
    <section className={s.lab}>
      <h2>
        <Sparkles size={19} />
        AI lab
      </h2>
      <p>{lesson.ai.prompt}</p>
      <div className={s.labSettings}>
        <label>
          Focus
          <select
            value={focus}
            disabled={running}
            onChange={(e) => setFocus(e.target.value)}
          >
            {Object.entries(styles).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          className={s.primary}
          onClick={run}
          disabled={running || usage?.tokensRemaining === 0}
        >
          {running ? 'Running…' : 'Run with AI'} <ArrowRight size={15} />
        </button>
        <CopyButton
          label="Copy prompt + example"
          text={lesson.ai.prompt + '\n\n' + lesson.example}
        />
      </div>
      <div className={s.fine}>
        Only this prompt, focus and example go to the AI provider.{' '}
        {usage?.unlimited ? (
          'Unlimited with Premium.'
        ) : (
          <>
            {usage?.tokensRemaining?.toLocaleString('en-US')} free AI tokens
            left, shared with challenge hints.{' '}
            <Link href={'/settings/billing?lesson=' + lesson.id}>
              View Premium
            </Link>
          </>
        )}
      </div>
      <div aria-live="polite">
        {failure && <p className={s.failure}>{failure}</p>}
        {answer && (
          <div className={s.reply}>
            <b>CTFGuide AI · {styles[answer.focus]}</b>
            <p>{answer.text}</p>
          </div>
        )}
      </div>
      <div className={s.review}>
        <b>Check the response</b>
        <p>{lesson.ai.review}</p>
      </div>
    </section>
  );
}

function KnowledgeCheck({ lesson, onPass }) {
  const [answer, setAnswer] = useState(null);
  const [result, setResult] = useState(null);
  const [pending, setPending] = useState(false);
  async function check(event) {
    event.preventDefault();
    if (pending || answer == null || result?.correct) return;
    setPending(true);
    const { ok, data } = await submit(lesson.id, 'check', { answer });
    if (ok && data?.correct) onPass();
    setResult(
      ok && data
        ? data
        : {
            error:
              data?.error || 'Couldn’t save your answer. Please try again.',
          },
    );
    setPending(false);
  }
  return (
    <form className={s.quiz} onSubmit={check}>
      <h2>Knowledge check</h2>
      <fieldset disabled={pending || result?.correct}>
        <legend>{lesson.check.question}</legend>
        {lesson.check.options.map((option, i) => (
          <label key={option}>
            <input
              type="radio"
              name="answer"
              checked={answer === i}
              onChange={() => {
                setAnswer(i);
                setResult(null);
              }}
            />
            <span>{option}</span>
          </label>
        ))}
      </fieldset>
      <div aria-live="polite">
        {result?.correct ? (
          <div className={s.feedback}>
            <b>
              <CircleCheck size={18} />
              Correct · progress saved
            </b>
            <p>{result.explanation}</p>
            <p>{lesson.takeaway}</p>
          </div>
        ) : (
          result && (
            <p className={s.failure}>
              {result.error || 'Not quite. ' + result.explanation}
            </p>
          )
        )}
      </div>
      {!result?.correct && (
        <button
          type="submit"
          className={s.primary}
          disabled={pending || answer == null}
        >
          {pending ? 'Checking…' : 'Check answer'}
        </button>
      )}
    </form>
  );
}

function Rail({ path, unit, catalog, id, completed }) {
  const router = useRouter();
  return (
    <aside className={s.rail}>
      <Link href={pathUrl(path)} className={s.textLink}>
        <List size={16} /> Path outline
      </Link>
      <h2>{unit.title}</h2>
      <Progress
        done={unit.lessons.filter((item) => completed.has(item.id)).length}
        total={unit.lessons.length}
      />
      <nav aria-label="In this module">
        {unit.lessons.map((item, i) => {
          const Icon = completed.has(item.id) ? CircleCheck : Circle;
          return (
            <Link
              key={item.id}
              aria-current={id === item.id ? 'page' : undefined}
              href={lessonUrl(item)}
            >
              <Icon
                size={16}
                className={completed.has(item.id) ? s.green : ''}
                aria-hidden
              />
              <span>
                {i + 1}. {item.title}
              </span>
            </Link>
          );
        })}
      </nav>
      <label className={s.mobileSelect}>
        Jump to lesson
        <select
          value={id}
          onChange={(event) =>
            router.push(lessonUrl({ id: event.target.value }))
          }
        >
          {path.modules.map((m) => (
            <optgroup key={m.id} label={m.title}>
              {m.lessons.map((l) => (
                <option key={l.id} value={l.id}>
                  {completed.has(l.id) ? '✓ ' : ''}
                  {l.title}
                  {m.premium && !catalog.isPremium ? ' · Premium' : ''}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
      </label>
    </aside>
  );
}

function Lesson({ catalog, guest, path, unit, item }) {
  const id = item.id;
  const locked = unit.premium && !catalog.isPremium;
  const state = useResource(
    !guest && !locked ? '/learning/lessons/' + id : null,
  );
  const lesson = state.data?.lesson;
  const [passed, setPassed] = useState(false);
  const completed = new Set(catalog.completed);
  if (passed) completed.add(id);
  const sequence = allLessons(path);
  const index = sequence.findIndex((l) => l.id === id);
  const previous = sequence[index - 1];
  const finished = sequence.every((l) => completed.has(l.id));
  const next =
    sequence.slice(index + 1).find((l) => !completed.has(l.id)) ||
    sequence.find((l) => !completed.has(l.id));
  const nextLocked =
    !catalog.isPremium &&
    path.modules.some((m) => m.premium && m.lessons.includes(next));
  return (
    <>
      <Breadcrumb path={path} current={unit.title} />
      <div className={s.reader}>
        <Rail {...{ id, catalog, path, unit, completed }} />
        <article className={s.article}>
          <div className={s.meta}>
            <span>
              Lesson {index + 1} of {sequence.length}
            </span>
            <span>
              <Clock3 /> {item.minutes} min
            </span>
            <Access premium={unit.premium} locked={locked} />
            {completed.has(id) && (
              <span className={s.green}>
                <CircleCheck />
                Completed
              </span>
            )}
          </div>
          <h1>{item.title}</h1>
          {guest || locked || state.error === 403 ? (
            <>
              <p className={s.intro}>{unit.description}</p>
              <AccountPrompt
                id={id}
                guest={guest}
                premium={locked || state.error === 403}
              />
              <Link className={s.textLink} href={pathUrl(path)}>
                <ArrowLeft size={16} />
                Back to {path.title}
              </Link>
            </>
          ) : (
            <Status state={state}>
              {lesson && (
                <>
                  <p className={s.intro}>{lesson.intro}</p>
                  <p>{lesson.concept}</p>
                  <figure className={s.example}>
                    <figcaption>
                      <span>
                        <BookOpen size={16} />
                        Example
                      </span>
                      <CopyButton text={lesson.example} label="Copy" />
                    </figcaption>
                    <pre tabIndex={0}>{lesson.example}</pre>
                  </figure>
                  <h2>Try it yourself</h2>
                  <p>{lesson.exercise}</p>
                  <details className={s.notes}>
                    <summary>Scratchpad</summary>
                    <textarea
                      aria-label="Scratchpad"
                      rows={5}
                      placeholder="Write your reasoning here…"
                    />
                    <div className={s.fine}>
                      Your notes stay on this page and clear when you leave.
                      They are never sent to AI.
                    </div>
                  </details>
                  {lesson.ai && (
                    <AiExercise lesson={lesson} initialUsage={catalog.usage} />
                  )}
                  <KnowledgeCheck
                    lesson={lesson}
                    onPass={() => setPassed(true)}
                  />
                  {finished && (
                    <div className={s.feedback}>
                      <b>
                        <CircleCheck size={18} />
                        Path complete
                      </b>
                      <p>
                        You finished all {sequence.length} lessons in{' '}
                        {path.title}.
                      </p>
                    </div>
                  )}
                  <div className={s.lessonNav}>
                    <Link
                      className={s.quiet}
                      href={previous ? lessonUrl(previous) : pathUrl(path)}
                    >
                      <ArrowLeft size={15} />
                      {previous ? 'Previous lesson' : 'Path outline'}
                    </Link>
                    {completed.has(id) &&
                      (finished ? (
                        <Link className={s.primary} href="/learn/modules">
                          Explore paths <ArrowRight size={16} />
                        </Link>
                      ) : (
                        <Link className={s.primary} href={lessonUrl(next)}>
                          {nextLocked ? <LockKeyhole size={15} /> : null}
                          {nextLocked
                            ? 'Next Premium lesson'
                            : 'Next lesson'}{' '}
                          <ArrowRight size={16} />
                        </Link>
                      ))}
                  </div>
                  {completed.has(id) && !finished && (
                    <p className={s.next}>
                      Up next <ChevronRight size={14} /> {next.title}
                    </p>
                  )}
                </>
              )}
            </Status>
          )}
        </article>
      </div>
    </>
  );
}

function LessonRoute({ id }) {
  const state = useCatalog();
  const path = state.data?.paths.find((p) =>
    allLessons(p).some((l) => l.id === id),
  );
  const unit = path?.modules.find((m) => m.lessons.some((l) => l.id === id));
  const item = unit?.lessons.find((l) => l.id === id);
  return (
    <Shell title={item?.title}>
      <Status state={state}>
        {item ? (
          <Lesson
            key={item.id}
            catalog={state.data}
            guest={state.guest}
            {...{ path, unit, item }}
          />
        ) : (
          <div className={s.notice}>
            <h1>Lesson not found</h1>
            <Link className={s.button} href="/learn/modules">
              Explore learning paths
            </Link>
          </div>
        )}
      </Status>
    </Shell>
  );
}

// Reload progress and allowance when Next reuses this page for the next lesson.
export default function LessonPage() {
  const { query, isReady } = useRouter();
  return isReady ? <LessonRoute key={query.id} id={query.id} /> : <Shell />;
}
