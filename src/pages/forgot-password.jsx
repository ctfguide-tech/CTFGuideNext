import Head from 'next/head';
import Link from 'next/link';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/router';
import { Footer } from '@/components/Footer';
import { fetchJson } from '@/utils/request';
import {
  RecoveryEmailFields,
  ResetPasswordFields,
} from '@/components/extracted/shard-01/ForgotPasswordFields';

function validatePasswordStrength(password) {
  if (password.length < 8) return 'Password must be at least 8 characters long.';
  if (!/[A-Z]/.test(password)) return 'Password must contain at least one uppercase letter.';
  if (!/[a-z]/.test(password)) return 'Password must contain at least one lowercase letter.';
  if (!/[0-9]/.test(password)) return 'Password must contain at least one number.';
  if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
    return 'Password must contain at least one special character.';
  }
  return '';
}

export default function Forgot() {
  const emailRef = useRef('');
  const passwordRef = useRef('');
  const confirmPasswordRef = useRef('');
  const tokenRef = useRef('');
  const tokenIdRef = useRef('');
  const [validToken, setValidToken] = useState(false);

  const router = useRouter();

  async function resetPassword() {
    try {
      const email = emailRef.current;
      if (!email) {
        toast.error('Please enter a valid email');
        return;
      }

      const url = `${process.env.NEXT_PUBLIC_API_URL}/email/reset-password`;
      const result = await fetchJson(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      if (result.ok && result.data?.success) {
        toast.success('Password reset email has been sent. It should arrive within a few minutes.');
      } else {
        toast.error('Email failed to send try again later');
      }
    } catch (err) {
      console.log(err);
    }
  }

  async function reset() {
    const password = passwordRef.current;
    const confirmPassword = confirmPasswordRef.current;

    if (password !== confirmPassword) {
      toast.error('passwords do not match');
      return;
    }

    const strengthError = validatePasswordStrength(password);
    if (strengthError) {
      toast.error(strengthError);
      return;
    }

    try {
      const url = `${process.env.NEXT_PUBLIC_API_URL}/email/change-password`;
      const result = await fetchJson(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: emailRef.current,
          password,
          token: tokenRef.current,
          tokenId: tokenIdRef.current,
        }),
      });

      if (result.ok && result.data?.success) {
        toast.success('Password has been reset');
        router.push('/login');
      } else {
        toast.error('Unable to reset the password, try again later');
      }
    } catch (err) {
      console.log(err);
      toast.error('Unable to reset the password, try again later');
    }
  }

  useEffect(() => {
    const queryToken = router.query.token;
    if (!queryToken) return undefined;

    let cancelled = false;
    const controller = new AbortController();

    async function validateCode() {
      try {
        const url = `${process.env.NEXT_PUBLIC_API_URL}/email/reset-password-validate`;
        const result = await fetchJson(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ token: queryToken }),
          signal: controller.signal,
        });

        if (cancelled) return;

        if (result.ok && result.data?.success) {
          setValidToken(true);
          tokenRef.current = result.data.body.code;
          tokenIdRef.current = result.data.body.id;
          emailRef.current = result.data.body.email;
        } else {
          toast.error('Your token is expired, enter your email again');
        }
      } catch (err) {
        if (!cancelled && err?.name !== 'AbortError') {
          console.log(err);
        }
      }
    }

    validateCode();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [router.query.token]);

  return (
    <>
      <Head>
        <title>Forgot Password - CTFGuide</title>
      </Head>

      <div
        style={{ fontFamily: 'Poppins, sans-serif' }}
        className="flex min-h-full flex-col justify-center py-12 sm:px-6 lg:px-8"
      >
        <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
          <div
            style={{ backgroundColor: '#212121' }}
            className="pb-8 pt-1 px-4 shadow border-t-4 border-blue-600 sm:px-10"
          >
            <div className="space-y-6">
              <div
                id="error"
                className="text-white hidden mt-2 rounded bg-red-900 border border-red-500 px-4 py-1"
              >
                <h1 className="text-center text-white" id="errorMessage">
                  Something went wrong.
                </h1>
              </div>

              <div
                id="good"
                className="text-white hidden rounded bg-green-900 border border-green-500 px-4 py-1"
              >
                <h1 className="text-center text-white" id="goodMessage">
                  Password reset email has been sent. It should arrive within a few minutes.
                </h1>
              </div>

              {validToken ? (
                <ResetPasswordFields
                  onPasswordChange={(val) => {
                    passwordRef.current = val;
                  }}
                  onConfirmPasswordChange={(val) => {
                    confirmPasswordRef.current = val;
                  }}
                />
              ) : (
                <RecoveryEmailFields
                  onEmailChange={(val) => {
                    emailRef.current = val;
                  }}
                />
              )}

              <div>
                <button
                  onClick={validToken ? reset : resetPassword}
                  type="button"
                  className="flex w-full justify-center border border-transparent bg-blue-700 py-2 px-4 text-sm font-medium text-white shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                >
                  {validToken ? 'Reset Password' : 'Send Password Reset Email'}
                </button>
              </div>
              <div>
                <Link
                  href="/login"
                  className="text-center text-sm mx-auto text-blue-500 mt-10 hover:text-blue-400"
                >
                  Back to sign in
                </Link>
                <p className="mt-4 text-sm text-neutral-300">
                  Still locked out?{' '}
                  <a className="text-blue-300 hover:underline" href="mailto:support@ctfguide.com?subject=Account%20access">Email account support</a>
                </p>
              </div>
            </div>
          </div>
          <Footer />
        </div>
      </div>

      <ToastContainer
        position="bottom-right"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="dark"
      />
    </>
  );
}
