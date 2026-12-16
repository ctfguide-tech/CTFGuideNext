import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  Check,
  Link2,
  Linkedin,
  Search,
  ShieldCheck,
} from 'lucide-react';
import {
  certificatePath,
  certificateUrl,
  formatIssueDate,
  linkedinAddUrl,
} from './certificates';
import s from './Learn.module.css';
import c from './EarnedCertificates.module.css';

const library = '/learn/modules?view=certificates';

function CertificateActions({ certificate }) {
  const [copy, setCopy] = useState('idle');
  const fallback = useRef(null);
  useEffect(() => {
    if (copy === 'manual') fallback.current?.select();
    if (copy !== 'copied') return;
    const timer = setTimeout(() => setCopy('idle'), 2400);
    return () => clearTimeout(timer);
  }, [copy]);

  const url = certificateUrl(certificate);
  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url);
      setCopy('copied');
    } catch {
      setCopy('manual');
      fallback.current?.select();
    }
  }

  return (
    <div className={c.tools} role="group" aria-label={certificate.lessonTitle}>
      <div className={c.actions}>
        <Link
          className={c.view}
          href={certificatePath(certificate)}
          prefetch={false}
        >
          View certificate <ArrowUpRight size={15} aria-hidden />
        </Link>
        <a
          href={linkedinAddUrl(certificate)}
          target="_blank"
          rel="noopener noreferrer"
          className={c.linkedin}
        >
          <Linkedin size={15} aria-hidden /> Add to LinkedIn
        </a>
        <button
          type="button"
          onClick={copyLink}
          className={c.copy}
          title="Copy public verification link"
        >
          {copy === 'copied' ? (
            <Check size={15} aria-hidden />
          ) : (
            <Link2 size={16} aria-hidden />
          )}
          <span aria-live="polite">
            {copy === 'copied' ? 'Copied' : 'Copy link'}
          </span>
        </button>
      </div>
      {copy === 'manual' && (
        <label className={c.fallback}>
          Copy this public verification link
          <input
            readOnly
            value={url}
            ref={fallback}
            onFocus={(e) => e.currentTarget.select()}
            onClick={(e) => e.currentTarget.select()}
          />
        </label>
      )}
    </div>
  );
}

function IssueDate({ date }) {
  return <time dateTime={date}>{formatIssueDate(date)}</time>;
}

export function LessonCertificate({ certificate, earned = false }) {
  return (
    <section className={c.reward} aria-label="Lesson certificate">
      <div className={c.summary}>
        <Award className={c.medal} size={36} strokeWidth={1.6} aria-hidden />
        <div>
          <h2>{earned ? 'Certificate earned' : 'Lesson certificate'}</h2>
          <p>
            Issued <IssueDate date={certificate.issuedAt} /> ·{' '}
            <Link href={library}>My certificates</Link>
          </p>
        </div>
      </div>
      <CertificateActions certificate={certificate} />
      <p className={c.note}>
        Anyone with the link can verify this lesson and see your username.
      </p>
    </section>
  );
}

export default function EarnedCertificates({ certificates = [], guest }) {
  const [search, setSearch] = useState('');
  const query = search.trim().toLowerCase();
  const matches = certificates.filter((item) =>
    [item.lessonTitle, item.pathTitle, item.moduleTitle, item.id].some(
      (field) => field?.toLowerCase().includes(query),
    ),
  );
  return (
    <section>
      <div className={s.sectionHead}>
        <h2>My certificates</h2>
        <Link className={s.textLink} href="/learn/certificates">
          <ShieldCheck size={16} aria-hidden /> Verify a certificate
        </Link>
      </div>
      {guest || !certificates.length ? (
        <div className={s.notice + ' ' + c.empty}>
          <Award className={c.medal} size={42} strokeWidth={1.5} aria-hidden />
          <h3>
            {guest
              ? 'Sign in to see your certificates'
              : 'Earn your first certificate'}
          </h3>
          <p className={c.description}>
            Pass the knowledge check in any guided lesson to earn a certificate
            you can share on LinkedIn.
          </p>
          <Link
            className={s.primary}
            href={guest ? '/login' : '/learn/modules'}
          >
            {guest ? 'Sign in' : 'Explore learning paths'}{' '}
            <ArrowRight size={16} aria-hidden />
          </Link>
        </div>
      ) : (
        <>
          <div className={s.tools}>
            <label className={s.search}>
              <Search size={17} aria-hidden />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Search certificates by lesson, path, module or ID"
                placeholder="Search by lesson, path or ID"
              />
            </label>
            <p className={c.note} aria-live="polite">
              {matches.length}{' '}
              {matches.length === 1 ? 'certificate' : 'certificates'}
              {matches.length > 1 && ' · Newest first'}
            </p>
          </div>
          {!matches.length ? (
            <div className={s.notice}>
              <h3>No matching certificates</h3>
              <button
                type="button"
                className={s.button}
                onClick={() => setSearch('')}
              >
                Clear search
              </button>
            </div>
          ) : (
            <ul className={c.list}>
              {matches.map((certificate) => (
                <li key={certificate.id} className={c.record}>
                  <div className={c.summary}>
                    <Award
                      className={c.medal}
                      size={34}
                      strokeWidth={1.6}
                      aria-hidden
                    />
                    <div>
                      <p>
                        {certificate.pathTitle} ·{' '}
                        <IssueDate date={certificate.issuedAt} />
                      </p>
                      <h3>{certificate.lessonTitle}</h3>
                      <code>{certificate.id}</code>
                    </div>
                  </div>
                  <CertificateActions certificate={certificate} />
                </li>
              ))}
            </ul>
          )}
          <p className={c.note}>
            Anyone with a certificate link can verify the lesson and see your
            username.
          </p>
        </>
      )}
    </section>
  );
}
