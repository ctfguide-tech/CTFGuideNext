import Link from 'next/link';
import {
  ArrowRight,
  ChevronRight,
  CircleCheck,
  Database,
  FileImage,
  Radio,
  Gamepad2,
  LockKeyhole,
} from 'lucide-react';
import { Access } from '../academy/Shared';
import { allLessons, lessonUrl } from '../academy/learning';
import { Piece, Banner } from './Board';
import s from './Arena.module.css';

const tools = {
  'sqlite-timeline': [Database, 'DB Browser for SQLite'],
  'exiftool-metadata': [FileImage, 'ExifTool'],
  'wireshark-http': [Radio, 'Wireshark'],
  'wireshark-dns': [Radio, 'Wireshark'],
};
export default function LabLibrary({ catalog }) {
  const labs = catalog.paths.flatMap(allLessons).filter((l) => l.desktopOnly);
  return (
    <>
      <section className={s.promo}>
        <div>
          <div className={s.tag}>
            <Gamepad2 size={17} /> Red vs. Blue{' '}
            <Access premium locked={!catalog.isPremium} />
          </div>
          <h2>Flag Run</h2>
          <p>
            A 60-second chase through a virtual server room. Race the Blue bot
            for two flags or invite a friend to defend the floor.
          </p>
          <Link className={s.primary} href="/learn/arena">
            Enter arena <ArrowRight size={16} />
          </Link>
        </div>
        <div className={s.duo} aria-hidden="true">
          <Piece />
          <Banner />
          <Piece blue />
        </div>
      </section>
      <div className={s.libraryHead}>
        <h2>Desktop labs</h2>
        <p>
          Open the app in your browser, examine the evidence and earn a
          certificate for each case.
        </p>
      </div>
      <div className={s.cases}>
        {labs.map((lab) => {
          const [Icon, name] = tools[lab.id] || [Radio, 'Desktop'];
          return (
            <Link key={lab.id} href={lessonUrl(lab)}>
              <span className={s.toolIcon}>
                <Icon size={21} />
              </span>
              <div>
                <small>
                  {name} · {lab.minutes} min
                </small>
                <h3>{lab.title}</h3>
              </div>
              {catalog.completed.includes(lab.id) ? (
                <CircleCheck color="#73e6bc" size={19} aria-label="Completed" />
              ) : !catalog.isPremium ? (
                <LockKeyhole
                  color="#e7bd7f"
                  size={17}
                  aria-label="Requires Pro"
                />
              ) : (
                <ChevronRight size={19} />
              )}
            </Link>
          );
        })}
      </div>
    </>
  );
}
