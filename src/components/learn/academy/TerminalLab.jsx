import { useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { Dialog } from '@headlessui/react';
import {
  ArrowLeft,
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  ClipboardPaste,
  FileText,
  Maximize2,
  Minimize2,
  SquareTerminal,
} from 'lucide-react';
import CopyButton from './CopyButton';
import {
  useInvestigation,
  Claim,
  Finding,
  Reviewer,
  CheckBreakdown,
  NextSection,
} from './Investigation';
import { submit } from './learning';
import s from './TerminalLab.module.css';

const TerminalWorkspace = dynamic(
  () => import('@/components/terminal/TerminalWorkspace'),
  {
    ssr: false,
    loading: () => (
      <p className={s.loading} role="status">
        Opening terminal…
      </p>
    ),
  },
);

function Files({ files }) {
  return (
    <ul className={s.files} aria-label="Lab files">
      {files.map((name) => (
        <li key={name}>
          <FileText size={14} aria-hidden />
          <code>{name}</code>
        </li>
      ))}
    </ul>
  );
}

function Steps({ steps, target, reveal }) {
  return (
    <ol className={s.steps}>
      {steps.map(({ command, note }, index) => (
        <li key={command}>
          <p>
            <span>{index + 1}</span>
            {note}
          </p>
          <div className={s.snippet}>
            <code>{command}</code>
            <div>
              <CopyButton text={command} label="Copy" />
              {target && (
                <button
                  type="button"
                  aria-label={'Paste command ' + (index + 1)}
                  onClick={() => {
                    reveal();
                    window.requestAnimationFrame(() => target.paste(command));
                  }}
                >
                  <ClipboardPaste size={14} /> Paste
                </button>
              )}
            </div>
          </div>
        </li>
      ))}
    </ol>
  );
}

function LabWindow({ lesson, close, review, children }) {
  const { terminal } = lesson;
  const { investigation } = terminal;
  const [finding, setFinding] = useState(false);
  const back = useRef(null);
  const [target, setTarget] = useState(null);
  const [collapsed, setCollapsed] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const SizeIcon = expanded ? Minimize2 : Maximize2;
  return (
    <Dialog open onClose={close} initialFocus={back} className={s.dialog}>
      <div className={s.backdrop}>
        <Dialog.Panel className={s.panel}>
          <header className={s.bar}>
            <Dialog.Title as="h2">
              <SquareTerminal size={19} />
              {investigation ? 'AI investigation' : 'Terminal lab'}
              <span>{terminal.workspaceTitle}</span>
            </Dialog.Title>
            <button
              type="button"
              ref={back}
              onClick={close}
              aria-label="Back to lesson"
            >
              <ArrowLeft size={16} /> Back to lesson
            </button>
          </header>
          <div className={s.split} data-expanded={expanded}>
            <div className={s.instructions} data-collapsed={collapsed}>
              <div className={s.mobileTools}>
                <button
                  type="button"
                  className={s.toggle}
                  aria-expanded={!collapsed}
                  aria-controls="lab-guide"
                  onClick={() => {
                    setExpanded(false);
                    setCollapsed(!collapsed);
                  }}
                >
                  {collapsed ? 'Show instructions' : 'Hide instructions'}{' '}
                  <ChevronDown size={16} />
                </button>
                {!collapsed && (
                  <button
                    type="button"
                    className={s.sizeButton}
                    aria-label={
                      expanded ? 'Show terminal' : 'Expand instructions'
                    }
                    onClick={() => setExpanded(!expanded)}
                  >
                    <SizeIcon size={15} aria-hidden />
                    {expanded ? 'Show terminal' : 'Expand'}
                  </button>
                )}
              </div>
              {investigation && (
                <div
                  className={s.sections}
                  role="group"
                  aria-label="Investigation"
                >
                  <button
                    type="button"
                    aria-pressed={!finding}
                    onClick={() => setFinding(false)}
                  >
                    1. Investigate
                  </button>
                  <button
                    type="button"
                    aria-pressed={finding}
                    onClick={() => setFinding(true)}
                  >
                    2. Your finding
                  </button>
                </div>
              )}
              <div
                className={s.guide}
                id="lab-guide"
                tabIndex={0}
                key={finding ? 'report' : 'work'}
              >
                {!finding ? (
                  <>
                    <h3>{lesson.title}</h3>
                    <p>{investigation?.brief || terminal.goal}</p>
                    {investigation && <Claim investigation={investigation} />}
                    <Files files={terminal.files} />
                    <p className={s.hint}>
                      Files are in your home directory (<code>cd ~</code>).
                      Paste one command at a time, then press <kbd>Enter</kbd>.
                    </p>
                    {investigation ? (
                      <>
                        <p className={s.objective}>{terminal.goal}</p>
                        <p className={s.question}>{terminal.verify}</p>
                        <details className={s.walkthrough}>
                          <summary>
                            Hint and commands <ChevronDown size={15} />
                          </summary>
                          <p className={s.hint}>{investigation.hint}</p>
                          <Steps
                            steps={terminal.steps}
                            target={target}
                            reveal={() => setExpanded(false)}
                          />
                        </details>
                        <Reviewer review={review} focus="plan" />
                        <NextSection onClick={() => setFinding(true)} />
                      </>
                    ) : (
                      <>
                        <Steps
                          steps={terminal.steps}
                          target={target}
                          reveal={() => setExpanded(false)}
                        />
                        {children}
                      </>
                    )}
                  </>
                ) : (
                  <>
                    <Claim investigation={investigation} />
                    {children}
                  </>
                )}
                <p className={s.hint}>
                  Lessons in this module share a terminal. Returning to the
                  lesson leaves it running until you stop it or it expires.
                </p>
              </div>
            </div>
            <div className={s.workspace}>
              <TerminalWorkspace
                autoLaunch
                challengeId={terminal.workspaceId}
                challengeTitle={terminal.workspaceTitle}
                onPasteReady={setTarget}
              />
            </div>
          </div>
        </Dialog.Panel>
      </div>
    </Dialog>
  );
}

export default function TerminalLab({ lesson, open, setOpen, initialUsage }) {
  const { terminal } = lesson;
  const { investigation } = terminal;
  const review = useInvestigation(lesson, initialUsage);
  const [answer, setAnswer] = useState('');
  const [result, setResult] = useState(null);
  const [pending, setPending] = useState(false);
  const report =
    investigation &&
    result?.correct &&
    [
      lesson.title,
      'Claim: ' + investigation.claim,
      'Verdict: ' + review.selected.verdict,
      terminal.verify + ' ' + answer.trim(),
      ...investigation.evidence
        .filter((item) => review.selected.evidence.includes(item.id))
        .map((item) => '• ' + item.label),
      result.explanation,
      review.responses.debrief?.message,
    ]
      .filter(Boolean)
      .join('\n');
  const canCheck =
    answer.trim() &&
    !pending &&
    !result?.correct &&
    !review.running &&
    (!investigation || review.ready);
  async function check(event) {
    event.preventDefault();
    if (!canCheck) return;
    setPending(true);
    const { ok, data } = await submit(lesson.id, 'terminal-check', {
      answer: answer.trim(),
      ...(investigation && review.selected),
    });
    setResult(
      ok && data
        ? data
        : { error: data?.error || 'Couldn’t check your answer. Try again.' },
    );
    setPending(false);
  }
  return (
    <section className={s.preview}>
      <div className={s.heading}>
        <h2>
          <SquareTerminal size={21} />{' '}
          {investigation ? 'AI investigation' : 'Terminal lab'}
        </h2>
        {result?.correct && (
          <span className={s.success}>
            <CheckCircle2 size={15} />{' '}
            {investigation ? 'Finding verified' : 'Output verified'}
          </span>
        )}
      </div>
      <p>{investigation?.brief || terminal.goal}</p>
      <Files files={terminal.files} />
      <div className={s.actions}>
        <button
          type="button"
          className={s.launch}
          aria-haspopup="dialog"
          onClick={() => setOpen(true)}
        >
          Open terminal <ArrowUpRight size={16} />
        </button>
        {!investigation && (
          <details>
            <summary>
              Preview commands <ChevronDown size={15} />
            </summary>
            <Steps steps={terminal.steps} />
          </details>
        )}
      </div>
      {open && (
        <LabWindow lesson={lesson} review={review} close={() => setOpen(false)}>
          <form onSubmit={check} className={s.check}>
            {investigation && (
              <Finding
                review={review}
                disabled={pending || result?.correct}
                onChange={() => setResult(null)}
              />
            )}
            <label htmlFor="terminal-answer">{terminal.verify}</label>
            <div>
              <input
                type="text"
                id="terminal-answer"
                name="terminal-answer"
                maxLength={512}
                autoComplete="off"
                autoCapitalize="off"
                spellCheck={false}
                placeholder="Your answer"
                disabled={pending || result?.correct}
                value={answer}
                onChange={(e) => {
                  setAnswer(e.target.value);
                  setResult(null);
                }}
              />
              {!result?.correct && (
                <button className={s.launch} type="submit" disabled={!canCheck}>
                  {pending
                    ? 'Checking…'
                    : investigation
                      ? 'Check finding'
                      : 'Check output'}
                </button>
              )}
            </div>
            <div aria-live="polite">
              <CheckBreakdown checks={result?.checks} />
              {result && (
                <p className={result.correct ? s.success : s.error}>
                  {result.correct && <CheckCircle2 size={17} />}
                  {result.error || result.explanation}
                </p>
              )}
            </div>
            {investigation && (result?.correct || review.ready) && !pending && (
              <Reviewer
                review={review}
                focus={result?.correct ? 'debrief' : 'challenge'}
                answer={answer}
              />
            )}
            {report && <CopyButton text={report} label="Copy finding" />}
            {result?.correct && (
              <button
                type="button"
                className={s.return}
                onClick={() => setOpen(false)}
              >
                <ArrowLeft size={15} /> Continue lesson
              </button>
            )}
          </form>
        </LabWindow>
      )}
    </section>
  );
}
