import Head from 'next/head';
import Link from 'next/link';
import { useContext } from 'react';
import {
  ArrowRight,
  ChevronRight,
  Clock3,
  Layers3,
  LockKeyhole,
  Sparkles,
  Crown,
  BookOpen,
  CircleCheck,
  SquareTerminal,
  Monitor,
} from 'lucide-react';
import { Context } from '@/context';
import { useProPlan } from '@/utils/useProPlan';
import { StandardNav } from '@/components/StandardNav';
import { Footer } from '@/components/Footer';
import { allLessons, duration, pathUrl } from './learning';
import s from './Learn.module.css';

export function Shell({ title, children }) {
  const { username } = useContext(Context);
  return (
    <div className={s.shell}>
      <Head>
        <title>{(title || 'Learn') + ' | CTFGuide'}</title>
      </Head>
      <StandardNav guestAllowed={!username} />
      <main className={s.main}>{children}</main>
      <Footer />
    </div>
  );
}

export function Status({ state, children }) {
  if (state.error)
    return (
      <div role="alert" className={s.notice}>
        <h2>
          {state.error === 404
            ? 'We couldn’t find that lesson.'
            : 'We couldn’t load this right now.'}
        </h2>
        <button className={s.button} onClick={state.reload}>
          Try again
        </button>
        <Link href="/learn/modules" className={s.textLink}>
          All learning paths
        </Link>
      </div>
    );
  if (!state.data)
    return (
      <div role="status" className={s.loading}>
        Loading lessons…
      </div>
    );
  return children;
}

export function Breadcrumb({ path, current }) {
  return (
    <nav aria-label="Breadcrumb" className={s.breadcrumb}>
      <Link href="/learn/modules">Learn</Link>
      <ChevronRight size={15} aria-hidden />
      {path && (
        <>
          <Link href={pathUrl(path)}>{path.title}</Link>
          <ChevronRight size={15} aria-hidden />
        </>
      )}
      <span aria-current="page">{current}</span>
    </nav>
  );
}

export function PathMeta({ path, terminalLabs = false }) {
  const lessons = allLessons(path);
  return (
    <div className={s.meta}>
      <span>
        <Layers3 />
        {path.modules.length} modules
      </span>
      <span>
        <BookOpen />
        {lessons.length} lessons
      </span>
      <span>
        <Clock3 />
        {duration(lessons)}
      </span>
      {terminalLabs && (
        <span>
          <SquareTerminal /> Terminal labs
        </span>
      )}
    </div>
  );
}

export function Access({ premium, locked }) {
  const Icon = locked ? LockKeyhole : Crown;
  return premium ? (
    <span className={s.premium}>
      <Icon size={13} aria-hidden />
      Premium
    </span>
  ) : (
    <span className={s.free}>Free</span>
  );
}

export function DesktopLabel() {
  return (
    <span className={s.desktopLabel}>
      <Monitor size={14} aria-hidden /> Desktop lab
    </span>
  );
}

export function AiLabel() {
  return (
    <span className={s.aiLabel}>
      <Sparkles size={13} aria-hidden />
      AI lab
    </span>
  );
}

export function Progress({ done, total }) {
  return (
    <div className={s.progress}>
      <div>
        <span>
          {done === total ? (
            <>
              <CircleCheck size={16} /> Complete
            </>
          ) : (
            done + ' of ' + total + ' lessons'
          )}
        </span>
        <b>{Math.round((done / total) * 100)}%</b>
      </div>
      <progress aria-label="Lessons completed" value={done} max={total} />
    </div>
  );
}

export function AccountPrompt({ id, premium = false, guest }) {
  const query = id ? '?lesson=' + encodeURIComponent(id) : '';
  const { plan, trialEligible } = useProPlan({ enabled: premium && !guest });
  const showTrial =
    premium && !guest && plan === 'USER' && trialEligible === true;
  return (
    <div className={s.prompt}>
      {premium ? (
        <Crown size={26} className={s.gold} />
      ) : (
        <BookOpen size={26} className={s.blue} />
      )}
      <h2>
        {showTrial
          ? 'Try CTFGuide Pro free for 2 days'
          : premium
            ? 'Unlock this lesson with CTFGuide Premium'
            : 'Start learning for free'}
      </h2>
      <p>
        {showTrial
          ? 'Unlock this lesson, explore exclusive desktop labs and keep up to three terminals running at once.'
          : premium
            ? 'Premium lessons and unlimited AI exercises are included with CTFGuide Pro. Your progress stays saved if you switch plans.'
            : 'Create a free account to open lessons, try the exercises and pick up where you left off.'}
      </p>
      {guest ? (
        <div className={s.actions}>
          <Link className={s.primary} href={'/register' + query}>
            Create an account <ArrowRight size={16} />
          </Link>
          <Link className={s.button} href={'/login' + query}>
            Sign in
          </Link>
        </div>
      ) : showTrial ? (
        <>
          <Link className={s.primary} href={'/settings/billing' + query}>
            Review free trial <ArrowRight size={16} aria-hidden />
          </Link>
          <div className={s.fine}>
            Card required. Pro renews automatically unless you cancel before the
            trial ends.
          </div>
        </>
      ) : (
        <Link className={s.primary} href={'/settings/billing' + query}>
          View Premium plan <ArrowRight size={16} />
        </Link>
      )}
    </div>
  );
}
