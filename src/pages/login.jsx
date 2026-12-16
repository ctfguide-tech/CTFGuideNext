import Head from 'next/head';
import Link from 'next/link';
import router from 'next/router';
import { useContext, useState } from 'react';
import { jwtDecode } from 'jwt-decode';
import { Context } from '@/context';
import { OnboardingFlow } from '@/components/onboarding/OnboardingFlow';
import { AuthField, AuthForm, AuthLayout } from '@/components/auth/AuthLayout';
import { fetchJson, setAuthSession } from '@/utils/request';

export default function Login() {
  const state = useContext(Context);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [onboarding, setOnboarding] = useState(null);

  async function login(credential) {
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      const account = credential
        ? {
            email: jwtDecode(credential).email,
            accountType: 'GOOGLE',
            credential,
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
      if (status === 404 && credential) {
        setOnboarding({ email: account.email, googleCredential: credential });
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

      const { token, body } = data;
      if (!(await setAuthSession(token))) {
        setError('Could not save your session. Allow cookies and try again.');
        return;
      }
      localStorage.setItem('username', body.username);
      localStorage.setItem('firstname', body.firstName);
      localStorage.setItem('lastname', body.lastName);
      localStorage.setItem('birthday', body.birthday);
      state.setRole(body.role);
      state.setUsername(body.username);
      state.setProfilePic(body.profileImage);
      state.setAccountType(body.accountType);
      await router.push('/dashboard');
    } catch {
      setError('Could not sign in. Check your connection and try again.');
    } finally {
      setBusy(false);
    }
  }

  if (onboarding) {
    return (
      <>
        <Head>
          <title>Get started | CTFGuide</title>
        </Head>
        <main className="min-h-screen">
          <OnboardingFlow {...onboarding} accountType="GOOGLE" password="" />
        </main>
      </>
    );
  }

  return (
    <AuthLayout
      title="Sign in"
      heading="Welcome back"
      intro={
        <>
          New to CTFGuide? <Link href="/register">Create an account</Link>
        </>
      }
      busy={busy}
      google={{
        onSuccess: ({ credential }) => login(credential),
        onError: () =>
          setError('Could not sign in with Google. Please try again.'),
      }}
    >
      <AuthForm
        onSubmit={(event) => {
          event.preventDefault();
          login();
        }}
        error={error}
        busy={busy}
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
          }}
        />
      </AuthForm>
    </AuthLayout>
  );
}
