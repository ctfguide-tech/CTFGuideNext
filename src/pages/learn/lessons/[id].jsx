import { useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import {
  ArrowRight,
  ArrowLeft,
  ChevronRight,
  Circle,
  CircleCheck,
  Clock3,
  Monitor,
  SquareTerminal,
  LockKeyhole,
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
import CopyButton from '@/components/learn/academy/CopyButton';
import { LessonCertificate } from '@/components/learn/academy/EarnedCertificates';
import TerminalLab, {
  desktopTool,
} from '@/components/learn/academy/TerminalLab';
import s from '@/components/learn/academy/Learn.module.css';

function KnowledgeCheck({ lesson, finding, onPass }) {
  const [answer, setAnswer] = useState(null);
  const [result, setResult] = useState(null);
  const [pending, setPending] = useState(false);
  async function check(event) {
    event.preventDefault();
    if (pending || answer == null || result?.correct) return;
    setPending(true);
    const { ok, data } = await submit(lesson.id, 'check', {
      answer,
      ...(finding && { finding }),
    });
    if (ok && data?.correct) onPass(data.certificate);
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
      <h2 id="knowledge-check" tabIndex={-1}>
        Knowledge check
      </h2>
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
  const [labOpen, setLabOpen] = useState(false);
  const [finding, setFinding] = useState('');
  const tool = desktopTool(lesson);
  const desktopOnly = lesson?.desktopOnly || Boolean(tool?.guide);
  const labFirst = desktopOnly || lesson?.terminal?.investigation;
  const [passed, setPassed] = useState(false);
  const [earned, setEarned] = useState(null);
  const existing = catalog.certificates?.find((cert) => cert.lessonId === id);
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
  const lab = lesson?.terminal && (
    <TerminalLab
      lesson={lesson}
      isPremium={catalog.isPremium}
      initialUsage={catalog.usage}
      open={labOpen}
      setOpen={setLabOpen}
      onFinding={setFinding}
      continueToQuiz={() => {
        window.requestAnimationFrame(() => {
          const heading = document.getElementById('knowledge-check');
          heading?.focus({ preventScroll: true });
          heading?.scrollIntoView({ block: 'center' });
        });
      }}
    />
  );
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
            {lesson?.terminal && (
              <button
                type="button"
                className={s.textLink}
                aria-haspopup="dialog"
                onClick={() => setLabOpen(desktopOnly ? 'desktop' : true)}
              >
                {desktopOnly ? <Monitor /> : <SquareTerminal />}{' '}
                {desktopOnly
                  ? 'Desktop lab'
                  : lesson.terminal.investigation
                    ? 'AI investigation'
                    : 'Terminal lab'}
              </button>
            )}
            {completed.has(id) && (
              <span className={s.green}>
                <CircleCheck />
                Completed
              </span>
            )}
          </div>
          <h1>{item.title}</h1>
          {existing && <LessonCertificate certificate={existing} />}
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
                  {labFirst && lab}
                  <figure className={s.example}>
                    <figcaption>
                      <span>
                        <BookOpen size={16} />
                        {tool?.guide
                          ? tool.guide.example
                          : lesson.terminal?.investigation
                            ? 'Knowledge check example'
                            : 'Example'}
                      </span>
                      <CopyButton text={lesson.example} label="Copy" />
                    </figcaption>
                    <pre tabIndex={0}>{lesson.example}</pre>
                  </figure>
                  <h2>
                    {tool?.guide
                      ? tool.guide.exercise
                      : lesson.terminal?.investigation
                        ? 'Review the example'
                        : 'Try it yourself'}
                  </h2>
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
                  {!labFirst && lab}
                  {desktopOnly && !finding ? (
                    <div className={s.quiz}>
                      <h2>
                        <LockKeyhole size={17} className="inline" /> Knowledge
                        check
                      </h2>
                      <p>
                        Verify your finding in the {tool?.name || 'desktop'} lab
                        first.
                      </p>
                      <button
                        className={s.textLink}
                        type="button"
                        onClick={() => setLabOpen('desktop')}
                      >
                        Go to the lab <ArrowRight size={15} />
                      </button>
                    </div>
                  ) : (
                    <KnowledgeCheck
                      lesson={lesson}
                      finding={finding}
                      onPass={(certificate) => {
                        setPassed(true);
                        if (!existing && certificate) setEarned(certificate);
                      }}
                    />
                  )}
                  {earned && <LessonCertificate certificate={earned} earned />}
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
