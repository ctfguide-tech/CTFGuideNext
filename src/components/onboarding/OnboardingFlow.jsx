import { lessonDestination } from '@/utils/lessonReturn';
import { useContext, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { ArrowRight, BadgeCheck, LoaderCircle } from 'lucide-react';
import { Context } from '@/context';
import { AuthLayout } from '@/components/auth/AuthLayout';
import auth from '@/components/auth/AuthLayout.module.css';
import { fetchJson, setAuthSession } from '@/utils/request';
import { ProfileFields, validateField } from './DataAsk';
import s from './Onboarding.module.css';

export function OnboardingFlow({
  email,
  password,
  accountType,
  googleCredential,
  onChangeAccount,
}) {
  const router = useRouter();
  const account = useContext(Context);
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState({});
  const [created, setCreated] = useState(null);
  const title = useRef(null);
  const submitting = useRef(false);

  // This replaces the login or verification form without a page navigation.
  useEffect(() => {
    title.current.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [created]);

  function onChange({ target }) {
    const { name } = target;
    // Update feedback during editing, never between pointer down and click
    // when blurring a field could move the next control out from under a tap.
    if (name === 'username' || errors[name] || errors.form) {
      const message = validateField(target, true);
      if (message === (errors[name] || '') && !errors.form) return;
      setErrors((current) => ({ ...current, [name]: message, form: '' }));
    }
  }

  async function submit(event) {
    event.preventDefault();
    if (submitting.current) return;
    const form = event.currentTarget;
    if (!created) {
      const fields = [...form.elements].filter((field) => field.required);
      const issues = {};
      for (const field of fields) {
        const message = validateField(field);
        if (message) issues[field.name] = message;
      }
      const first = fields.find((field) => issues[field.name]);
      if (first) {
        setErrors(issues);
        first.focus();
        return;
      }
    }

    submitting.current = true;
    setBusy(true);
    setErrors({});
    let session = created;
    try {
      if (!session) {
        const values = new FormData(form);
        const username = values.get('username').trim().toLowerCase();
        const { ok, status, data } = await fetchJson(
          process.env.NEXT_PUBLIC_API_URL + '/account/register',
          {
            method: 'POST',
            signal: AbortSignal.timeout(30000),
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              email,
              password,
              username,
              accountType,
              credential: googleCredential,
              birthday: values.get('birthday'),
              firstName: values.get('firstName').trim(),
              lastName: values.get('lastName').trim(),
            }),
          },
        );
        if (!ok || !data?.success) {
          if (
            status === 409 &&
            /username/i.test(data?.error || data?.message)
          ) {
            setErrors({ username: 'That username is taken. Try another one.' });
            form.elements.username.focus();
          } else if (status === 409) {
            setErrors({
              form: (
                <>
                  This email already has an account.{' '}
                  <Link href={lessonDestination(router.query.lesson, '/login')} onClick={onChangeAccount}>
                    Sign in
                  </Link>
                </>
              ),
            });
          } else if (status === 401 && accountType === 'GOOGLE') {
            setErrors({
              form: 'Your Google session expired. Select Change to reconnect.',
            });
          } else {
            setErrors({
              form: 'We couldn’t create your account. Please try again.',
            });
          }
          return;
        }
        session = { token: data.token, username };
      }
      if (!(await setAuthSession(session.token))) {
        setCreated(session);
        setErrors({
          form: 'We couldn’t save your session. Allow cookies and try again.',
        });
        return;
      }
      account.setUsername(session.username);
      account.setAccountType(accountType);
      account.setRole('USER');
      try {
        localStorage.setItem('username', session.username);
      } catch {
        // The HttpOnly session works even if local storage is unavailable.
      }
      await router.replace(lessonDestination(router.query.lesson));
    } catch {
      if (session) setCreated(session);
      setErrors({ form: 'Check your connection and try again.' });
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }

  return (
    <AuthLayout
      title={created ? 'Account created' : 'Finish creating your account'}
      heading={
        <span className={s.heading} ref={title} tabIndex={-1}>
          {created ? 'Your account is ready' : 'Finish creating your account'}
        </span>
      }
      intro={
        <span className={s.identity}>
          <BadgeCheck size={18} strokeWidth={1.8} aria-label="Verified email" />
          <strong>{email}</strong>
          {!created && (
            <button
              type="button"
              onClick={onChangeAccount}
              disabled={busy}
              aria-label="Change account"
            >
              Change
            </button>
          )}
        </span>
      }
    >
      <form
        className={auth.form + ' ' + s.form}
        noValidate
        onSubmit={submit}
        onChange={onChange}
        aria-busy={busy}
      >
        {!created && <ProfileFields busy={busy} errors={errors} />}
        {errors.form && (
          <p className={auth.error} role="alert">
            {errors.form}
          </p>
        )}
        {(!created || created.token) && (
          <button className={auth.submit} type="submit" disabled={busy}>
            {busy
              ? created
                ? 'Signing in…'
                : 'Creating account…'
              : created
                ? 'Try again'
                : 'Start Hacking'}
            {busy ? (
              <LoaderCircle
                size={18}
                className={auth.spinner}
                aria-hidden="true"
              />
            ) : (
              <ArrowRight size={18} aria-hidden="true" />
            )}
          </button>
        )}
        {created && (
          <Link className={s.login} href={lessonDestination(router.query.lesson, '/login')} onClick={onChangeAccount}>
            Go to sign in
          </Link>
        )}
      </form>
    </AuthLayout>
  );
}
