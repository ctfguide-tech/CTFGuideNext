import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  Check,
  Circle,
  CircleCheck,
  LockKeyhole,
  ChevronRight,
} from 'lucide-react';
import {
  Access,
  AiLabel,
  DesktopLabel,
  Breadcrumb,
  PathMeta,
  Progress,
  Shell,
  Status,
} from '@/components/learn/academy/Shared';
import {
  duration,
  lessonUrl,
  progress,
  useCatalog,
} from '@/components/learn/academy/learning';
import PathArt, { palette } from '@/components/learn/academy/PathArt';
import s from '@/components/learn/academy/Learn.module.css';

function OutlineUnit({ unit, catalog, index, initial, focus }) {
  const [open, setOpen] = useState(initial);
  const container = useRef(null);
  const locked = unit.premium && !catalog.isPremium;
  const complete = unit.lessons.every((item) =>
    catalog.completed.includes(item.id),
  );
  useEffect(() => {
    if (focus) container.current.scrollIntoView({ block: 'start' });
  }, [focus]);
  return (
    <section className={s.unit} ref={container}>
      <h3>
        <button
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          aria-controls={unit.id}
          className={s.unitHead}
        >
          <span className={complete ? s.doneNumber : s.number}>
            {complete ? (
              <Check size={18} />
            ) : (
              String(index + 1).padStart(2, '0')
            )}
          </span>
          <span className={s.grow}>
            <b>{unit.title}</b>
            <small>
              {unit.lessons.length === 1
                ? '1 lesson'
                : unit.lessons.length + ' lessons'}{' '}
              · {duration(unit.lessons)}
              {unit.lessons.some((item) => item.desktopOnly) &&
                ' · Desktop lab'}
            </small>
          </span>
          <Access premium={unit.premium} locked={locked} />
          <ChevronDown
            aria-hidden
            className={open ? s.rotated : ''}
            size={18}
          />
        </button>
      </h3>
      <div hidden={!open} id={unit.id}>
        <p>{unit.description}</p>
        {unit.lessons.map((item) => {
          const done = catalog.completed.includes(item.id);
          const Icon = locked ? LockKeyhole : done ? CircleCheck : Circle;
          return (
            <Link key={item.id} href={lessonUrl(item)} className={s.lessonRow}>
              <Icon
                size={16}
                aria-label={
                  locked
                    ? 'Premium required'
                    : done
                      ? 'Completed'
                      : 'Not completed'
                }
                className={locked ? s.gold : done ? s.green : ''}
              />
              <span className={s.grow}>{item.title}</span>
              {item.hasAI && <AiLabel />}
              {item.desktopOnly && <DesktopLabel />}
              <small>{item.minutes} min</small>
              <ChevronRight size={15} aria-hidden />
            </Link>
          );
        })}
      </div>
    </section>
  );
}

function Syllabus({ path, catalog, focus }) {
  const { done, total, next, finished } = progress(path, catalog);
  const current =
    path.modules.find((unit) => unit.id === focus) ||
    path.modules.find((unit) => unit.lessons.some((l) => l.id === next?.id)) ||
    path.modules[0];
  const first = path.modules[0].lessons[0];
  const free = path.modules
    .filter((item) => !item.premium)
    .flatMap((item) => item.lessons).length;
  return (
    <>
      <Breadcrumb current={path.title} />
      <div className={s.pathHeader} style={palette(path.id)}>
        <div>
          <div className={s.eyebrow}>{path.level} path</div>
          <h1>{path.title}</h1>
          <p>{path.description}</p>
          <PathMeta path={path} terminalLabs />
        </div>
        <div className={s.pathArt}>
          <PathArt id={path.id} />
        </div>
      </div>
      <div className={s.syllabus}>
        <section>
          <div className={s.sectionHead}>
            <h2>Path outline</h2>
          </div>
          {path.modules.map((unit, index) => (
            <OutlineUnit
              key={unit.id}
              unit={unit}
              index={index}
              initial={unit === current}
              focus={focus === unit.id}
              catalog={catalog}
            />
          ))}
        </section>
        <aside className={s.summary}>
          <h2>{finished ? 'Path complete' : 'Your progress'}</h2>
          <Progress done={done} total={total} />
          {next ? (
            <>
              <p>{done ? 'Up next' : 'First lesson'}</p>
              <b>{next.title}</b>
              <Link href={lessonUrl(next)} className={s.primary}>
                {done ? 'Continue path' : 'Start path'} <ArrowRight size={16} />
              </Link>
            </>
          ) : finished ? (
            <Link href={lessonUrl(first)} className={s.button}>
              Review lessons
            </Link>
          ) : (
            <Link className={s.primary} href="/settings/billing">
              Unlock the rest <LockKeyhole size={16} />
            </Link>
          )}
          <div className={s.note}>
            {free === total
              ? 'Every lesson in this path is free.'
              : catalog.isPremium
                ? 'Your plan includes every lesson.'
                : free + ' free lessons · ' + (total - free) + ' Premium'}
          </div>
        </aside>
      </div>
    </>
  );
}

export default function PathPage() {
  const { query } = useRouter();
  const state = useCatalog();
  const path = state.data?.paths.find((path) => path.id === query.pathId);
  return (
    <Shell title={path?.title}>
      <Status state={state}>
        {path ? (
          <Syllabus
            key={path.id + query.module}
            path={path}
            catalog={state.data}
            focus={query.module}
          />
        ) : (
          <div className={s.notice}>
            <h1>Path not found</h1>
            <Link className={s.button} href="/learn/modules">
              <ArrowLeft size={16} />
              All paths
            </Link>
          </div>
        )}
      </Status>
    </Shell>
  );
}
