import Link from 'next/link';
import { useRouter } from 'next/router';
import { useState } from 'react';
import {
  Eye,
  Flag,
  MousePointerClick,
  Plus,
  Server,
  Trophy,
} from 'lucide-react';
import { Switch } from '@headlessui/react';
import { useCreatorStudio } from '@/components/extracted/shard-05/useCreatorStudio';
import CreatorContentGrid from '@/components/extracted/shard-05/CreatorContentGrid';
import { StudioLayout, Notice } from '@/components/create/StudioLayout';
import Menu from '@/components/editor/Menu';
import s from '@/components/create/Studio.module.css';

const statsLabels = [
  ['challengesCreated', 'Challenges', Flag],
  ['challengeViews', 'Views', Eye],
  ['challengeAttempts', 'Attempts', MousePointerClick],
  ['challengeSolves', 'Solves', Trophy],
];
const views = [
  ['challenges', 'Challenges', 'New challenge', '/create/new'],
  ['modules', 'Modules', 'New module', '/create/learn/editor?new=1'],
  ['writeups', 'Writeups', 'New writeup'],
];

export default function Create() {
  const {
    stats,
    account,
    enabled,
    toggle,
    updating,
    modeError,
    lists,
    solved,
  } = useCreatorStudio();
  const [creating, setCreating] = useState(false);
  const { query } = useRouter();
  const [type, , action, href] =
    views.find(([key]) => key === query.tab) || views[0];
  const success =
    query.wdeleted === 'true'
      ? 'Writeup deleted.'
      : query.success === 'true'
        ? 'Challenge submitted for review.'
        : '';
  return (
    <StudioLayout title="Creator Studio">
      <div className={s.heading}>
        <div>
          <h1>Creator Studio</h1>
          <p className={s.sub}>
            Manage your challenges, learning modules, and writeups.
          </p>
        </div>
        <div className={s.actions}>
          <Link href="/create/compute" className={s.button}>
            <Server size={17} aria-hidden /> Containers
          </Link>
          {href ? (
            <Link className={s.primary} href={href}>
              <Plus size={18} aria-hidden />
              {action}
            </Link>
          ) : (
            <button className={s.primary} onClick={() => setCreating(true)}>
              <Plus size={18} aria-hidden />
              {action}
            </button>
          )}
        </div>
      </div>
      {success && (
        <p role="status" className={s.success}>
          {success}
        </p>
      )}
      {stats.error ? (
        <Notice retry={stats.retry}>Couldn’t load challenge statistics.</Notice>
      ) : (
        <dl className={s.stats} aria-label="Challenge statistics">
          {statsLabels.map(([key, label, Icon]) => (
            <div key={key}>
              <dt>
                <Icon size={17} aria-hidden />
                {label}
              </dt>
              <dd>{stats.data?.[key]?.toLocaleString('en-US') ?? '—'}</dd>
            </div>
          ))}
        </dl>
      )}
      <nav aria-label="Your content" className={s.tabs}>
        {views.map(([key, label]) => (
          <Link
            key={key}
            href={key === 'challenges' ? '/create' : '/create?tab=' + key}
            shallow
            scroll={false}
            aria-current={type === key ? 'page' : undefined}
          >
            {label}{' '}
            {Array.isArray(lists[key].data) && (
              <span>{lists[key].data.length}</span>
            )}
          </Link>
        ))}
      </nav>
      <CreatorContentGrid key={type} resource={lists[type]} type={type} />
      <div id="creator-mode" className={s.preference}>
        <div>
          <h2>Creator mode</h2>
          <p className={s.sub}>Show performance insights on challenge pages.</p>
          {modeError && (
            <p role="alert" className={s.error}>
              {modeError}
            </p>
          )}
        </div>
        {account.error ? (
          <button className={s.link} onClick={account.retry}>
            Retry
          </button>
        ) : (
          <Switch
            checked={enabled}
            onChange={toggle}
            disabled={!account.data || updating}
            className={s.switch}
            aria-label="Creator mode"
          >
            <span />
          </Switch>
        )}
      </div>
      {creating && (
        <Menu
          open
          setOpen={setCreating}
          solvedChallenges={solved.data}
          loading={solved.loading}
          failed={solved.error}
          retry={solved.retry}
        />
      )}
    </StudioLayout>
  );
}
