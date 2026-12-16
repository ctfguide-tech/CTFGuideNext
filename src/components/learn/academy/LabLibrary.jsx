import Link from 'next/link';
import {
  ArrowRight,
  ChevronRight,
  CircleCheck,
  Database,
  FileImage,
  Radio,
  LockKeyhole,
  ShieldCheck,
} from 'lucide-react';
import { Access } from './Shared';
import { allLessons, lessonUrl } from './learning';
import learn from './Learn.module.css';
import s from './LabLibrary.module.css';

const tools = {
  'sqlite-timeline': [Database, 'DB Browser for SQLite'],
  'exiftool-metadata': [FileImage, 'ExifTool'],
  'wireshark-http': [Radio, 'Wireshark'],
  'wireshark-dns': [Radio, 'Wireshark'],
};

function LiveCase({ lab, completed }) {
  return (
    <Link href={lessonUrl(lab)} className={s.live}>
      <div>
        <div className={s.kicker}>
          <ShieldCheck size={17} aria-hidden />
          Blue team · Live incident response · {lab.minutes} min
        </div>
        <h3>{lab.title}</h3>
        <p>
          Two devices share one account. Use the live access log to cut off the
          missing tablet and prove the library desk can still serve readers.
        </p>
        <span className={s.enter}>
          {completed && <CircleCheck size={16} aria-hidden />}
          {completed ? 'Revisit lab' : 'View lab'}{' '}
          <ArrowRight size={16} aria-hidden />
        </span>
      </div>
      <div className={s.sample} aria-hidden>
        <span>Sample access log</span>
        {[
          ['09:41:02', 'mira', 'K-17', '/inventory'],
          ['09:41:04', 'dev', 'WS-08', '/loans'],
          ['09:41:06', 'mira', 'WS-04', '/inventory'],
          ['09:41:07', 'jo', 'K-22', '/catalog'],
        ].map(([time, user, device, path]) => (
          <div key={time}>
            <time>{time}</time>
            <span>{user}</span>
            <span>{device}</span>
            <span>{path}</span>
            <b>200</b>
          </div>
        ))}
      </div>
    </Link>
  );
}
export default function LabLibrary({ catalog, showTrial }) {
  const labs = catalog.paths.flatMap(allLessons).filter((l) => l.desktopOnly);
  const live = labs.find((lab) => lab.id === 'live-containment');
  return (
    <section aria-labelledby="desktop-labs">
      <header className={s.libraryHead}>
        <div>
          <div className={s.title}>
            <h2 id="desktop-labs">Desktop labs</h2>
            <Access premium locked={!catalog.isPremium} />
          </div>
          <p>
            {showTrial
              ? 'Access exclusive labs and keep up to three terminal sessions running at once.'
              : 'Examine evidence in a streamed desktop, then verify your findings to earn a certificate for each case.'}
          </p>
        </div>
        {showTrial && (
          <div className={s.offer}>
            <Link className={learn.primary} href="/settings/billing">
              Try Pro free for 2 days <ArrowRight size={16} aria-hidden />
            </Link>
            <small>Card required · Auto-renews</small>
          </div>
        )}
      </header>
      {live && (
        <LiveCase lab={live} completed={catalog.completed.includes(live.id)} />
      )}
      <div className={s.cases}>
        {labs
          .filter((lab) => lab !== live)
          .map((lab) => {
            const [Icon, name] = tools[lab.id] || [Radio, 'Desktop'];
            return (
              <Link key={lab.id} href={lessonUrl(lab)}>
                <span className={s.toolIcon}>
                  <Icon size={21} aria-hidden />
                </span>
                <div>
                  <small>
                    {name} · {lab.minutes} min
                  </small>
                  <h3>{lab.title}</h3>
                </div>
                {catalog.completed.includes(lab.id) ? (
                  <CircleCheck
                    color="#73e6bc"
                    size={19}
                    aria-label="Completed"
                  />
                ) : !catalog.isPremium ? (
                  <LockKeyhole
                    color="#e7bd7f"
                    size={17}
                    aria-label="Requires Pro"
                  />
                ) : (
                  <ChevronRight size={19} aria-hidden />
                )}
              </Link>
            );
          })}
      </div>
    </section>
  );
}
