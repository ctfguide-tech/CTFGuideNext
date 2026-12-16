import Link from 'next/link';
import { useState } from 'react';
import { ArrowRight, CheckCircle2, CircleAlert, Sparkles } from 'lucide-react';
import { submit } from './learning';
import s from './TerminalLab.module.css';

const actions = {
  plan: 'Plan the investigation',
  challenge: 'Challenge my finding',
  debrief: 'Draft a handoff',
};
const verdicts = {
  supported: 'Supported',
  contradicted: 'Contradicted',
  inconclusive: 'Inconclusive',
};

// Only share authored option IDs with the reviewer. The server independently
// verifies the output before it allows a debrief. Shell content stays local to the lab.
export function useInvestigation(lesson, initialUsage) {
  const [usage, setUsage] = useState(initialUsage);
  const [verdict, setVerdict] = useState('');
  const [evidence, setEvidence] = useState([]);
  const [running, setRunning] = useState('');
  const [responses, setResponses] = useState({});
  const selected = { verdict, evidence };
  const ready = Boolean(verdict && evidence.length);

  function update(nextVerdict, nextEvidence) {
    setVerdict(nextVerdict);
    setEvidence(nextEvidence);
    setResponses(({ plan }) => ({ plan }));
  }
  async function ask(focus, answer) {
    if (running || (focus !== 'plan' && !ready)) return;
    setRunning(focus);
    const { ok, data } = await submit(lesson.id, 'ai', {
      focus,
      ...(focus !== 'plan' && selected),
      ...(focus === 'debrief' && { answer: answer.trim() }),
    });
    if (ok && data?.usage) setUsage(data.usage);
    const reply =
      ok && data?.response
        ? { message: data.response }
        : {
            error:
              data?.error ||
              'AI review is unavailable. You can still finish this case.',
          };
    setResponses((prev) => ({ ...prev, [focus]: reply }));
    setRunning('');
  }
  return { lesson, usage, selected, update, ready, running, ask, responses };
}

export function Reviewer({ review, focus, answer }) {
  const { lesson, usage, responses, ask, running, ready } = review;
  const result = responses[focus];
  return (
    <section className={s.reviewer}>
      <button
        type="button"
        disabled={
          Boolean(running) ||
          (focus !== 'plan' && !ready) ||
          usage?.tokensRemaining === 0
        }
        onClick={() => ask(focus, answer)}
      >
        <Sparkles size={15} />
        {running === focus ? 'Reviewing case…' : actions[focus]}
      </button>
      <div aria-live="polite">
        {result?.error && <p className={s.error}>{result.error}</p>}
        {result?.message && (
          <div className={s.response}>
            <b>CTFGuide AI</b>
            <p>{result.message}</p>
          </div>
        )}
      </div>
      <small>
        {focus === 'plan' &&
          'AI uses the original case files and your selected findings. Terminal history and notes stay private. '}
        {usage?.unlimited ? (
          'Unlimited with Premium'
        ) : (
          <>
            {(usage?.tokensRemaining ?? 0).toLocaleString('en-US')} AI tokens
            left ·{' '}
            <Link href={'/settings/billing?lesson=' + lesson.id}>Premium</Link>
          </>
        )}
      </small>
    </section>
  );
}

export function Claim({ investigation }) {
  return (
    <blockquote className={s.claim}>
      <b>
        <Sparkles size={15} aria-hidden /> AI draft to audit
      </b>
      <p>{investigation.claim}</p>
    </blockquote>
  );
}

export function Finding({ review, disabled, onChange }) {
  const {
    lesson,
    selected: { verdict, evidence },
    update,
    running,
  } = review;
  const { investigation } = lesson.terminal;
  return (
    <fieldset className={s.finding} disabled={disabled || Boolean(running)}>
      <legend>Does the evidence support the draft?</legend>
      <div className={s.verdicts}>
        {Object.entries(verdicts).map(([value, label]) => (
          <label key={value}>
            <input
              type="radio"
              name="verdict"
              value={value}
              checked={verdict === value}
              onChange={() => {
                update(value, evidence);
                onChange();
              }}
            />
            {label}
          </label>
        ))}
      </div>
      <fieldset>
        <legend>Select only the evidence needed for your verdict.</legend>
        {investigation.evidence.map(({ id, label }) => (
          <label className={s.evidence} key={id}>
            <input
              type="checkbox"
              name="evidence"
              value={id}
              checked={evidence.includes(id)}
              onChange={(event) => {
                update(
                  verdict,
                  event.target.checked
                    ? [...evidence, id]
                    : evidence.filter((item) => item !== id),
                );
                onChange();
              }}
            />
            <span>{label}</span>
          </label>
        ))}
      </fieldset>
    </fieldset>
  );
}

export function CheckBreakdown({ checks }) {
  if (!checks) return null;
  return (
    <ul className={s.breakdown}>
      {Object.entries({
        answer: 'Output',
        verdict: 'Verdict',
        evidence: 'Evidence',
      }).map(([key, label]) => {
        const Icon = checks[key] ? CheckCircle2 : CircleAlert;
        return (
          <li key={key} className={checks[key] ? s.success : s.error}>
            <Icon size={15} />
            {label}
            <span className="sr-only">
              {checks[key] ? ' correct' : ' needs review'}
            </span>
          </li>
        );
      })}
    </ul>
  );
}

export function NextSection({ onClick }) {
  return (
    <button type="button" className={s.launch} onClick={onClick}>
      Record finding <ArrowRight size={15} />
    </button>
  );
}
