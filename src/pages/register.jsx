import { lessonDestination } from '@/utils/lessonReturn';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { useState } from 'react';
import { OnboardingFlow } from '@/components/onboarding/OnboardingFlow';
import { AuthField, AuthForm, AuthLayout } from '@/components/auth/AuthLayout';
import { fetchJson } from '@/utils/request';

function post(path, body) {
  return fetchJson(process.env.NEXT_PUBLIC_API_URL + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

export default function Register() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [onboarding, setOnboarding] = useState(null);
  const [verifying, setVerifying] = useState(false);
  const [code, setCode] = useState('');

  function update(setValue) {
    return (event) => {
      setValue(event.target.value);
      setError('');
    };
  }

  async function beginRegistration(google) {
    if (busy) return;
    if (!google && password !== confirmation) {
      setError('Passwords do not match. Please try again.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const address = google ? google.email : email.trim();
      const check = await post('/account/check-email', { email: address });
      if (check.status === 409) {
        setError('This email already has an account. Sign in instead.');
        return;
      }
      if (!check.ok || !check.data?.success) {
        setError('Could not check your email. Please try again later.');
        return;
      }
      if (google) {
        setOnboarding({
          email: address,
          accountType: 'GOOGLE',
          googleCredential: google.credential,
          password: '',
        });
        return;
      }
      const sent = await post('/email/send', { email: address });
      if (sent.ok && sent.data?.success) {
        setEmail(address);
        setVerifying(true);
      } else {
        setError(
          'We couldn’t send a code. Check your email address and try again.',
        );
      }
    } catch {
      setError('Could not start registration. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  async function verifyCode() {
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      const result = await post('/email/verify', { email, code });
      if (result.ok && result.data?.success) {
        setOnboarding({ email, password, accountType: 'EMAIL' });
      } else {
        setError(
          result.data?.message ||
            'Could not verify your code. Please try again.',
        );
      }
    } catch {
      setError(
        'Could not verify your email. Check your connection and try again.',
      );
    } finally {
      setBusy(false);
    }
  }

  if (onboarding) {
    return (
      <OnboardingFlow
        {...onboarding}
        onChangeAccount={() => {
          setCode('');
          setVerifying(false);
          setOnboarding(null);
        }}
      />
    );
  }

  return (
    <AuthLayout
      title={verifying ? 'Verify email' : 'Sign up'}
      heading={verifying ? 'Check your inbox' : 'Create your account'}
      intro={
        verifying ? (
          <>
            Enter the six-digit code sent to <strong>{email}</strong>. It
            expires in 15 minutes.
          </>
        ) : (
          <>
            Already have an account? <Link href={lessonDestination(router.query.lesson, '/login')}>Sign in</Link>
          </>
        )
      }
      busy={busy}
      google={
        !verifying && {
          onSuccess: beginRegistration,
          onError: (message) =>
            setError(
              message || 'Could not sign up with Google. Please try again.',
            ),
        }
      }
    >
      <AuthForm
        onSubmit={(event) => {
          event.preventDefault();
          if (verifying) verifyCode();
          else beginRegistration();
        }}
        error={error}
        busy={busy}
        submit={verifying ? 'Verify email' : 'Create account'}
        pending={verifying ? 'Verifying…' : 'Checking email…'}
      >
        {verifying ? (
          <AuthField
            key="code"
            label="Verification code"
            id="code"
            name="code"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            autoFocus
            pattern="[0-9]{6}"
            placeholder="6-digit code"
            maxLength={6}
            value={code}
            onChange={update(setCode)}
            action={
              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  setVerifying(false);
                  setCode('');
                  setError('');
                }}
              >
                Change email
              </button>
            }
          />
        ) : (
          <>
            <AuthField
              label="Email address"
              id="email-address"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={update(setEmail)}
              readOnly={busy}
            />
            <AuthField
              label="Password"
              id="password"
              name="password"
              type="password"
              autoComplete="new-password"
              placeholder="At least 8 characters"
              value={password}
              minLength={8}
              onChange={update(setPassword)}
              readOnly={busy}
            />
            <AuthField
              label="Confirm password"
              id="cpassword"
              name="cpassword"
              type="password"
              autoComplete="new-password"
              placeholder="Re-enter your password"
              value={confirmation}
              onChange={update(setConfirmation)}
              readOnly={busy}
            />
          </>
        )}
      </AuthForm>
      {!verifying && (
        <p className="mt-5 text-center text-xs leading-5 text-slate-400">
          By continuing, you agree to our{' '}
          <Link
            href="/terms-of-service"
            target="_blank"
            rel="noopener noreferrer"
          >
            Terms
          </Link>{' '}
          and{' '}
          <Link
            href="/privacy-policy"
            target="_blank"
            rel="noopener noreferrer"
          >
            Privacy Policy
          </Link>
          .
        </p>
      )}
    </AuthLayout>
  );
}
