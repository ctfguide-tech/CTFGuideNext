import Head from 'next/head';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { GoogleLogin, useGoogleOAuth } from '@react-oauth/google';
import {
  ArrowRight,
  Eye,
  EyeOff,
  LoaderCircle,
  LockKeyhole,
  Mail,
} from 'lucide-react';
import { Logo } from '@/components/Logo';
import { Footer } from '@/components/Footer';
import styles from './AuthLayout.module.css';

export function AuthLayout({ title, heading, intro, children, google, busy }) {
  return (
    <>
      <Head>
        <title>{`${title} | CTFGuide`}</title>
        <meta name="theme-color" content="#101217" />
      </Head>
      <div className={styles.page}>
        <div className={styles.column}>
          <header className={styles.header}>
            <Link href="/" aria-label="CTFGuide home">
              <Logo />
            </Link>
          </header>
          <main className={styles.main}>
            <div className={styles.content}>
              <h1>{heading}</h1>
              <p className={styles.intro}>{intro}</p>
              {children}
              {google && <GoogleOption {...google} busy={busy} />}
            </div>
          </main>
          <Footer />
        </div>
        <div className={styles.scene} aria-hidden="true" />
      </div>
    </>
  );
}

// The Google Identity Services iframe expects a width in pixels (maximum 400).
function GoogleOption({ onSuccess, onError, busy }) {
  const { clientId, scriptLoadedSuccessfully } = useGoogleOAuth();
  const box = useRef(null);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    if (!box.current) return;
    const observer = new ResizeObserver(([entry]) => {
      setWidth(Math.min(400, Math.floor(entry.contentRect.width)));
    });
    observer.observe(box.current);
    return () => observer.disconnect();
  }, []);

  if (!clientId) return null;
  return (
    <div ref={box} className={styles.google} inert={busy ? '' : undefined}>
      {scriptLoadedSuccessfully && width > 0 && (
        <>
          <div className={styles.divider}>or</div>
          <div className={styles.googleButton} data-google-button>
            <GoogleLogin
              theme="filled_black"
              shape="pill"
              logo_alignment="center"
              width={String(width)}
              onSuccess={onSuccess}
              onError={onError}
              text="continue_with"
            />
          </div>
        </>
      )}
    </div>
  );
}

export function AuthField({ label, action, id, type, ...input }) {
  const [visible, setVisible] = useState(false);
  const password = type === 'password';
  const Icon = password ? LockKeyhole : Mail;
  const Toggle = visible ? EyeOff : Eye;
  return (
    <div>
      <div className={styles.label}>
        <label htmlFor={id}>{label}</label>
        {action}
      </div>
      <div className={styles.field}>
        <Icon size={18} strokeWidth={1.7} aria-hidden="true" />
        <input
          id={id}
          type={password && visible ? 'text' : type}
          required
          {...input}
        />
        {password && (
          <button
            type="button"
            aria-label={`${visible ? 'Hide' : 'Show'} ${label.toLowerCase()}`}
            aria-controls={id}
            onClick={() => setVisible(!visible)}
          >
            <Toggle size={18} strokeWidth={1.7} aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
}

export function AuthForm({ onSubmit, error, busy, submit, pending, children }) {
  return (
    <form className={styles.form} onSubmit={onSubmit} aria-busy={busy}>
      {children}
      {error && (
        <p role="alert" className={styles.error}>
          {error}
        </p>
      )}
      <button className={styles.submit} type="submit" disabled={busy}>
        {busy ? pending : submit}
        {busy ? (
          <LoaderCircle
            className={styles.spinner}
            size={18}
            aria-hidden="true"
          />
        ) : (
          <ArrowRight size={18} aria-hidden="true" />
        )}
      </button>
    </form>
  );
}
