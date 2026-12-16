import { useContext, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, Check, Circle } from 'lucide-react';
import Passkeys from '@/components/settingComponents/Passkeys';
import PasswordField from '@/components/settingComponents/PasswordField';
import { Context } from '@/context';
import { fetchJson } from '@/utils/request';
import { SettingsActions, SettingsLayout } from '@/components/settingComponents/SettingsLayout';
import styles from '@/components/settingComponents/Settings.module.css';

const requirements = [
  ['8 or more characters', /.{8}/],
  ['Uppercase and lowercase letters', /(?=.*[a-z])(?=.*[A-Z])/],
  ['A number', /[0-9]/],
  ['A special character such as !, @ or #', /[!@#$%^&*(),.?":{}|<>]/],
];

const empty = { oldPassword: '', password: '', confirmation: '' };

export default function Security() {
  const { accountType, username } = useContext(Context);
  const [values, setValues] = useState(empty);
  const [status, setStatus] = useState('ready');
  const [error, setError] = useState('');
  const { oldPassword, password, confirmation } = values;
  const google = accountType === 'GOOGLE';
  const mismatch = confirmation && confirmation !== password;
  const dirty = Boolean(oldPassword || password || confirmation);

  function change(name, value) {
    setValues({ ...values, [name]: value });
    setStatus('ready');
    setError('');
  }

  async function save(event) {
    event.preventDefault();
    if (google || status === 'saving') return;
    if (!requirements.every(([, pattern]) => pattern.test(password))) {
      setError('Your new password must meet all the requirements.');
      return;
    }
    if (mismatch) {
      event.currentTarget.elements.namedItem('confirm-password').focus();
      return;
    }

    setStatus('saving');
    setError('');
    try {
      const response = await fetchJson(`${process.env.NEXT_PUBLIC_API_URL}/account/change-password`, {
        method: 'POST',
        includeAuth: true,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ oldPassword, password }),
      });
      if (response.ok && response.data?.success) {
        setValues(empty);
        setStatus('saved');
        return;
      }
      if (response.status === 401) {
        setError(response.data?.error
          ? 'Your session has expired. Sign in again to update your password.'
          : 'Check your current password and try again.');
        setStatus('ready');
        return;
      }
    } catch {
      // Keep the fields intact on connection errors.
    }
    setError('Couldn’t update your password. Please try again.');
    setStatus('ready');
  }

  return (
    <SettingsLayout section="security" dirty={dirty}>
      <div className="mb-6">
        <h2 className={styles.heading}>Security</h2>
        <p className={styles.subtitle}>Manage how you sign in to CTFGuide.</p>
      </div>
      <Passkeys key={username} username={username} />
      {google ? (
        <div className={`${styles.panel} ${styles.body} flex items-start gap-4`}>
          <Image src="/google.png" alt="" width={28} height={28} />
          <div>
            <h3 className="text-base font-[600]">Signed in with Google</h3>
            <p className={styles.subtitle}>Your Google Account manages your password. You don’t need a separate CTFGuide password.</p>
          </div>
        </div>
      ) : (
        <form onSubmit={save} className={styles.panel}>
          <fieldset className={`${styles.body} ${styles.fields}`} disabled={status === 'saving'}>
            <h3 className="text-lg font-[600] tracking-tight">Change password</h3>
            <input type="hidden" name="username" autoComplete="username" value={username || ''} />
            <PasswordField id="oldPassword" label="Current password" value={oldPassword} onChange={(value) => change('oldPassword', value)} />
            <div className={styles.pair}>
              <PasswordField id="password" label="New password" value={password} onChange={(value) => change('password', value)} aria-describedby="requirements" />
              <PasswordField id="confirm-password" label="Confirm new password" value={confirmation} onChange={(value) => change('confirmation', value)} aria-invalid={Boolean(mismatch)} aria-describedby={mismatch ? 'mismatch' : undefined} />
            </div>
            {mismatch && <p id="mismatch" className={styles.error} role="alert">Passwords don’t match.</p>}
            <ul id="requirements" className="grid gap-x-5 gap-y-2 text-[13px] sm:grid-cols-2">
              {requirements.map(([rule, pattern]) => {
                const met = pattern.test(password);
                const Icon = met ? Check : Circle;
                return (
                  <li className={`flex items-center gap-2 ${met ? 'text-emerald-300' : 'text-neutral-400'}`} key={rule}>
                    <Icon size={met ? 15 : 9} className="w-4 shrink-0" aria-hidden="true" />
                    <span className="sr-only">{met ? 'Met' : 'Required'}</span>{rule}
                  </li>
                );
              })}
            </ul>
          </fieldset>
          <SettingsActions id="saveSecurity" status={status} dirty={dirty} error={error} submit="Update password" success="Password updated" />
        </form>
      )}
      <Link href="/report?type=account" className="mt-5 inline-flex min-h-10 items-center gap-1 text-sm font-medium text-blue-300 hover:underline">
        Get account support <ArrowUpRight size={16} aria-hidden />
      </Link>
    </SettingsLayout>
  );
}
