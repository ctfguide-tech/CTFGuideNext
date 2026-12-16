import { useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { Dialog } from '@headlessui/react';
import {
  ArrowLeft,
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  ClipboardPaste,
  Filter,
  FileText,
  Maximize2,
  Minimize2,
  Monitor,
  LockKeyhole,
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
        Opening workspace…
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

function DesktopGuide({ desktop, target, reveal }) {
  const { guide } = tools[desktop.tool];
  return (
    <>
      <div className={s.desktopHint}>
        <b>{guide.title}</b>
        <p>{guide.note}</p>
      </div>
      <ol className={s.steps}>
        {desktop.steps.map(({ title, note, filter }, index) => (
          <li key={title} className={s.desktopStep}>
            <p>
              <span>{index + 1}</span>
              <b>{title}</b>
            </p>
            <div>{note}</div>
            {desktop.tool === 'wireshark' && filter && (
              <div className={s.snippet}>
                <code>{filter}</code>
                <div>
                  <CopyButton text={filter} label="Copy" />
                  <button
                    type="button"
                    disabled={!target}
                    aria-label={'Fill filter for step ' + (index + 1)}
                    onClick={() => {
                      reveal();
                      window.requestAnimationFrame(() => target.paste(filter));
                    }}
                  >
                    <Filter size={14} /> Fill filter
                  </button>
                </div>
              </div>
            )}
          </li>
        ))}
      </ol>
    </>
  );
}

const tools = {
  incident: {
    name: 'Incident response',
    openLabel: 'Open response console',
    guide: {
      title: 'Follow the live requests',
      note: (
        <>
          Watch the device, session and status columns as requests arrive. To
          compare the raw events, open the desktop terminal and read{' '}
          <code>~/access.jsonl</code>.
        </>
      ),
      launch:
        'The private desktop runs a local web service and a response console. Record the containment receipt under Your finding.',
      example: 'Access log example',
      exercise: 'Verify containment',
    },
  },
  wireshark: {
    name: 'Wireshark',
    guide: {
      title: 'Using display filters',
      note: (
        <>
          Choose <strong>Fill filter</strong> or type the expression in the bar
          above the packets. Press <kbd>Enter</kbd> or click the arrow at the
          right of the bar to apply it. Click × to show all packets again.
        </>
      ),
      launch: 'The capture opens in Wireshark on a private Linux desktop.',
      example: 'Packet example',
      exercise: 'Read the response',
    },
  },
  sqlitebrowser: {
    name: 'DB Browser',
    title: 'DB Browser for SQLite',
    guide: {
      title: 'Reading the database',
      note: (
        <>
          Open <strong>Browse Data</strong> and choose a table. Click a column
          header to sort the rows. Click it again to reverse the order.
        </>
      ),
      launch:
        'The database opens in DB Browser for SQLite on a private Linux desktop.',
      example: 'Event example',
      exercise: 'Reconstruct the timeline',
    },
  },
  exiftool: {
    name: 'ExifTool',
    guide: {
      title: 'Reading the metadata',
      note: (
        <>
          ExifTool has already read the photo. Scroll up in the desktop terminal
          to see the full report. The label in brackets identifies the group
          each tag belongs to.
        </>
      ),
      launch:
        'A private Linux desktop opens with the photo’s ExifTool report ready to read.',
      example: 'Metadata example',
      exercise: 'Compare the timestamps',
    },
  },
  calc: {
    name: 'LibreOffice Calc',
    hint: 'Check the column headers, then use Data → AutoFilter to compare the rows. Switch between open spreadsheets from the top panel.',
  },
  geany: {
    name: 'Geany',
    hint: 'Use the tabs to compare files. Press Ctrl+F to find a value or a record ID. The Terminal button opens a shell on this desktop.',
  },
  meld: {
    name: 'Meld',
    hint: 'Review the highlighted changes side by side. Use the arrows to move between differences and check each change against the originals.',
  },
  ghex: {
    name: 'GHex',
    hint: 'Select a byte to compare its hexadecimal value with the text on the right. Check the offset at the bottom of the window.',
  },
};

export function desktopTool(lesson) {
  const key = lesson?.terminal?.desktop?.tool;
  return Object.hasOwn(tools, key) ? tools[key] : null;
}

function LabWindow({ lesson, desktop, close, review, children }) {
  const { terminal } = lesson;
  const { investigation } = terminal;
  const tool = desktop && desktopTool(lesson);
  const incident = desktop?.tool === 'incident';
  const [finding, setFinding] = useState(false);
  const back = useRef(null);
  const [target, setTarget] = useState(null);
  const [collapsed, setCollapsed] = useState(false);
  const [expanded, setExpanded] = useState(false);
  function showFinding() {
    setFinding(true);
    if (incident) setExpanded(false);
  }
  const SizeIcon = expanded ? Minimize2 : Maximize2;
  return (
    <Dialog open onClose={close} initialFocus={back} className={s.dialog}>
      <div className={s.backdrop}>
        <Dialog.Panel className={s.panel}>
          <header className={s.bar}>
            <Dialog.Title as="h2">
              {desktop ? <Monitor size={19} /> : <SquareTerminal size={19} />}
              {desktop
                ? 'Desktop lab'
                : investigation
                  ? 'AI investigation'
                  : 'Terminal lab'}
              <span>
                {tool ? tool.title || tool.name : terminal.workspaceTitle}
              </span>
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
                      expanded
                        ? desktop
                          ? 'Show desktop'
                          : 'Show terminal'
                        : 'Expand instructions'
                    }
                    onClick={() => setExpanded(!expanded)}
                  >
                    <SizeIcon size={15} aria-hidden />
                    {expanded
                      ? desktop
                        ? 'Show desktop'
                        : 'Show terminal'
                      : 'Expand'}
                  </button>
                )}
              </div>
              {(investigation || incident) && (
                <div
                  className={s.sections}
                  role="group"
                  aria-label={incident ? 'Incident response' : 'Investigation'}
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
                    onClick={showFinding}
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
                    {tool?.guide ? (
                      <DesktopGuide
                        desktop={desktop}
                        target={target}
                        reveal={() => setExpanded(false)}
                      />
                    ) : desktop ? (
                      <div className={s.desktopHint}>
                        <b>{tool.name}</b>
                        <p>{tool.hint}</p>
                        <p>Find all lesson files in Home.</p>
                      </div>
                    ) : (
                      <p className={s.hint}>
                        Files are in your home directory (<code>cd ~</code>).
                        Paste one command at a time, then press <kbd>Enter</kbd>
                        .
                      </p>
                    )}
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
                        <NextSection onClick={showFinding} />
                      </>
                    ) : incident ? (
                      <NextSection onClick={showFinding} />
                    ) : (
                      <>
                        {tool?.guide ? null : desktop ? (
                          <details className={s.walkthrough}>
                            <summary>
                              Optional terminal commands{' '}
                              <ChevronDown size={15} />
                            </summary>
                            <Steps steps={terminal.steps} />
                          </details>
                        ) : (
                          <Steps
                            steps={terminal.steps}
                            target={target}
                            reveal={() => setExpanded(false)}
                          />
                        )}
                        {children}
                      </>
                    )}
                  </>
                ) : (
                  <>
                    {incident ? (
                      <>
                        <h3>Containment receipt</h3>
                        <p>
                          Check the requests after your action. The lost tablet
                          (K-17) should receive <strong>403</strong> while the
                          workstation (WS-04) still receives{' '}
                          <strong>200</strong>.
                        </p>
                      </>
                    ) : (
                      <Claim investigation={investigation} />
                    )}
                    {children}
                  </>
                )}
                <p className={s.hint}>
                  {desktop
                    ? 'The desktop is private to this lesson. It runs offline and changes are discarded when you stop or reset it.'
                    : 'Lessons in this module share a terminal. Returning to the lesson leaves it running until you stop it or it expires.'}
                </p>
              </div>
            </div>
            <div className={s.workspace}>
              <TerminalWorkspace
                autoLaunch
                challengeId={desktop?.workspaceId || terminal.workspaceId}
                challengeTitle={
                  desktop
                    ? 'Desktop · ' + lesson.title
                    : terminal.workspaceTitle
                }
                onPasteReady={
                  !desktop || desktop.tool === 'wireshark'
                    ? setTarget
                    : undefined
                }
              />
            </div>
          </div>
        </Dialog.Panel>
      </div>
    </Dialog>
  );
}

export default function TerminalLab({
  lesson,
  open,
  setOpen,
  initialUsage,
  isPremium,
  onFinding,
  continueToQuiz,
}) {
  const { terminal } = lesson;
  const { investigation } = terminal;
  const tool = desktopTool(lesson);
  const desktop = tool ? terminal.desktop : null;
  const desktopOnly = lesson.desktopOnly || Boolean(tool?.guide);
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
    if (ok && data?.correct && desktopOnly) onFinding?.(answer.trim());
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
          {desktopOnly ? <Monitor size={21} /> : <SquareTerminal size={21} />}{' '}
          {desktopOnly
            ? (tool?.name || 'Desktop') + ' lab'
            : investigation
              ? 'AI investigation'
              : 'Terminal lab'}
        </h2>
        {result?.correct && (
          <span className={s.success}>
            <CheckCircle2 size={15} />{' '}
            {investigation || desktopOnly
              ? 'Finding verified'
              : 'Output verified'}
          </span>
        )}
      </div>
      <p>{investigation?.brief || terminal.goal}</p>
      <Files files={terminal.files} />
      <div className={s.actions}>
        {!desktopOnly && (
          <button
            type="button"
            className={s.launch}
            aria-haspopup="dialog"
            onClick={() => setOpen(true)}
          >
            Open terminal <ArrowUpRight size={16} />
          </button>
        )}
        {desktop &&
          (isPremium ? (
            <button
              type="button"
              className={desktopOnly ? s.launch : s.desktopLaunch}
              aria-haspopup="dialog"
              onClick={() => setOpen('desktop')}
            >
              {desktopOnly ? (
                <>
                  {tool.openLabel || 'Open ' + tool.name}{' '}
                  <ArrowUpRight size={16} />
                </>
              ) : (
                <>
                  <Monitor size={16} /> Open desktop
                </>
              )}
            </button>
          ) : (
            <Link
              className={s.desktopLaunch}
              href={'/settings/billing?lesson=' + lesson.id}
              aria-label="Unlock desktop with Pro"
            >
              <LockKeyhole size={15} /> Desktop <span>Pro</span>
            </Link>
          ))}
        {!investigation && !desktopOnly && (
          <details>
            <summary>
              Preview commands <ChevronDown size={15} />
            </summary>
            <Steps steps={terminal.steps} />
          </details>
        )}
      </div>
      {desktop && (
        <p className={s.desktopNote}>
          {tool.guide
            ? tool.guide.launch +
              (result?.correct
                ? ''
                : ' Verify your finding to unlock the knowledge check.')
            : (isPremium
                ? 'Desktop opens '
                : 'Pro includes a Linux desktop with ') +
              tool.name +
              ' and the lesson files ready to use.'}
        </p>
      )}
      {open && (!desktopOnly || (desktop && isPremium)) && (
        <LabWindow
          lesson={lesson}
          review={review}
          desktop={
            (open === 'desktop' || desktopOnly) && isPremium ? desktop : null
          }
          close={() => setOpen(false)}
        >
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
                placeholder={desktop?.placeholder || 'Your answer'}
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
                    : desktop?.tool === 'incident'
                      ? 'Verify receipt'
                      : desktopOnly
                        ? 'Check answer'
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
                onClick={() => {
                  setOpen(false);
                  if (desktopOnly) continueToQuiz?.();
                }}
              >
                <ArrowLeft size={15} />{' '}
                {desktopOnly
                  ? 'Continue to knowledge check'
                  : 'Continue lesson'}
              </button>
            )}
          </form>
        </LabWindow>
      )}
    </section>
  );
}
