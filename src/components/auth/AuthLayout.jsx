import Head from 'next/head';
import Link from 'next/link';
import { useState } from 'react';
import { useGoogleLogin, useGoogleOAuth } from '@react-oauth/google';
import {
  ArrowRight,
  Eye,
  EyeOff,
  Fingerprint,
  LoaderCircle,
  LockKeyhole,
  Mail,
} from 'lucide-react';
import { Logo } from '@/components/Logo';
import { Footer } from '@/components/Footer';
import styles from './AuthLayout.module.css';

export function AuthLayout({ title, heading, intro, children, google, passkey, busy }) {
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
              {google && <SignInOptions {...google} passkey={passkey} busy={busy} />}
            </div>
          </main>
          <Footer />
        </div>
        <div className={styles.scene} aria-hidden="true" />
      </div>
    </>
  );
}

function SignInOptions({ onSuccess, onError, passkey, busy }) {
  const { clientId, scriptLoadedSuccessfully } = useGoogleOAuth();
  const [pending, setPending] = useState(false);

  function fail(message) {
    setPending(false);
    onError(message);
  }

  const openGoogle = useGoogleLogin({
    overrideScope: true,
    scope: 'openid email',
    include_granted_scopes: false,
    prompt: 'select_account',
    onNonOAuthError: ({ type }) => {
      if (type === 'popup_closed') setPending(false);
      else fail('Allow pop-ups for CTFGuide and try Google again.');
    },
    onError: () => fail(),
    onSuccess: async ({ access_token: accessToken }) => {
      try {
        if (!accessToken) return fail();
        const result = await fetch(
          'https://openidconnect.googleapis.com/v1/userinfo',
          {
            headers: { Authorization: `Bearer ${accessToken}` },
            signal: AbortSignal.timeout(10000),
          },
        );
        if (!result.ok) return fail();
        const { email, email_verified } = await result.json();
        if (!email || !email_verified) return fail();
        // The API verifies the token and account independently before creating a session.
        await onSuccess({ email, credential: { accessToken } });
      } catch {
        onError();
      } finally {
        setPending(false);
      }
    },
  });

  const showGoogle = clientId && scriptLoadedSuccessfully;
  if (!showGoogle && !passkey) return null;

  return (
    <>
      <div className={styles.divider}>or</div>
      <div className={styles.options}>
        {showGoogle && (
          <button
            type="button"
            data-google-button
            className={styles.option}
            disabled={busy || pending}
            aria-busy={pending}
            onClick={() => {
              setPending(true);
              try {
                openGoogle();
              } catch {
                fail();
              }
            }}
          >
            {pending ? (
              <LoaderCircle
                className={styles.spinner}
                size={19}
                aria-hidden="true"
              />
            ) : (
              <GoogleMark />
            )}
            Continue with Google
          </button>
        )}
        {passkey && (
          <button
            type="button"
            data-passkey-button
            className={styles.option}
            disabled={busy || pending}
            aria-busy={passkey.pending}
            onClick={passkey.onClick}
          >
            {passkey.pending
              ? <LoaderCircle size={19} className={styles.spinner} aria-hidden />
              : <Fingerprint size={20} aria-hidden />}
            {passkey.pending ? 'Checking passkey…' : 'Sign in with a passkey'}
          </button>
        )}
        {passkey?.error && <p role="alert" className={styles.error}>{passkey.error}</p>}
      </div>
    </>
  );
}

function GoogleMark() {
  return (
    <svg width="19" height="19" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.05 5.05 0 0 1-2.2 3.32v2.76h3.57c2.09-1.92 3.27-4.75 3.27-8.09Z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.76c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23Z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.11a6.6 6.6 0 0 1 0-4.22V7.05H2.18a11 11 0 0 0 0 9.9Z"
      />
      <path
        fill="#EA4335"
        d="M12 5.36c1.62 0 3.06.56 4.2 1.64l3.15-3.15A10.55 10.55 0 0 0 12 1a11 11 0 0 0-9.82 6.05l3.66 2.84C6.71 7.29 9.14 5.36 12 5.36Z"
      />
    </svg>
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

export function AuthForm({ onSubmit, error, busy, disabled, submit, pending, children }) {
  return (
    <form className={styles.form} onSubmit={onSubmit} aria-busy={busy}>
      {children}
      {error && (
        <p role="alert" className={styles.error}>
          {error}
        </p>
      )}
      <button className={styles.submit} type="submit" disabled={busy || disabled}>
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
