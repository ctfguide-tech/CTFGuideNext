import { useState } from 'react';
import { CheckCircle2, ChevronRight, Flag, Puzzle, Search, Trash2 } from 'lucide-react';
import { formatUtcDateTime } from '@/utils/formatters';
import { isOpenReport, reportLabels, reportMetadata, statusLabels } from '@/components/moderation/reportFormat';
import styles from './ModerationControls.module.css';

function QueueSearch({ label, value, onChange }) {
  return (
    <label className={styles.search}>
      <Search aria-hidden="true" size={16} />
      <input
        type="search"
        value={value}
        aria-label={label}
        placeholder={label}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}

function EmptyQueue({ filtered, children }) {
  const Icon = filtered ? Search : CheckCircle2;
  return (
    <div className={styles.empty} role="status">
      <Icon aria-hidden="true" size={23} />
      {filtered ? 'No matching items' : children}
    </div>
  );
}

function newestFirst(a, b) {
  return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
}

function Submitted({ at }) {
  const date = formatUtcDateTime(at);
  return date ? <time dateTime={at}>{date} UTC</time> : null;
}

function DeleteSelection({ selected, hidden, onClear, onDelete }) {
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  async function remove() {
    setBusy(true);
    try {
      await onDelete(reason.trim());
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={styles.selection}>
      <span aria-live="polite">{selected} selected{hidden > 0 ? ` · ${hidden} hidden by search` : ''}</span>
      <button type="button" className={styles.clear} disabled={busy} onClick={onClear}>
        Clear selection
      </button>
      <div className={styles.deleteControls}>
        <input
          aria-label="Bulk deletion reason"
          placeholder="Reason for creators (optional)"
          value={reason}
          disabled={busy}
          onChange={(event) => setReason(event.target.value)}
        />
        <button type="button" className={styles.danger} disabled={busy} onClick={remove}>
          <Trash2 size={15} aria-hidden="true" />{busy ? 'Deleting…' : 'Delete selected'}
        </button>
      </div>
    </div>
  );
}

export function ModerationQueuesPanel({
  pendingChallenges = [],
  selectedChallenges = [],
  selectedChallengeSet,
  onSelectChallenge,
  onOpenChallenge,
  onDeleteBulk,
  reports = [],
  onOpenReport,
}) {
  const [challengeSearch, setChallengeSearch] = useState('');
  const [reportSearch, setReportSearch] = useState('');
  const [category, setCategory] = useState('');
  const [status, setStatus] = useState('open');
  const [severity, setSeverity] = useState('');
  const query = challengeSearch.trim().toLowerCase();
  const reportQuery = reportSearch.trim().toLowerCase();
  const challenges = pendingChallenges.filter(({ title, creator, id }) =>
    [title, creator, id].join(' ').toLowerCase().includes(query)
  ).sort(newestFirst);
  const visibleSelections = challenges.filter(({ id }) => selectedChallengeSet.has(id)).length;
  const reportList = [...reports].sort(newestFirst).map((report) => {
    const metadata = reportMetadata(report);
    const raw = report.severity || metadata?.severity;
    const priority = typeof raw === 'string' ? raw.toUpperCase() : '';
    const label = reportLabels[report.type] || 'Report';
    const subject = report.subject || metadata.subject;
    return { report, priority, label, subject };
  }).filter(({ report, priority, label, subject }) =>
    (!category || report.type === category) &&
    (!status || (status === 'open' ? isOpenReport(report) : (report.status || 'PENDING') === status)) &&
    (!severity || priority === severity) &&
    [label, '#' + report.id, report.userId, subject, report.desc].join(' ').toLowerCase().includes(reportQuery)
  );

  return (
    <div className={styles.grid}>
      <section className={styles.panel}>
        <h2 className={styles.heading}>
          <Puzzle size={19} aria-hidden="true" />Pending challenges
          <span className={styles.count}>{pendingChallenges.length}</span>
        </h2>
        {pendingChallenges.length > 0 && (
          <div className={styles.toolbar}>
            <QueueSearch label="Search by title, creator or ID" value={challengeSearch} onChange={setChallengeSearch} />
          </div>
        )}
        {selectedChallenges.length > 0 && (
          <DeleteSelection
            selected={selectedChallenges.length}
            hidden={selectedChallenges.length - visibleSelections}
            onClear={() => selectedChallenges.forEach((id) => onSelectChallenge(id))}
            onDelete={onDeleteBulk}
          />
        )}
        {challenges.length ? (
          <ul className={styles.queue}>
            {challenges.map((challenge) => (
              <li key={challenge.id} className={styles.row}>
                <label className={styles.checkbox}>
                  <input
                    id={`select-challenge-${challenge.id}`}
                    type="checkbox"
                    aria-label={`Select ${challenge.title || challenge.id}`}
                    checked={selectedChallengeSet.has(challenge.id)}
                    onChange={() => onSelectChallenge(challenge.id)}
                  />
                </label>
                <button type="button" className={styles.open} onClick={() => onOpenChallenge(challenge.id)}>
                  <span className={styles.summary}>
                    <span className={styles.title}>{challenge.title || 'Untitled challenge'}</span>
                    <span className={styles.meta}>
                      <span>{challenge.creator || 'Anonymous'}</span>
                      <Submitted at={challenge.createdAt} />
                    </span>
                  </span>
                  <ChevronRight aria-hidden="true" size={17} />
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyQueue filtered={pendingChallenges.length > 0}>No challenges awaiting approval</EmptyQueue>
        )}
      </section>
      <section className={styles.panel}>
        <h2 className={styles.heading}>
          <Flag size={18} aria-hidden="true" />Reports &amp; support
          <span className={styles.count}>{reportList.length}</span>
        </h2>
        {reports.length > 0 && (
          <div className={`${styles.toolbar} ${styles.reportTools}`}>
            <QueueSearch label="Search reports and requests" value={reportSearch} onChange={setReportSearch} />
            <select aria-label="Filter by status" value={status} onChange={(event) => setStatus(event.target.value)}>
              <option value="open">Open</option>
              <option value="">All statuses</option>
              {Object.entries(statusLabels).map(([value, name]) => <option key={value} value={value}>{name}</option>)}
            </select>
            <select aria-label="Filter by category" value={category} onChange={(event) => {
              setCategory(event.target.value);
              setSeverity('');
            }}>
              <option value="">All categories</option>
              {Object.entries(reportLabels).map(([value, name]) => <option key={value} value={value}>{name}</option>)}
            </select>
            {(!category || category === 'BUG') && (
              <select aria-label="Filter reports by severity" value={severity} onChange={(event) => setSeverity(event.target.value)}>
                <option value="">All severities</option>
                <option value="CRITICAL">Critical</option>
                <option value="HIGH">High</option>
                <option value="MEDIUM">Medium</option>
                <option value="LOW">Low</option>
              </select>
            )}
          </div>
        )}
        {reportList.length ? (
          <ul className={styles.queue}>
            {reportList.map(({ report, priority, label, subject }) => (
              <li key={report.id} className={styles.row}>
                <button type="button" className={styles.open} onClick={() => onOpenReport(report)}>
                  <span className={styles.summary}>
                    <span className={styles.reportTitle}>
                      <span className={styles.title}>{subject || label}</span>
                      {priority && <span className={styles.severity} data-level={priority}>{priority.toLowerCase()}</span>}
                    </span>
                    {subject || report.desc ? <span className={styles.description}>{subject ? label : report.desc}</span> : null}
                    <span className={styles.meta}>
                      <span>#{report.id}</span>
                      <span className={styles.requestStatus} data-status={report.status || 'PENDING'}>
                        {statusLabels[report.status || 'PENDING']}
                      </span>
                      <Submitted at={report.createdAt} />
                    </span>
                  </span>
                  <ChevronRight aria-hidden="true" size={17} />
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyQueue filtered={reports.length > 0}>No submitted reports or support requests</EmptyQueue>
        )}
      </section>
    </div>
  );
}
