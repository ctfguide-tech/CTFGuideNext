import { useEffect, useRef, useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronRight,
  Copy,
  Download,
  Link2,
  Linkedin,
  Search,
  Share2,
  ShieldCheck,
  ShieldQuestion,
} from 'lucide-react';
import { Logo } from '@/components/Logo';
import {
  certificateFile,
  certificateUrl,
  formatIssueDate,
  linkedinAddUrl,
  parseVerification,
  previewUrl,
} from './certificates';
import s from './CertificatePage.module.css';

function Lookup({ status }) {
  const [value, setValue] = useState('');
  const [error, setError] = useState('');
  const router = useRouter();
  function verify(event) {
    event.preventDefault();
    const id = parseVerification(value);
    if (!id) {
      setError(
        'Enter the full CG- certificate ID or a CTFGuide verification link.',
      );
      return;
    }
    router.push('/learn/certificates/' + id);
  }
  return (
    <section className={s.lookup}>
      {status === 404 ? (
        <ShieldQuestion size={38} />
      ) : (
        <ShieldCheck size={38} />
      )}
      <h1>
        {status === 404
          ? 'Certificate not found'
          : status === 503
            ? 'Verification unavailable'
            : 'Verify a certificate'}
      </h1>
      {status === 503 ? (
        <>
          <p>
            We couldn’t reach the certificate records. Please try again in a
            moment.
          </p>
          <button className={s.primary} onClick={() => router.reload()}>
            Try again
          </button>
        </>
      ) : (
        <>
          <p>
            {status === 404
              ? 'We couldn’t match that ID to an active CTFGuide certificate. Check the ID and try again.'
              : 'Confirm a lesson completion with the ID beneath the learner’s name or paste their verification link. No sign-in required.'}
          </p>
          <form onSubmit={verify}>
            <label htmlFor="verify">Certificate ID or link</label>
            <input
              id="verify"
              autoComplete="off"
              placeholder="CG-…"
              value={value}
              onChange={(event) => {
                setValue(event.target.value);
                setError('');
              }}
            />
            {error && (
              <div className={s.error} role="alert">
                {error}
              </div>
            )}
            <button className={s.primary} type="submit">
              <Search size={17} /> Verify certificate
            </button>
          </form>
        </>
      )}
    </section>
  );
}

function CopyValue({ text, label, children }) {
  const [copied, setCopied] = useState(false);
  const [fallback, setFallback] = useState(false);
  const input = useRef(null);
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2500);
    return () => clearTimeout(timer);
  }, [copied]);
  useEffect(() => {
    if (fallback) input.current?.select();
  }, [fallback]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      setFallback(true);
      input.current?.select();
    }
  }
  return (
    <>
      <button
        type="button"
        onClick={copy}
        aria-label={copied ? 'Copied' : label}
        title={label}
      >
        {copied ? <Check size={16} /> : children || <Copy size={16} />}
        <span className={children ? undefined : 'sr-only'} aria-live="polite">
          {copied ? 'Copied' : label}
        </span>
      </button>
      {fallback && (
        <input
          className={s.fallback}
          ref={input}
          aria-label={label}
          value={text}
          readOnly
          onFocus={(e) => e.target.select()}
        />
      )}
    </>
  );
}

function Verified({ certificate }) {
  const {
    id,
    lessonTitle,
    username,
    issuedAt,
    pathTitle,
    pathId,
    moduleTitle,
  } = certificate;
  const url = certificateUrl(certificate);
  const [native, setNative] = useState(false);
  useEffect(() => setNative(typeof navigator.share === 'function'), []);
  const shareText =
    'I completed “' +
    lessonTitle +
    '” on CTFGuide’s ' +
    pathTitle +
    ' learning path.';
  const post =
    'https://www.linkedin.com/sharing/share-offsite/?' +
    new URLSearchParams({ url });
  const tweet =
    'https://twitter.com/intent/tweet?' +
    new URLSearchParams({ url, text: shareText });
  async function share() {
    try {
      await navigator.share({ title: lessonTitle, text: shareText, url });
    } catch (error) {
      if (error.name !== 'AbortError') setNative(false);
    }
  }
  return (
    <div className={s.layout}>
      <div>
        <div className={s.status}>
          <ShieldCheck size={18} /> Verified by CTFGuide
        </div>
        <h1>{lessonTitle}</h1>
        <p className={s.description}>
          Awarded to <b>@{username}</b> on{' '}
          <time dateTime={issuedAt}>{formatIssueDate(issuedAt)}</time>
        </p>
        <a
          className={s.paper}
          href={certificateFile(certificate, 'image')}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Open full-size certificate"
        >
          {/* The image route verifies the ID on every request. Avoid the Next image cache. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            width="1200"
            height="800"
            alt={
              'Certificate of completion for ' +
              lessonTitle +
              ' awarded to @' +
              username
            }
            src={certificateFile(certificate, 'image')}
          />
        </a>
        <div className={s.caption}>
          <span>Certificate ID</span>
          <div>
            <code>{id}</code>
            <CopyValue text={id} label="Copy certificate ID" />
          </div>
        </div>
      </div>
      <aside className={s.details}>
        <h2>Share this certificate</h2>
        <p>Anyone with the link can verify this record without signing in.</p>
        <a
          className={s.primary}
          target="_blank"
          rel="noopener noreferrer"
          href={linkedinAddUrl(certificate)}
        >
          <Linkedin size={17} /> Add to LinkedIn <ArrowUpRight size={16} />
        </a>
        <a
          className={s.download}
          href={certificateFile(certificate, 'pdf')}
          download
        >
          <Download size={17} /> Download PDF
        </a>
        <div className={s.social}>
          <CopyValue text={url} label="Copy link">
            <Link2 size={17} />
          </CopyValue>
          <a
            href={post}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Share a post on LinkedIn"
            title="Post on LinkedIn"
          >
            <Linkedin size={17} />
          </a>
          <a
            href={tweet}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Share on X"
            title="Share on X"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M18.9 2H22l-7.43 8.49L23.31 22h-6.85l-5.37-7.03L4.94 22H1.83l7.8-8.92L1.25 2h7.02l4.86 6.43L18.9 2Zm-1.2 18h1.91L7.22 3.9H5.17L17.7 20Z" />
            </svg>
          </a>
          {native && (
            <button
              type="button"
              aria-label="More sharing options"
              title="Share"
              onClick={share}
            >
              <Share2 size={17} />
            </button>
          )}
        </div>
        <hr />
        <h2>About this credential</h2>
        <p>
          CTFGuide confirms that <b>@{username}</b> passed the knowledge check
          for this lesson.
        </p>
        <dl>
          <dt>Learning path</dt>
          <dd>
            <Link href={'/learn/paths/' + pathId}>
              {pathTitle} <ArrowRight size={14} />
            </Link>
          </dd>
          <dt>Module</dt>
          <dd>{moduleTitle}</dd>
          <dt>Issuer</dt>
          <dd>CTFGuide</dd>
        </dl>
      </aside>
    </div>
  );
}

export default function CertificatePage({ status, certificate }) {
  const title = certificate
    ? certificate.lessonTitle +
      ' · @' +
      certificate.username +
      ' | CTFGuide certificate'
    : 'Verify a certificate | CTFGuide';
  const description = certificate
    ? 'CTFGuide confirms that @' +
      certificate.username +
      ' completed “' +
      certificate.lessonTitle +
      '” on ' +
      formatIssueDate(certificate.issuedAt) +
      '.'
    : 'Look up a CTFGuide lesson certificate by its ID.';
  return (
    <div className={s.page}>
      <Head>
        <title>{title}</title>
        <meta name="description" content={description} />
        <meta name="robots" content="noindex, noarchive" />
        <meta name="referrer" content="no-referrer" />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
        <meta property="og:site_name" content="CTFGuide" />
        <meta property="og:type" content="website" />
        {certificate && (
          <>
            <link rel="canonical" href={certificateUrl(certificate)} />
            <meta property="og:url" content={certificateUrl(certificate)} />
            <meta property="og:image" content={previewUrl(certificate)} />
            <meta property="og:image:width" content="1200" />
            <meta property="og:image:height" content="630" />
            <meta property="og:image:alt" content={description} />
            <meta name="twitter:card" content="summary_large_image" />
          </>
        )}
      </Head>
      <header>
        <nav>
          <Link href="/" className={s.brand}>
            <Logo />
          </Link>
          <Link href={certificate ? '/learn/certificates' : '/learn/modules'}>
            {certificate ? 'Verify another certificate' : 'Explore lessons'}{' '}
            <ChevronRight size={16} />
          </Link>
        </nav>
      </header>
      <main>
        {certificate ? (
          <Verified certificate={certificate} />
        ) : (
          <Lookup status={status} />
        )}
      </main>
    </div>
  );
}
