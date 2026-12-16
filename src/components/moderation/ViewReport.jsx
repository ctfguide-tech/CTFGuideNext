import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Dialog } from '@headlessui/react';
import { Mail, X } from 'lucide-react';
import { formatUtcDateTime } from '@/utils/formatters';
import { fetchJson } from '@/utils/request';
import { reportLabels, reportMetadata, statusLabels } from './reportFormat';
import styles from '@/components/extracted/shard-09/ModerationControls.module.css';

function RequestDetails({ details }) {
  const { user, userId, id, createdAt, desc, resolvedAt } = details;
  const metadata = reportMetadata(details);
  const detailsRows = [
    ['Reported user', metadata.reportedUserId],
    ['Challenge', metadata.challengeId],
    ['Page', metadata.url],
    ['Severity', details.severity || metadata.severity],
    ['Feature type', metadata.featureType],
  ].filter(([, value]) => value);
  return (
    <>
      <div className={styles.reportContact}>
        <div>
          {user?.username ? (
            <Link href={'/users/' + encodeURIComponent(user.username)} target="_blank" rel="noopener noreferrer">
              @{user.username}
            </Link>
          ) : userId || 'Unavailable account'}
          {createdAt && <span>Submitted {formatUtcDateTime(createdAt)} UTC</span>}
          {resolvedAt && <span>Closed {formatUtcDateTime(resolvedAt)} UTC</span>}
        </div>
        {user?.email && (
          <a href={`mailto:${encodeURIComponent(user.email).replace('%40', '@')}?subject=CTFGuide%20request%20%23${id}`}>
            <Mail size={15} aria-hidden /> {user.email}
          </a>
        )}
      </div>
      {detailsRows.length > 0 && (
        <dl className={styles.reportFields}>
          {detailsRows.map(([name, value]) => (
            <div key={name}><dt>{name}</dt><dd>{value}</dd></div>
          ))}
        </dl>
      )}
      <p className={styles.reportMessage}>{desc || 'No message provided.'}</p>
    </>
  );
}

export default function ViewReport({ report, onClose, onUpdated }) {
  const [details, setDetails] = useState(null);
  const [status, setStatus] = useState('');
  const [revision, setRevision] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const endpoint = `${process.env.NEXT_PUBLIC_API_URL}/reports/${report.id}`;

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    async function load() {
      setError('');
      try {
        const { ok, data } = await fetchJson(endpoint, { includeAuth: true, cache: 'no-store', signal });
        if (signal.aborted) return;
        if (!ok || data?.id !== report.id || !statusLabels[data.status]) throw new Error();
        setDetails(data);
        setStatus(data.status);
      } catch {
        if (!signal.aborted) setError('Couldn’t load this request.');
      }
    }
    load();
    return () => controller.abort();
  }, [endpoint, report.id, revision]);

  const close = () => { if (!saving) onClose(); };
  async function update(event) {
    event.preventDefault();
    if (saving || !details || details.status === status) return;
    setSaving(true);
    setError('');
    try {
      const result = await fetchJson(endpoint, {
        includeAuth: true, method: 'PATCH', cache: 'no-store',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, previousStatus: details.status }),
      });
      if (!result.ok || result.data?.status !== status) {
        if ([401, 403, 404, 409].includes(result.status)) setDetails(null);
        setError(result.status === 409 ? 'Another reviewer changed this request. Reload to review it.' : 'Couldn’t update the request.');
        return;
      }
      onUpdated(report.id, status);
      onClose();
    } catch {
      setError('Couldn’t confirm the update. Reload to check the current status.');
      setDetails(null);
    } finally {
      setSaving(false);
    }
  }

  const category = reportLabels[report.type] || 'Report';
  const subject = details?.subject || report.subject;
  return (
    <Dialog open className={styles.dialog} onClose={close}>
      <div className={styles.overlay} aria-hidden />
      <div className={styles.dialogWrapper}>
        <Dialog.Panel className={`${styles.dialogPanel} ${styles.reportPanel}`}>
          <header>
            <div>
              <span>{subject ? category + ' · ' : ''}Request #{report.id}</span>
              <Dialog.Title>{subject || category}</Dialog.Title>
            </div>
            <button type="button" className={styles.button} aria-label="Close request" onClick={close} disabled={saving}>
              <X size={18} aria-hidden />
            </button>
          </header>
          {details ? (
            <form onSubmit={update}>
              <RequestDetails details={details} />
              <div className={styles.reportActions}>
                <label htmlFor="request-status">Status</label>
                <select id="request-status" value={status} onChange={(event) => setStatus(event.target.value)} disabled={saving}>
                  {Object.entries(statusLabels).map(([key, value]) => <option key={key} value={key}>{value}</option>)}
                </select>
                <button type="submit" className={styles.primary} disabled={saving || status === details.status}>
                  {saving ? 'Saving…' : 'Save status'}
                </button>
              </div>
            </form>
          ) : !error && <p role="status">Loading request…</p>}
          {error && (
            <div className={styles.reportError} role="alert">
              {error}
              {!details && <button type="button" className={styles.button} onClick={() => setRevision(n => n + 1)}>Reload request</button>}
            </div>
          )}
        </Dialog.Panel>
      </div>
    </Dialog>
  );
}
