import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import {
  ArrowUpRight, Bug, CheckCircle2, CreditCard, Flag,
  Lightbulb, LockKeyhole, MessageCircle, RefreshCw, Send, ShieldAlert, UserRound,
} from 'lucide-react';
import { fetchJson } from '@/utils/request';
import s from './Report.module.css';

const api = process.env.NEXT_PUBLIC_API_URL;
const subject = { name: 'subject', label: 'Subject', max: 120, placeholder: 'A short summary of your question' };
const helpTopics = [
  {
    id: 'GENERAL', label: 'General support', icon: MessageCircle,
    hint: 'Ask about learning paths, labs, classrooms or anything else on CTFGuide.',
    prompt: 'What would you like help with? Tell us what you’ve tried so far.',
    fields: [subject],
  },
  {
    id: 'ACCOUNT', label: 'Account support', icon: UserRound,
    hint: 'Get help with sign-in, account access or profile changes.',
    link: ['/settings/security', 'Security settings'],
    prompt: 'Which sign-in method do you use? What happens when you try to access your account?',
    fields: [subject],
  },
  {
    id: 'BILLING', label: 'Billing support', icon: CreditCard,
    hint: 'Ask about your Pro trial, subscription, invoices or a charge.',
    link: ['/settings/billing', 'Manage billing'],
    prompt: 'Tell us about the issue. For a charge, include the date and amount only.',
    fields: [subject],
  },
];
const reportTopics = [
  {
    id: 'BUG', label: 'Bug report', icon: Bug,
    hint: 'Let us know when something on the site isn’t working as expected.',
    prompt: 'What steps led to the problem? What did you expect, and what happened instead?',
    fields: [
      { name: 'url', label: 'Page URL', optional: true, max: 2048, placeholder: '/learn/modules' },
      { name: 'severity', label: 'Impact', options: [
        ['LOW', 'Minor inconvenience'], ['MEDIUM', 'Some features affected'], ['HIGH', 'Unable to continue'],
      ] },
    ],
  },
  {
    id: 'CHALLENGE', label: 'Challenge issue', icon: Flag,
    hint: 'Report a broken environment, missing files or a problem with a challenge.',
    prompt: 'Where did you get stuck? Leave out flags and solutions.',
    fields: [{ name: 'challengeId', label: 'Challenge title or ID', max: 200, placeholder: 'Which challenge?' }],
  },
  {
    id: 'USER', label: 'Report a user', icon: ShieldAlert,
    hint: 'Report harassment, spam, cheating or other inappropriate behavior.',
    prompt: 'Describe what happened, where you saw it and approximately when.',
    fields: [{ name: 'userId', label: 'Username or user ID', max: 200, placeholder: 'Who are you reporting?' }],
  },
  {
    id: 'FEATURE', label: 'Feature request', icon: Lightbulb,
    hint: 'Share an idea for a new feature or a change to an existing one.',
    prompt: 'What would you change? How would it help you use CTFGuide?',
    fields: [{ name: 'featureType', label: 'Suggestion type', options: [
      ['ENHANCEMENT', 'Improve an existing feature'], ['NEW', 'Add a new feature'], ['INTEGRATION', 'Connect another tool'],
    ] }],
  },
];

const groups = [['Get help', helpTopics], ['Reports & feedback', reportTopics]];
const topics = [...helpTopics, ...reportTopics];
const statuses = { PENDING: 'Received', IN_REVIEW: 'In review', RESOLVED: 'Resolved', REJECTED: 'Declined' };
const privateData = /(?:^|\D)(?:\d[ -]?){12,18}\d(?!\d)|\b(?:password|passcode|verification code|one[- ]time code|otp|cvv|cvc)\s*[:=]\s*\S+|\b(?:verification code|one[- ]time code|otp|cvv|cvc)\s+(?:is\s+)?\d{3,10}\b/i;

function TopicPicker({ value, choose, disabled }) {
  return (
    <>
      <div className={s.topics} role="group" aria-label="Request topic">
        {groups.map(([name, items]) => (
          <div key={name}>
            <h2>{name}</h2>
            {items.map(({ id, label, icon: Icon }) => (
              <button type="button" key={id} disabled={disabled} aria-pressed={id === value} onClick={() => choose(id)}>
                <Icon size={18} aria-hidden /> {label}
              </button>
            ))}
          </div>
        ))}
      </div>
      <label className={s.mobileTopic} htmlFor="report-type">
        Request topic
        <select id="report-type" value={value} disabled={disabled} onChange={event => choose(event.target.value)}>
          {groups.map(([name, items]) => (
            <optgroup key={name} label={name}>
              {items.map(({ id, label }) => <option value={id} key={id}>{label}</option>)}
            </optgroup>
          ))}
        </select>
      </label>
    </>
  );
}

function RecentRequests({ submitted }) {
  const [requests, setRequests] = useState(null);
  const [error, setError] = useState(false);
  const [refresh, setRefresh] = useState(0);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    setError(false);
    setLoading(true);
    fetchJson(`${api}/reports/mine`, {
      includeAuth: true, cache: 'no-store', signal: controller.signal,
    }).then(({ ok, data }) => {
      if (!ok || !Array.isArray(data)) throw new Error();
      if (!controller.signal.aborted) setRequests(data);
    }).catch(() => {
      if (!controller.signal.aborted) setError(true);
    }).finally(() => {
      if (!controller.signal.aborted) setLoading(false);
    });
    return () => controller.abort();
  }, [refresh]);

  // Show the receipt immediately, then prefer current statuses on refresh.
  const recent = new Map(submitted.map(item => [item.id, item]));
  for (const item of requests || []) recent.set(item.id, item);
  const rows = [...recent.values()].sort((a, b) => b.id - a.id).slice(0, 20);
  return (
    <section className={s.history} aria-labelledby="recent-support">
      <div className={s.historyHeading}>
        <h2 id="recent-support">Recent requests</h2>
        <div>
          {rows.length > 3 && (
            <button type="button" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
              {expanded ? 'Show fewer' : `Show all ${rows.length}`}
            </button>
          )}
          <button type="button" disabled={loading} onClick={() => setRefresh(n => n + 1)} aria-label="Refresh recent requests">
            <RefreshCw size={14} aria-hidden /> {loading ? 'Refreshing…' : 'Refresh'}
          </button>
        </div>
      </div>
      {error && (
        <p role="alert">Couldn’t refresh your request history. Please try again.</p>
      )}
      {!loading && !error && rows.length === 0 && <p>You haven’t submitted any requests yet.</p>}
      {rows.length > 0 && (
        <ul>
          {rows.slice(0, expanded ? 20 : 3).map(item => {
            const topic = topics.find(t => t.id === item.type)?.label || 'Report';
            return (
              <li key={item.id}>
                <div>
                  <strong>{item.subject || topic}</strong>
                  <p>#{item.id}{item.subject && ` · ${topic}`}{item.createdAt && (
                    <> · <time dateTime={item.createdAt}>{new Date(item.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</time></>
                  )}</p>
                </div>
                <span data-status={item.status}>{statuses[item.status] || 'Submitted'}</span>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

function pageAddress(value) {
  try {
    if (!/^(?:https?:\/\/|\/(?!\/))/i.test(value) || /[\\\r\n]/.test(value)) return '';
    const url = new URL(value, window.location.origin);
    if (url.username || url.password) return '';
    const path = url.pathname.replace(/^(\/(?:forgot-password|reset-password|invite))\/.*/i, '$1');
    return value.startsWith('/') ? path : url.origin + path;
  } catch {
    return '';
  }
}

export default function ReportForm() {
  const router = useRouter();
  const type = typeof router.query.type === 'string' ? router.query.type.toUpperCase() : '';
  const topic = topics.find(item => item.id === type) || topics[0];
  const [drafts, setDrafts] = useState({});
  const [saving, setSaving] = useState(false);
  const [submitted, setSubmitted] = useState([]);
  const [showReceipt, setShowReceipt] = useState(false);
  const receipt = submitted[0];
  const [error, setError] = useState('');
  const feedback = useRef(null);
  const draft = drafts[topic.id] || {};
  const support = helpTopics.includes(topic);
  const success = showReceipt && receipt?.type === topic.id;
  const action = support ? 'Send request' : topic.id === 'FEATURE' ? 'Send suggestion' : 'Submit report';

  useEffect(() => {
    if (error || success) feedback.current?.focus();
  }, [error, success]);

  function choose(id) {
    if (id === topic.id || saving) return;
    setError('');
    setShowReceipt(false);
    router.replace({ pathname: '/report', query: { type: id.toLowerCase() } }, undefined, { shallow: true, scroll: false });
  }

  function edit(event) {
    const { name, value } = event.target;
    setDrafts(previous => ({ ...previous, [topic.id]: { ...previous[topic.id], [name]: value } }));
    setError('');
  }

  async function submit(event) {
    event.preventDefault();
    if (saving) return;
    const payload = { type: topic.id };
    for (const [name, raw] of new FormData(event.currentTarget)) {
      const value = raw.trim();
      if (!value && name === 'url') continue;
      if (!value) return setError('Please fill in all required fields.');
      payload[name] = name === 'url' ? pageAddress(value) : value;
      if (!payload[name]) return setError('Enter a page link or a path that starts with a slash.');
      // Skip UUIDs when scanning a challenge ID or link for card numbers.
      const text = payload[name].replace(/\b[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}\b/gi, '');
      if (privateData.test(text)) return setError('Remove passwords, verification codes and full card numbers before submitting.');
    }

    setSaving(true);
    setError('');
    try {
      const { ok, data, status } = await fetchJson(`${api}/report`, {
        method: 'POST', includeAuth: true,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (status === 401) return setError('Your session expired. Sign in again before sending your request.');
      if (status === 403) return setError('An active account is required. Email support@ctfguide.com for help.');
      if (status === 429) return setError('Too many requests. Please wait 15 minutes and try again.');
      if (status === 400 && typeof data?.error === 'string') return setError(data.error);
      if (!ok || !data?.success || !Number.isInteger(data.id)) throw new Error();
      setDrafts(previous => ({ ...previous, [topic.id]: {} }));
      const latest = { id: data.id, type: topic.id, subject: payload.subject, status: data.status, createdAt: new Date().toISOString() };
      setSubmitted(previous => [latest, ...previous].slice(0, 20));
      setShowReceipt(true);
    } catch {
      setError('We couldn’t confirm submission. Check your recent requests before trying again.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className={s.layout}>
      <TopicPicker value={topic.id} choose={choose} disabled={saving} />
      <div className={s.content}>
        {success ? (
          <section ref={feedback} tabIndex={-1} className={s.receipt} role="status">
            <CheckCircle2 size={30} aria-hidden />
            <h2>Request #{receipt.id} received</h2>
            <p>Track this request below. To add more information, email <a href={`mailto:support@ctfguide.com?subject=Request%20%23${receipt.id}`}>support@ctfguide.com</a> and include your request number.</p>
            <button type="button" className={s.secondary} onClick={() => setShowReceipt(false)}>Send another request</button>
          </section>
        ) : (
          <form onSubmit={submit} className={s.form} aria-label={topic.label}>
            <h2>{topic.label}</h2>
            <p>{topic.hint}</p>
            {topic.link && <Link href={topic.link[0]}>{topic.link[1]} <ArrowUpRight size={15} aria-hidden /></Link>}
            <fieldset disabled={saving}>
              <div className={s.fields}>
                {topic.fields.map(field => (
                  <label key={field.name}>
                    {field.label}{field.optional && <span> (optional)</span>}
                    {field.options ? (
                      <select id={'report-field-' + field.name} name={field.name} value={draft[field.name] || field.options[0][0]} onChange={edit}>
                        {field.options.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
                      </select>
                    ) : (
                      <input id={'report-field-' + field.name} name={field.name} value={draft[field.name] || ''} onChange={edit}
                        required={!field.optional} maxLength={field.max} placeholder={field.placeholder} autoComplete="off" />
                    )}
                  </label>
                ))}
              </div>
              <label>
                <span className={s.details}>Details <span aria-hidden>{draft.message?.length || 0} / 4,000</span></span>
                <textarea id="report-field-message" name="message" required maxLength={4000} rows={6}
                  placeholder={topic.prompt} value={draft.message || ''} onChange={edit} aria-describedby="support-privacy" />
              </label>
              {error && <div ref={feedback} role="alert" tabIndex={-1} className={s.error}>{error}</div>}
              <div className={s.actions}>
                <p id="support-privacy"><LockKeyhole size={15} aria-hidden />Keep passwords, codes and payment details private.</p>
                <button type="submit" className={s.primary}>
                  {saving ? 'Sending…' : action} <Send size={15} aria-hidden />
                </button>
              </div>
            </fieldset>
          </form>
        )}
        <RecentRequests submitted={submitted} />
      </div>
    </div>
  );
}
