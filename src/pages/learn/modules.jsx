import { useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { useProPlan } from '@/utils/useProPlan';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronRight,
  Crown,
  Search,
  Sparkles,
  LockKeyhole,
  BookOpen,
} from 'lucide-react';
import {
  Access,
  AiLabel,
  DesktopLabel,
  AccountPrompt,
  PathMeta,
  Progress,
  Shell,
  Status,
} from '@/components/learn/academy/Shared';
import {
  allLessons,
  duration,
  pathUrl,
  lessonUrl,
  progress,
  useCatalog,
  useResource,
} from '@/components/learn/academy/learning';
import PathArt, { palette } from '@/components/learn/academy/PathArt';
import LabLibrary from '@/components/learn/academy/LabLibrary';
import EarnedCertificates from '@/components/learn/academy/EarnedCertificates';
import c from '@/components/learn/academy/EarnedCertificates.module.css';
import s from '@/components/learn/academy/Learn.module.css';

function Paths({ catalog }) {
  const { paths, lastCompleted } = catalog;
  const started =
    paths.find(
      (p) =>
        allLessons(p).some((l) => l.id === lastCompleted) &&
        progress(p, catalog).next,
    ) ||
    paths.find((p) => {
      const track = progress(p, catalog);
      return track.done > 0 && track.next;
    });
  const featured =
    started || paths.find((p) => p.id === 'ai-cyber-master') || paths[0];
  const { next, done, finished } = progress(featured, catalog);
  return (
    <>
      <section className={s.feature} style={palette(featured.id)}>
        <div className={s.featureBody}>
          <div className={s.eyebrow}>
            {started ? 'Continue learning' : 'Featured path'}
          </div>
          <h2>{featured.title}</h2>
          <p>{started ? 'Up next · ' + next.title : featured.description}</p>
          <PathMeta path={featured} />
          <div className={s.actions}>
            <Link
              className={s.primary}
              href={next ? lessonUrl(next) : pathUrl(featured)}
            >
              {started
                ? 'Continue lesson'
                : finished
                  ? 'Review path'
                  : next
                    ? 'Start learning'
                    : 'See Premium lessons'}{' '}
              <ArrowRight size={17} />
            </Link>
            {next && (
              <Link className={s.quiet} href={pathUrl(featured)}>
                View path <ChevronRight size={16} />
              </Link>
            )}
          </div>
          {done > 0 && (
            <Progress done={done} total={allLessons(featured).length} />
          )}
        </div>
        <div className={s.featureArt}>
          <PathArt id={featured.id} />
        </div>
      </section>
      <div className={s.sectionHead}>
        <h2>Explore paths</h2>
      </div>
      <div className={s.cards}>
        {paths
          .filter((p) => p !== featured)
          .map((path) => {
            const track = progress(path, catalog);
            return (
              <Link
                key={path.id}
                className={s.card}
                href={pathUrl(path)}
                style={palette(path.id)}
              >
                <div className={s.art}>
                  <PathArt id={path.id} />
                </div>
                <div className={s.cardBody}>
                  <div className={s.level}>
                    {path.level}
                    {path.modules.every((unit) => !unit.premium) && (
                      <span>Entirely free</span>
                    )}
                  </div>
                  <h3>
                    {path.title} <ArrowUpRight size={17} aria-hidden />
                  </h3>
                  <p>{path.description}</p>
                  <PathMeta path={path} />
                  {track.done > 0 && <Progress {...track} />}
                </div>
              </Link>
            );
          })}
      </div>
    </>
  );
}

function Modules({ catalog }) {
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');
  const text = search.trim().toLowerCase();
  const modules = catalog.paths.flatMap((path) =>
    path.modules.map((unit) => ({ path, unit })),
  );
  const results = modules.filter(({ path, unit }) => {
    const ai = unit.lessons.some((lesson) => lesson.hasAI);
    if (
      (filter === 'Free' && unit.premium) ||
      (filter === 'Premium' && !unit.premium) ||
      (filter === 'AI labs' && !ai)
    )
      return false;
    return [
      path.title,
      unit.title,
      unit.description,
      ...unit.lessons.map((l) => l.title),
    ]
      .join(' ')
      .toLowerCase()
      .includes(text);
  });
  return (
    <>
      <div className={s.tools}>
        <label className={s.search}>
          <Search size={18} />
          <input
            type="search"
            aria-label="Search modules and lessons"
            placeholder="Search modules and lessons"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </label>
        <div className={s.filters} role="group" aria-label="Filter modules">
          {['All', 'Free', 'Premium', 'AI labs'].map((label) => (
            <button
              key={label}
              aria-pressed={filter === label}
              onClick={() => setFilter(label)}
            >
              {label === 'Premium' && <Crown size={14} />}
              {label === 'AI labs' && <Sparkles size={14} />}
              {label}
            </button>
          ))}
        </div>
      </div>
      <p className={s.resultCount} aria-live="polite">
        {results.length} {results.length === 1 ? 'module' : 'modules'}
      </p>
      {!results.length && (
        <div className={s.notice}>
          <h2>No matching modules</h2>
          <button
            className={s.button}
            onClick={() => {
              setSearch('');
              setFilter('All');
            }}
          >
            Clear search and filters
          </button>
        </div>
      )}
      <div className={s.list}>
        {results.map(({ path, unit }) => {
          const count = unit.lessons.filter((l) =>
            catalog.completed.includes(l.id),
          ).length;
          const match =
            text &&
            unit.lessons.find((l) => l.title.toLowerCase().includes(text));
          return (
            <Link
              className={s.moduleRow}
              key={unit.id}
              href={pathUrl(path) + '?module=' + unit.id}
              style={palette(path.id)}
            >
              <div className={s.thumb}>
                <PathArt id={path.id} />
              </div>
              <div className={s.grow}>
                <div className={s.level}>{path.title}</div>
                <h3>{unit.title}</h3>
                <p>
                  {match
                    ? 'Matching lesson · ' + match.title
                    : unit.description}
                </p>
                <div className={s.meta}>
                  <span>
                    {count ? count + ' of ' : ''}
                    {unit.lessons.length === 1
                      ? '1 lesson'
                      : unit.lessons.length + ' lessons'}
                    {count === unit.lessons.length && <Check size={15} />}
                  </span>
                  <span>{duration(unit.lessons)}</span>
                  {unit.lessons.some((l) => l.hasAI) && <AiLabel />}
                  {unit.lessons.some((l) => l.desktopOnly) && <DesktopLabel />}
                </div>
              </div>
              <Access
                premium={unit.premium}
                locked={unit.premium && !catalog.isPremium}
              />
              <ChevronRight size={18} aria-hidden />
            </Link>
          );
        })}
      </div>
    </>
  );
}

function Community({ guest }) {
  const state = useResource(guest ? null : '/lessons/published');
  if (guest) return <AccountPrompt guest />;
  return (
    <Status state={state}>
      <div className={s.sectionHead}>
        <h2>Community modules</h2>
        <Link href="/create/learn/editor?new=1" className={s.textLink}>
          Create a module <ArrowUpRight size={16} />
        </Link>
      </div>
      {!state.data?.lessons?.length && (
        <p className={s.notice}>
          No community modules have been published yet.
        </p>
      )}
      <div className={s.list}>
        {state.data?.lessons?.map((item) => {
          const current = item.progress?.[0] || {};
          return (
            <Link
              className={s.moduleRow}
              key={item.id}
              href={
                '/learn/' +
                item.id +
                '?page=' +
                ((current.currentPage || 0) + 1)
              }
            >
              <BookOpen className={s.blue} size={24} />
              <div className={s.grow}>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
                <div className={s.meta}>
                  {item.createdBy?.username || item.author || 'CTFGuide'} ·{' '}
                  {current.percentage || 0}% complete
                </div>
              </div>
              <ChevronRight size={18} aria-hidden />
            </Link>
          );
        })}
      </div>
    </Status>
  );
}

export default function ModulesPage() {
  const { query } = useRouter();
  const state = useCatalog();
  const { data, guest } = state;
  const view = ['modules', 'labs', 'community', 'certificates'].includes(
    query.view,
  )
    ? query.view
    : 'paths';
  const lessons = data?.paths.flatMap(allLessons);
  const showCertificates = !guest || view === 'certificates';
  const checkTrial =
    !guest &&
    data?.isPremium === false &&
    ['paths', 'modules', 'labs'].includes(view);
  const { plan, trialEligible } = useProPlan({ enabled: checkTrial });
  const showTrial = checkTrial && plan === 'USER' && trialEligible === true;
  return (
    <Shell
      title={
        view === 'certificates' ? 'My certificates' : 'Learn cybersecurity'
      }
    >
      <div className={s.heading}>
        <div>
          <h1>Learn</h1>
          <p>Practice cybersecurity with guided terminal and desktop labs.</p>
        </div>
        {data && !guest && data.completed.length > 0 && (
          <Progress done={data.completed.length} total={lessons.length} />
        )}
        {guest && data && (
          <Link className={s.button} href="/login">
            Sign in to save progress <ArrowRight size={16} />
          </Link>
        )}
      </div>
      <nav
        className={showCertificates ? s.tabs + ' ' + c.signedTabs : s.tabs}
        aria-label="Learning library"
      >
        {[
          [
            'paths',
            <span key="paths">
              <span className={c.prefix}>Learning </span>paths
            </span>,
          ],
          ['modules', 'Modules'],
          ['labs', 'Labs'],
          ['community', 'Community'],
          ...(showCertificates ? [['certificates', 'Certificates']] : []),
        ].map(([key, label]) => (
          <Link
            key={key}
            href={'/learn/modules' + (key === 'paths' ? '' : '?view=' + key)}
            aria-label={key === 'paths' ? 'Learning paths' : undefined}
            aria-current={view === key ? 'page' : undefined}
            scroll={false}
          >
            {label}
          </Link>
        ))}
      </nav>
      <Status state={state}>
        {view === 'certificates' ? (
          <EarnedCertificates certificates={data?.certificates} guest={guest} />
        ) : view === 'labs' ? (
          <LabLibrary catalog={data} showTrial={showTrial} />
        ) : view === 'community' ? (
          <Community guest={guest} />
        ) : view === 'modules' ? (
          <Modules catalog={data} />
        ) : (
          <Paths catalog={data} />
        )}
        {data &&
          !data.isPremium &&
          (view === 'paths' || view === 'modules') && (
            <div className={s.upgrade}>
              {showTrial ? (
                <Crown size={19} className={s.gold} aria-hidden />
              ) : (
                <LockKeyhole size={19} className={s.gold} aria-hidden />
              )}
              <span>
                {showTrial
                  ? 'Get exclusive desktop labs and run up to three terminals at once. Card required.'
                  : `Start every path for free. Unlock all ${lessons.length} lessons with CTFGuide Premium.`}
              </span>
              <Link
                className={s.textLink}
                href={guest ? '/register' : '/settings/billing'}
              >
                {guest
                  ? 'Get started'
                  : showTrial
                    ? 'Try Pro free for 2 days'
                    : 'View plan'}{' '}
                <ArrowRight size={16} />
              </Link>
            </div>
          )}
      </Status>
    </Shell>
  );
}
