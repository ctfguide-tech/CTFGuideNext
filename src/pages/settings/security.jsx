import Head from 'next/head';
import { Footer } from '@/components/Footer';
import { StandardNav } from '@/components/StandardNav';
import Sidebar from '@/components/settingComponents/sidebar';
import { useContext, useEffect, useState } from 'react';
import request from '@/utils/request';
import { Context } from '@/context';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Dropdown from '@/components/settingComponents/dropdown';

function validateNewPassword(newPassword, confirmPassword) {
  if (newPassword !== confirmPassword) {
    return 'Passwords do not match';
  }
  if (newPassword.length < 8) {
    return 'Password must be at least 8 characters long.';
  }
  if (!/[A-Z]/.test(newPassword)) {
    return 'Password must contain at least one uppercase letter.';
  }
  if (!/[a-z]/.test(newPassword)) {
    return 'Password must contain at least one lowercase letter.';
  }
  if (!/[0-9]/.test(newPassword)) {
    return 'Password must contain at least one number.';
  }
  if (!/[!@#$%^&*(),.?":{}|<>]/.test(newPassword)) {
    return 'Password must contain at least one special character.';
  }
  return '';
}

export default function Security() {
  const { accountType } = useContext(Context);
  const [isGoogle, setIsGoogle] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setIsGoogle(accountType === 'GOOGLE');
  }, [accountType]);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768);
    };

    handleResize();
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  async function saveSecurity() {
    const validationError = validateNewPassword(newPassword, confirmPassword);
    if (validationError) {
      toast.error(validationError);
      return;
    }

    setSaving(true);
    try {
      const url = `${process.env.NEXT_PUBLIC_API_URL}/account/change-password`;
      const response = await request(url, 'POST', {
        oldPassword,
        password: newPassword,
      });
      if (!response || !response.success) {
        toast.error('Something went wrong!');
      } else {
        toast.success('Your password has been updated');
      }
      setNewPassword('');
      setConfirmPassword('');
      setOldPassword('');
    } catch (error) {
      window.alert(error);
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <Head>
        <title>User Settings</title>
        <meta name="description" content="Cybersecurity made easy for everyone" />
      </Head>

      <StandardNav />

      <div className="mx-auto max-w-6xl md:flex">
        {isMobile ? <Dropdown tab="../settings/security" /> : <Sidebar />}
        <div className="max-w-3xl flex-1 px-4 xl:overflow-y-auto">
          <div className="mx-auto mr-auto px-4 py-10 sm:px-6 lg:px-5 lg:py-12">
            <h1 className="text-3xl font-bold tracking-tight text-white">Security</h1>

            <div className="mt-6 space-y-8">
              <div className="grid grid-cols-1 gap-y-6 sm:grid-cols-6 sm:gap-x-6">
                <div className="sm:col-span-6">
                  <h2 className="text-xl font-medium text-white">Password Management</h2>
                  <p className="mt-1 text-sm text-white">Change your password</p>
                  {isGoogle && (
                    <div className="mt-4 rounded-md bg-neutral-800 p-4">
                      <div className="flex items-center justify-center gap-x-4">
                        <img src="/google.png" alt="Google" className="h-10 w-10" />
                        <h3 className="text-white">
                          You are using a Google Account.{' '}
                          <b>You will not be able to set a password for your account.</b>
                        </h3>
                      </div>
                    </div>
                  )}
                </div>

                <div className="sm:col-span-3">
                  <label
                    htmlFor="password"
                    className="block text-sm font-medium leading-6 text-white"
                  >
                    New Password
                  </label>
                  <input
                    type="password"
                    name="password"
                    disabled={isGoogle}
                    id="password"
                    autoComplete="new-password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className={`mt-2 block w-full rounded-md border-none bg-neutral-800 py-1.5 text-white shadow-sm sm:text-sm sm:leading-6 ${
                      isGoogle ? 'cursor-not-allowed' : ''
                    }`}
                  />
                </div>

                <div className="sm:col-span-3">
                  <label
                    htmlFor="confirm-password"
                    className="block text-sm font-medium leading-6 text-white"
                  >
                    Confirm Password
                  </label>
                  <input
                    type="password"
                    name="confirm-password"
                    id="confirm-password"
                    autoComplete="new-password"
                    disabled={isGoogle}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className={`mt-2 block w-full rounded-md border-none bg-neutral-800 py-1.5 text-white shadow-sm sm:text-sm sm:leading-6 ${
                      isGoogle ? 'cursor-not-allowed' : ''
                    }`}
                  />
                </div>

                <div className="sm:col-span-3">
                  <label
                    htmlFor="oldPassword"
                    className="block text-sm font-medium leading-6 text-white"
                  >
                    Current Password
                  </label>
                  <input
                    type="password"
                    name="oldPassword"
                    id="oldPassword"
                    disabled={isGoogle}
                    autoComplete="current-password"
                    value={oldPassword}
                    onChange={(e) => setOldPassword(e.target.value)}
                    className={`mt-2 block w-full rounded-md border-none bg-neutral-800 py-1.5 text-white shadow-sm sm:text-sm sm:leading-6 ${
                      isGoogle ? 'cursor-not-allowed' : ''
                    }`}
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  id="saveSecurity"
                  onClick={saveSecurity}
                  className="rounded-md bg-blue-500 px-4 py-2 text-white"
                  disabled={isGoogle || saving}
                >
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </div>
          </div>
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
      <Footer />
    </>
  );
}
