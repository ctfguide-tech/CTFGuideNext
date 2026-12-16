import Head from 'next/head';
import Link from 'next/link';
import { useRef, useState } from 'react';
import AuthFooter from '../components/auth/AuthFooter';
import { ToastContainer, toast } from 'react-toastify';
import { OnboardingFlow } from '@/components/onboarding/OnboardingFlow';
import 'react-toastify/dist/ReactToastify.css';
import { GoogleLogin } from '@react-oauth/google';
import { jwtDecode } from 'jwt-decode';
import request, { fetchJson } from '../utils/request';
import {
  RegisterCodeField,
  RegisterEmailFields,
} from '@/components/extracted/shard-02/RegisterFormFields';

async function emailExists(emailData) {
  try {
    const result = await fetchJson(
      `${process.env.NEXT_PUBLIC_API_URL}/account/check-email`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: emailData }),
      }
    );
    if (!result.ok) return false;
    return Boolean(result.data?.success);
  } catch (error) {
    console.error('Error checking email:', error);
    return false;
  }
}

function Register() {
  const [userHasEdited, setUserHasEdited] = useState(false);
  const [password, setPassword] = useState('');
  const [email, setEmail] = useState('');
  const [cpassword, setCPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [accountType, setAccountType] = useState('EMAIL');
  const [googleCredential, setGoogleCredential] = useState('');
  const [showEnterCode, setShowEnterCode] = useState(false);
  const [code, setCode] = useState('');
  const submittingRef = useRef(false);

  async function registerUser(e) {
    e.preventDefault();
    if (submittingRef.current || isLoading) return;
    setAccountType('EMAIL');

    if (email === '' || password === '' || cpassword === '') {
      toast.error('Please fill in all fields.');
      return;
    }
    if (password.length < 8) {
      toast.error('Password must be at least 8 characters long.');
      return;
    }
    if (password !== cpassword) {
      toast.error('Passwords do not match.');
      return;
    }

    submittingRef.current = true;
    setIsLoading(true);
    try {
      const exists = await emailExists(email);
      if (!exists) {
        toast.error('Email already exists.');
        return;
      }

      const url = `${process.env.NEXT_PUBLIC_API_URL}/email/send`;
      const response = await request(url, 'POST', { email });
      if (response?.success) {
        toast.success(`Email was sent to ${email}`);
        setShowEnterCode(true);
      } else {
        toast.error('Email failed to send try again later');
      }
    } finally {
      submittingRef.current = false;
      setIsLoading(false);
    }
  }

  async function verifyCode(e) {
    e.preventDefault();
    if (submittingRef.current || isLoading) return;
    if (!code) {
      toast.error('Please enter a code');
      return;
    }

    submittingRef.current = true;
    setIsLoading(true);
    try {
      const url = `${process.env.NEXT_PUBLIC_API_URL}/email/verify`;
      const response = await request(url, 'POST', { email, code });
      if (response?.success) {
        setShowOnboarding(true);
      } else {
        toast.error(response?.message || 'Verification failed');
      }
    } finally {
      submittingRef.current = false;
      setIsLoading(false);
    }
  }

  async function handleSuccess(data) {
    setAccountType('GOOGLE');
    const { credential } = data;
    setGoogleCredential(credential);
    const decode = jwtDecode(credential);
    setEmail(decode.email);
    const exists = await emailExists(decode.email);
    if (!exists) {
      toast.error('Email already exists.');
      return;
    }
    setPassword('');
    setShowOnboarding(true);
  }

  function handleError() {
    toast.error('Account failed to create.');
  }

  if (showOnboarding) {
    return (
      <>
        <Head>
          <title>Get Started - CTFGuide</title>
          <meta
            name="description"
            content="Cybersecurity made easy for everyone"
          />
        </Head>
        <main className="h-flex h-screen items-center justify-center">
          <OnboardingFlow
            email={email}
            password={password}
            accountType={accountType}
            googleCredential={googleCredential}
          />
        </main>
      </>
    );
  }

  return (
    <>
      <Head>
        <title>Sign Up - CTFGuide</title>
      </Head>

      <div
        style={{
          backgroundPosition: 'center',
          backgroundRepeat: 'repeat',
          width: '100%',
          height: '100%',
        }}
      >
        <div
          style={{ fontFamily: 'Poppins, sans-serif' }}
          className="flex min-h-full flex-col justify-center py-12 sm:px-6 lg:px-8 animate__animated animate__fadeIn"
        >
          <form onSubmit={showEnterCode ? verifyCode : registerUser}>
            <div className="sm:mx-auto sm:w-full sm:max-w-md" />

            <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
              <div>
                <div className="pb-10 pt-4 px-4 shadow sm:px-10 border-t-4 border-blue-600 bg-neutral-800">
                  <div className="space-y-6">
                    <div
                      id="error"
                      className="text-white hidden rounded bg-red-500 px-4 py-1"
                    >
                      <h1 className="text-center text-white" id="errorMessage">
                        Something went wrong.
                      </h1>
                    </div>
                    <div>
                      <div className="flex items-center">
                        <h1 className="text-white text-xl">Get started on</h1>
                        <Link href="/" className="flex items-center ml-1">
                          <img
                            className="z-10 h-10 w-10"
                            src="/darkLogo.png"
                            alt="CTFGuide"
                          />
                          <span className="text-xl text-white font-semibold">
                            CTFGuide
                          </span>
                        </Link>
                      </div>
                      <p className="text-sm text-gray-600">
                        <Link
                          href="/login"
                          className="font-semibold text-blue-600 hover:text-blue-700"
                        >
                          Already have an account?
                        </Link>
                      </p>
                      {showEnterCode ? (
                        <RegisterCodeField code={code} onCodeChange={setCode} />
                      ) : (
                        <RegisterEmailFields
                          email={email}
                          password={password}
                          cpassword={cpassword}
                          userHasEdited={userHasEdited}
                          onEmailChange={setEmail}
                          onPasswordChange={(val) => {
                            setPassword(val);
                            if (!userHasEdited) setUserHasEdited(true);
                          }}
                          onCPasswordChange={setCPassword}
                        />
                      )}
                    </div>

                    <div className="mt-4">
                      <button
                        type="submit"
                        disabled={isLoading}
                        className="flex w-full justify-center rounded-sm border border-transparent bg-blue-700 hover:bg-blue-700/90 py-2 px-4 text-sm font-medium text-white shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-60"
                      >
                        {isLoading ? (
                          <i className="fas fa-spinner text-md fa-spin" aria-hidden="true" />
                        ) : (
                          <span className="text-md">
                            {showEnterCode ? 'Verify Code' : 'Create an account'}
                          </span>
                        )}
                      </button>
                    </div>
                  </div>

                  {!showEnterCode && (
                    <div className="mt-6">
                      <div className="mt-6 gap-3">
                        <div>
                          <GoogleLogin
                            clientId={process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID}
                            onSuccess={handleSuccess}
                            onFailure={handleError}
                            text="signup_with"
                            theme="filled_black"
                            width="370"
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <AuthFooter />
              </div>
            </div>
          </form>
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

export default Register;
