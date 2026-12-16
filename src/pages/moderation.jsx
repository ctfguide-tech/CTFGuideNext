import Head from 'next/head';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { useContext, useState } from 'react';
import { ChartNoAxesCombined, Inbox, LockKeyhole, RefreshCw, Server, Settings2, X } from 'lucide-react';
import { Context } from '@/context';
import { StandardNav } from '@/components/StandardNav';
import { Footer } from '@/components/Footer';
import ViewChallenge from '@/components/moderation/ViewChallenge';
import ViewReport from '@/components/moderation/ViewReport';
import { isOpenReport } from '@/components/moderation/reportFormat';
import { useModerationData, useOverview } from '@/components/extracted/shard-09/useModerationData';
import { ModerationActionsPanel } from '@/components/extracted/shard-09/ModerationActionsPanel';
import { ModerationQueuesPanel } from '@/components/extracted/shard-09/ModerationQueuesPanel';
import { ModerationOverview, formatNumber } from '@/components/moderation/ModerationOverview';
import { Infrastructure, useInfrastructure } from '@/components/moderation/Infrastructure';
import styles from '@/components/moderation/Moderation.module.css';

const tabs = [
  ['overview', 'Overview', ChartNoAxesCombined],
  ['infrastructure', 'Infrastructure', Server],
  ['queue', 'Review queue', Inbox],
  ['tools', 'Actions', Settings2],
];

export default function Moderation() {
  const { role, loadingAccount } = useContext(Context);
  return (
    <div className={styles.page}>
      <Head>
        <title>Moderation | CTFGuide</title>
        <meta name="robots" content="noindex,nofollow" />
      </Head>
      <StandardNav />
      <main className={styles.main}>
        {loadingAccount ? <Loading /> : role === 'ADMIN' ? <AdminPanel /> : (
          <section className={styles.empty}>
            <LockKeyhole size={24} aria-hidden="true" />
            <h1>Admin access required</h1>
            <Link href="/dashboard">Return to dashboard</Link>
          </section>
        )}
      </main>
      <Footer />
    </div>
  );
}

function Loading() {
  return <div className={styles.loading} role="status">Loading moderation data…</div>;
}

function ErrorNotice({ children, retry }) {
  return (
    <div role="alert" className={styles.error}>
      {children}
      <button type="button" onClick={retry}>Try again</button>
    </div>
  );
}

function AdminPanel() {
  const router = useRouter();
  const tab = tabs.find(([key]) => key === router.query.tab)?.[0] || 'overview';
  const [range, setRange] = useState('7d');
  const { overview, refreshing, error, refresh } = useOverview(range, tab === 'overview');
  const { queues, actions, queueState, refreshQueues, updateReportStatus, notice, dismiss } = useModerationData();
  const [challenge, setChallenge] = useState(null);
  const [report, setReport] = useState(null);
  const queueCount = queues.reports.filter(isOpenReport).length + queues.pendingChallenges.length;
  const totals = overview?.totals;
  const showingStats = tab === 'overview';
  const showingInfra = tab === 'infrastructure';
  const infra = useInfrastructure(showingInfra);
  const busy = showingInfra ? infra.refreshing : showingStats ? refreshing : queueState === 'loading';
  function refreshTab() {
    if (showingInfra) return infra.refresh();
    if (showingStats) refresh();
    refreshQueues();
  }

  return (
    <>
      <header className={styles.header}>
        <div>
          <h1>Moderation</h1>
          {showingInfra ? (
            <p className={styles.summary}>Terminal gateway · Refreshes every 30s</p>
          ) : totals && (
            <p className={styles.summary}>
              <span>{formatNumber(totals.users)} users</span>
              <span>{formatNumber(totals.challenges)} challenges</span>
              <span>{formatNumber(totals.verifiedChallenges)} verified</span>
            </p>
          )}
        </div>
        {tab !== 'tools' && (
          <div className={styles.refresh}>
            {showingStats && overview && (
              <span>Updated {new Date(overview.generatedAt).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'UTC' })} UTC</span>
            )}
            <button type="button" aria-label="Refresh" disabled={busy} onClick={refreshTab}>
              <RefreshCw size={15} aria-hidden="true" className={busy ? 'motion-safe:animate-spin' : ''} />
              <span>Refresh</span>
            </button>
          </div>
        )}
      </header>
      <div className={styles.toolbar}>
        <nav aria-label="Moderation" className={styles.tabs}>
          {tabs.map(([key, label, Icon]) => (
            <Link href={key === 'overview' ? '/moderation' : '/moderation?tab=' + key}
              key={key} shallow scroll={false} onClick={dismiss} aria-current={tab === key ? 'page' : undefined}>
              <Icon size={17} aria-hidden="true" />
              {label}
              {key === 'queue' && queueState === 'ready' && <span>{queueCount}</span>}
            </Link>
          ))}
        </nav>
        {showingStats && (
          <div className={styles.segment} role="group" aria-label="Reporting period">
            {[['24h', '24 hours'], ['7d', '7 days'], ['30d', '30 days']].map(([key, label]) => (
              <button type="button" key={key} onClick={() => setRange(key)} aria-pressed={key === range}>{label}</button>
            ))}
          </div>
        )}
      </div>

      {notice && (
        <div className={notice.error ? styles.error : styles.notice} role={notice.error ? 'alert' : 'status'}>
          {notice.error || (typeof notice.success === 'string' ? notice.success : 'Action completed.')}
          <button type="button" onClick={dismiss} aria-label="Dismiss"><X size={16} /></button>
        </div>
      )}
      {showingStats && (
        <>
          {error && <ErrorNotice retry={refresh}>Couldn’t refresh the overview.{overview && ' Showing the last successful update.'}</ErrorNotice>}
          {overview ? <ModerationOverview overview={overview} /> : !error && <Loading />}
        </>
      )}
      {showingInfra && (
        <>
          {infra.error && (
            <ErrorNotice retry={infra.refresh}>
              {infra.error}{infra.snapshot && ' Showing the last successful update.'}
            </ErrorNotice>
          )}
          {infra.snapshot ? <Infrastructure snapshot={infra.snapshot} /> : !infra.error && <Loading />}
        </>
      )}
      {tab === 'queue' && (queueState === 'error'
        ? <ErrorNotice retry={refreshQueues}>Couldn’t load the review queue.</ErrorNotice>
        : queueState === 'loading' ? <Loading />
          : <ModerationQueuesPanel {...queues} onOpenChallenge={setChallenge} onOpenReport={setReport} />
      )}
      {tab === 'tools' && <ModerationActionsPanel {...actions} />}
      <ViewChallenge open={Boolean(challenge)} selected={challenge} setOpen={(open) => { if (!open) setChallenge(null); }} onReviewed={refreshQueues} />
      {report && (
        <ViewReport key={report.id} report={report} onClose={() => setReport(null)} onUpdated={updateReportStatus} />
      )}
    </>
  );
}
