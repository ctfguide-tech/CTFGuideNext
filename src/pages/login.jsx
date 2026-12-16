import { lessonDestination } from '@/utils/lessonReturn';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { useContext, useEffect, useRef, useState } from 'react';
import { startAuthentication, WebAuthnAbortService } from '@simplewebauthn/browser';
import { passkeyError, passkeyRequest, usePasskeySupport } from '@/utils/passkeys';
import { Context } from '@/context';
import { OnboardingFlow } from '@/components/onboarding/OnboardingFlow';
import { AuthField, AuthForm, AuthLayout } from '@/components/auth/AuthLayout';
import { fetchJson, setAuthSession } from '@/utils/request';

export default function Login() {
  const state = useContext(Context);
  const router = useRouter();
  const passkeysSupported = usePasskeySupport();
  const passkeyController = useRef(null);
  const [passkeyMessage, setPasskeyMessage] = useState('');
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [onboarding, setOnboarding] = useState(null);

  useEffect(() => () => {
    if (passkeyController.current) {
      passkeyController.current.abort();
      WebAuthnAbortService.cancelCeremony();
    }
  }, []);

  async function finishSignIn({ token, body }) {
    if (!body?.username || !(await setAuthSession(token))) {
      setError('Could not save your session. Allow cookies and try again.');
      return;
    }
    try {
      localStorage.setItem('username', body.username);
      localStorage.setItem('firstname', body.firstName);
      localStorage.setItem('lastname', body.lastName);
      localStorage.setItem('birthday', body.birthday);
    } catch {
      // A private window can block local storage while accepting the session cookie.
    }
    state.setRole(body.role);
    state.setUsername(body.username);
    state.setProfilePic(body.profileImage);
    state.setAccountType(body.accountType);
    await router.push(router.query.returnTo === 'security'
      ? '/settings/security'
      : lessonDestination(router.query.lesson));
  }

  async function loginWithPasskey() {
    if (busy || passkeyController.current) return;
    const controller = new AbortController();
    passkeyController.current = controller;
    const { signal } = controller;
    setBusy('passkey');
    setPasskeyMessage('');
    setError('');
    try {
      const { options, challengeId } = await passkeyRequest('/login/options', { body: {}, signal });
      if (signal.aborted) return;
      const response = await startAuthentication({ optionsJSON: options });
      const session = await passkeyRequest('/login/verify', { body: { response, challengeId }, signal });
      if (!signal.aborted) await finishSignIn(session);
    } catch (problem) {
      if (!signal.aborted) setPasskeyMessage(passkeyError(problem));
    } finally {
      passkeyController.current = null;
      setBusy('');
    }
  }

  async function login(google) {
    if (busy) return;
    setBusy('account');
    setPasskeyMessage('');
    setError('');
    try {
      const account = google
        ? {
            email: google.email,
            accountType: 'GOOGLE',
            credential: google.credential,
          }
        : { email: email.trim(), accountType: 'EMAIL', password };

      const { ok, status, data } = await fetchJson(
        process.env.NEXT_PUBLIC_API_URL + '/account/login',
        {
          method: 'POST',
          body: JSON.stringify(account),
          headers: { 'Content-Type': 'application/json' },
        },
      );
      if (status === 404 && google) {
        setOnboarding({
          email: account.email,
          googleCredential: google.credential,
        });
        return;
      }
      if (!ok || !data?.success) {
        setError(
          status >= 500
            ? 'Sign-in is temporarily unavailable. Try again later.'
            : data?.message || 'Check your email and password and try again.',
        );
        return;
      }

      await finishSignIn(data);
    } catch {
      setError('Could not sign in. Check your connection and try again.');
    } finally {
      setBusy('');
    }
  }

  if (onboarding) {
    return (
      <OnboardingFlow
        {...onboarding}
        accountType="GOOGLE"
        onChangeAccount={() => setOnboarding(null)}
      />
    );
  }

  return (
    <AuthLayout
      title="Sign in"
      heading="Welcome back"
      intro={
        <>
          {router.query.returnTo === 'security'
            ? 'Sign in again to manage your passkeys.'
            : <>New to CTFGuide? <Link href={lessonDestination(router.query.lesson, '/register')}>Create an account</Link></>}
        </>
      }
      busy={Boolean(busy)}
      passkey={passkeysSupported && {
        onClick: loginWithPasskey,
        pending: busy === 'passkey',
        error: passkeyMessage,
      }}
      google={{
        onSuccess: login,
        onError: (message) => {
          setPasskeyMessage('');
          setError(message || 'Could not sign in with Google. Please try again.');
        },
      }}
    >
      <AuthForm
        onSubmit={(event) => {
          event.preventDefault();
          login();
        }}
        error={error}
        busy={busy === 'account'}
        disabled={busy === 'passkey'}
        submit="Sign in"
        pending="Signing in…"
      >
        <AuthField
          id="login-email"
          name="email"
          label="Email address"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            setError('');
            setPasskeyMessage('');
          }}
        />
        <AuthField
          id="password"
          name="password"
          label="Password"
          type="password"
          action={<Link href="/forgot-password">Forgot password?</Link>}
          autoComplete="current-password"
          placeholder="Enter your password"
          value={password}
          onChange={(event) => {
            setPassword(event.target.value);
            setError('');
            setPasskeyMessage('');
          }}
        />
      </AuthForm>
    </AuthLayout>
  );
}
