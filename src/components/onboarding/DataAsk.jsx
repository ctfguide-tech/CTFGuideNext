import { useRef, useState } from 'react';
import { useRouter } from 'next/router';
import AuthFooter from '@/components/auth/AuthFooter';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { fetchJson, setAuthSession } from '@/utils/request';

function getUsernameValidationMessage(username) {
  if (username.length < 3 || username.length > 20) {
    return 'Username must be between 3 and 20 characters long.';
  }
  if (/^[0-9]/.test(username)) {
    return 'Username must not start with a number.';
  }
  if (/^[!@#$%^&*(),.?":{}|<>]/.test(username)) {
    return 'Username must not start with a special character.';
  }
  if (!/^[a-zA-Z0-9]+$/.test(username)) {
    return 'Username can only contain letters and numbers.';
  }
  return '';
}

function validateOnboardingFields({ normalizedUsername, birthday, termsAgreement }) {
  if (!normalizedUsername || !birthday || !termsAgreement) {
    return 'Fill all fields.';
  }
  if (normalizedUsername.length < 3 || normalizedUsername.length > 20) {
    return 'Username must be between 3 and 20 letters/numbers!';
  }
  if (/^[0-9]/.test(normalizedUsername)) {
    return 'Username starts with a number.';
  }
  if (/^[!@#$%^&*(),.?":{}|<>]/.test(normalizedUsername)) {
    return 'Username starts with a special character.';
  }
  const minDate = new Date('1900-01-01');
  const currentDate = new Date();
  const maxDate = new Date(currentDate.getFullYear() - 13, currentDate.getMonth(), currentDate.getDate());
  const inputDate = new Date(birthday);
  if (Number.isNaN(inputDate.getTime())) {
    return 'Invalid date format.';
  }
  if (inputDate < minDate) {
    return 'Date must be after January 1, 1900';
  }
  if (inputDate > maxDate) {
    return 'You must be 13 or older.';
  }
  return '';
}

function DataAskFormFields({
  username,
  setUsername,
  userHasEdited,
  setUserHasEdited,
  validationMessage,
  firstName,
  setFirstName,
  lastName,
  setLastName,
  birthday,
  setBirthday,
  termsAccepted,
  setTermsAccepted,
}) {
  return (
    <>
      <div className="isolate -space-y-px rounded-md shadow-sm">
        <div
          style={{ borderColor: '#212121' }}
          className="relative rounded-md rounded-b-none py-2 focus-within:z-10"
        >
          <label htmlFor="onboarding-username" className="block text-xs font-medium text-white">
            Username
          </label>
          <input
            type="text"
            name="name"
            id="onboarding-username"
            value={username}
            onChange={(e) => {
              setUsername(e.target.value);
              if (!userHasEdited) setUserHasEdited(true);
            }}
            className="bg-neutral-900 mt-2 block w-full rounded border-0 p-0 py-1 px-4 text-white placeholder-gray-500 focus:ring-0 sm:text-sm"
            placeholder="This is what people on CTFGuide will know you as."
          />
          {userHasEdited && validationMessage && (
            <div className="text-red-500 text-sm mt-2">{validationMessage}</div>
          )}
        </div>

        <div
          style={{ borderColor: '#212121' }}
          className="relative rounded-md rounded-t-none rounded-b-none gap-x-4 py-2 focus-within:z-10"
        >
          <span className="block text-xs font-medium text-white">Full Name (Optional)</span>
          <div className="flex gap-x-4">
            <div className="w-full">
              <label htmlFor="onboarding-firstname" className="sr-only">
                First Name
              </label>
              <input
                type="text"
                name="firstName"
                id="onboarding-firstname"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                className="bg-neutral-900 mt-2 block w-full rounded border-0 p-0 py-1 px-4 text-white placeholder-gray-500 focus:ring-0 sm:text-sm"
                placeholder="First Name"
              />
            </div>
            <div className="w-full">
              <label htmlFor="onboarding-lastname" className="sr-only">
                Last Name
              </label>
              <input
                type="text"
                name="lastName"
                id="onboarding-lastname"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                className="bg-neutral-900 mt-2 block w-full rounded border-0 p-0 py-1 px-4 text-white placeholder-gray-500 focus:ring-0 sm:text-sm"
                placeholder="Last Name"
              />
            </div>
          </div>
        </div>

        <div
          style={{ borderColor: '#212121' }}
          className="relative rounded-md rounded-t-none py-2 focus-within:z-10"
        >
          <label htmlFor="onboarding-birthday" className="block text-xs font-medium text-white">
            Birthday
          </label>
          <input
            id="onboarding-birthday"
            type="date"
            value={birthday}
            onChange={(e) => setBirthday(e.target.value)}
            className="bg-neutral-900 mt-2 block w-full rounded-sm border-0 p-0 py-1 px-4 text-white placeholder-gray-500 focus:ring-0 sm:text-sm"
          />
        </div>
      </div>

      <div className="mx-auto inline-flex text-left mt-4 items-start">
        <input
          id="onboarding-legal"
          type="checkbox"
          checked={termsAccepted}
          onChange={(e) => setTermsAccepted(e.target.checked)}
          className="mt-1 rounded-lg bg-neutral-900 border-none px-2 py-1"
        />
        <label htmlFor="onboarding-legal" className="ml-2 text-sm text-white">
          I agree to the{' '}
          <a
            href="https://ctfguide.com/terms-of-service"
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-500"
          >
            Terms of Service
          </a>{' '}
          and{' '}
          <a
            href="https://ctfguide.com/privacy-policy"
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-500"
          >
            Privacy Policy
          </a>
        </label>
      </div>
    </>
  );
}

export function DataAsk(props) {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [birthday, setBirthday] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [userHasEdited, setUserHasEdited] = useState(false);
  const isSubmittingRef = useRef(false);

  const queryError =
    router.query.part === '1' && router.query.error ? String(router.query.error) : '';
  const validationMessage = userHasEdited ? getUsernameValidationMessage(username) : '';

  async function submitData() {
    if (isSubmittingRef.current) return;
    isSubmittingRef.current = true;
    setIsLoading(true);

    try {
      const normalizedUsername = username.toLowerCase();
      const parts = birthday.split('-');
      if (parts.length === 3) {
        const newDateStr = `${parts[1]}-${parts[2]}-${parts[0]}`;
        localStorage.setItem('username', normalizedUsername);
        localStorage.setItem('birthday', newDateStr);
      }

      const errorMsg = validateOnboardingFields({
        normalizedUsername,
        birthday,
        termsAgreement: termsAccepted,
      });
      if (errorMsg) {
        toast.error(errorMsg);
        return;
      }

      const url = `${process.env.NEXT_PUBLIC_API_URL}/account/register`;
      const result = await fetchJson(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: props.email,
          password: props.password,
          username: normalizedUsername,
          birthday,
          firstName: firstName || '???',
          lastName: lastName || '???',
          location: '???',
          accountType: props.accountType,
          credential: props.googleCredential,
        }),
      });

      if (result.ok && result.data?.success) {
        await setAuthSession(result.data.token);
        router.push('/dashboard');
      } else {
        toast.error(result.data?.error || 'Registration failed.');
      }
    } catch (error) {
      console.log(error);
      toast.error('An error occurred. Please try again later.');
    } finally {
      isSubmittingRef.current = false;
      setIsLoading(false);
    }
  }

  return (
    <div
      style={{
        backgroundPosition: 'center',
        backgroundRepeat: 'repeat',
        width: '100%',
        height: '100%',
      }}
    >
      <div className="flex min-h-full flex-col justify-center py-12 sm:px-6 lg:px-8">
        <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
          <div className="pb-10 pt-4 px-4 shadow sm:px-10 border-t-4 border-blue-600 bg-neutral-800">
            <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
              <h1 className="text-xl text-white">Finish creating your account</h1>
            </div>

            {queryError && (
              <div
                id="error"
                className="mt-2 mb-2 rounded-lg bg-red-900 px-2 py-1 text-center text-white"
              >
                {queryError}
              </div>
            )}

            <div className="mt-4">
              <DataAskFormFields
                username={username}
                setUsername={setUsername}
                userHasEdited={userHasEdited}
                setUserHasEdited={setUserHasEdited}
                validationMessage={validationMessage}
                firstName={firstName}
                setFirstName={setFirstName}
                lastName={lastName}
                setLastName={setLastName}
                birthday={birthday}
                setBirthday={setBirthday}
                termsAccepted={termsAccepted}
                setTermsAccepted={setTermsAccepted}
              />

              <div className="mx-auto text-center mt-4">
                <button
                  type="button"
                  onClick={submitData}
                  className="flex w-full justify-center rounded-sm border border-transparent bg-blue-700 hover:bg-blue-700/90 py-2 px-4 text-sm font-medium text-white shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                >
                  {isLoading ? (
                    <i className="fas fa-spinner text-lg fa-spin" />
                  ) : (
                    <span>Start Hacking</span>
                  )}
                </button>

                <button
                  type="button"
                  className="text-sm text-neutral-500 hover:text-white hover:cursor-pointer mt-4 inline-flex items-center gap-1"
                  onClick={() => router.push('/login')}
                >
                  <i className="fas fa-sign-out-alt" /> Logout
                </button>
              </div>
            </div>
          </div>

          <AuthFooter />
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
    </div>
  );
}
