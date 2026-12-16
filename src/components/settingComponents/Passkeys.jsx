import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Dialog } from '@headlessui/react';
import { startRegistration, WebAuthnAbortService } from '@simplewebauthn/browser';
import { Check, Fingerprint, KeyRound, Plus } from 'lucide-react';
import { passkeyError, passkeyRequest, usePasskeySupport } from '@/utils/passkeys';
import PasswordField from './PasswordField';
import styles from './Settings.module.css';

const MAX_PASSKEYS = 10;
const signIn = '/login?returnTo=security';

function date(when) {
  return new Date(when).toLocaleDateString(undefined, {
    month: 'short', day: 'numeric', year: 'numeric',
  });
}

function PasskeyDialog({ username, target, verification, setVerification, onClose, onSaved }) {
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [phase, setPhase] = useState('');
  const busy = Boolean(phase);
  const saving = phase === 'saving';
  const [error, setError] = useState('');
  const request = useRef(null);
  const removing = Boolean(target);
  const reauth = verification === 'reauthenticate';
  const needsPassword = verification === 'password';

  useEffect(() => () => {
    if (request.current) {
      request.current.abort();
      WebAuthnAbortService.cancelCeremony();
    }
  }, []);

  async function submit(event) {
    event.preventDefault();
    if (request.current || reauth || (!removing && !name.trim())) return;
    const controller = new AbortController();
    const { signal } = controller;
    request.current = controller;
    setPhase(removing ? 'saving' : 'prompt');
    setError('');
    const body = needsPassword ? { password } : {};
    try {
      if (removing) {
        const result = await passkeyRequest('/' + encodeURIComponent(target.id), {
          method: 'DELETE', body, signal,
        });
        if (!result.success) throw new Error();
        if (!signal.aborted) onSaved(null);
        return;
      }

      const { options, challengeId } = await passkeyRequest('/register/options', { body, signal });
      if (signal.aborted) return;
      setPassword('');
      const response = await startRegistration({ optionsJSON: options });
      if (signal.aborted) return;
      setPhase('saving');
      const result = await passkeyRequest('/register/verify', {
        body: { response, challengeId, name: name.trim() }, signal,
      });
      if (!result.success || !result.passkey?.id) throw new Error();
      if (!signal.aborted) onSaved(result.passkey);
    } catch (problem) {
      if (signal.aborted) return;
      if (['password', 'reauthenticate'].includes(problem.verification)) {
        setVerification(problem.verification);
      }
      setPassword('');
      setError(!needsPassword && problem.verification === 'password'
        ? 'Enter your current password to continue.'
        : passkeyError(problem));
    } finally {
      request.current = null;
      setPhase('');
    }
  }

  return (
    <Dialog open onClose={() => { if (!saving) onClose(); }} className={`${styles.dialog} fixed inset-0 z-[100] overflow-y-auto`}>
      <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" aria-hidden />
      <div className="relative flex min-h-full items-center justify-center p-4">
        <Dialog.Panel className={`${styles.panel} w-full min-w-0 max-w-md p-5 sm:p-7`}>
          <Dialog.Title className={styles.heading}>{removing ? 'Remove passkey?' : 'Add a passkey'}</Dialog.Title>
          <Dialog.Description className={`${styles.subtitle} [overflow-wrap:anywhere]`}>
            {removing
              ? <>You’ll no longer be able to sign in with <strong className="font-medium text-white">{target.name}</strong>. You may also need to delete it from your password manager.</>
              : 'Choose a name you’ll recognize, then follow the prompt on your device.'}
          </Dialog.Description>
          <form onSubmit={submit} onChange={() => setError('')} aria-busy={busy}>
            {!reauth && (
              <fieldset className={`${styles.fields} mt-5`} disabled={busy}>
                {!removing && (
                  <div>
                    <label htmlFor="passkey-name" className={styles.label}>Passkey name</label>
                    <div className={styles.control}>
                      <KeyRound size={17} aria-hidden />
                      <input
                        id="passkey-name" maxLength={50} required autoComplete="off"
                        placeholder="Personal laptop" value={name}
                        onChange={event => setName(event.target.value)}
                      />
                    </div>
                  </div>
                )}
                {needsPassword && (
                  <>
                    <input type="hidden" autoComplete="username" name="username" value={username} />
                    <PasswordField id="passkey-password" label="Current password"
                      autoComplete="current-password" value={password} onChange={setPassword} />
                  </>
                )}
              </fieldset>
            )}
            {error && <p className={`${styles.error} mt-4`} role="alert">{error}</p>}
            <div className="mt-6 flex flex-wrap justify-end gap-3">
              <button type="button" className={styles.secondary} disabled={saving} onClick={onClose}>Cancel</button>
              {reauth ? (
                <Link href={signIn} className={styles.primary}>Sign in again</Link>
              ) : (
                <button
                  type="submit"
                  className={removing
                    ? 'rounded-lg bg-rose-200 px-4 py-2 font-semibold text-rose-950 hover:bg-rose-100 disabled:opacity-60'
                    : styles.primary}
                  disabled={busy || (!removing && !name.trim()) || (needsPassword && !password)}
                >
                  {removing ? (busy ? 'Removing…' : 'Remove passkey') : (busy ? 'Adding…' : 'Create passkey')}
                </button>
              )}
            </div>
          </form>
        </Dialog.Panel>
      </div>
    </Dialog>
  );
}

export default function Passkeys({ username }) {
  const supported = usePasskeySupport();
  const [keys, setKeys] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const [verification, setVerification] = useState('');
  const [failed, setFailed] = useState(false);
  const [action, setAction] = useState(null);
  const [notice, setNotice] = useState('');
  const reauth = verification === 'reauthenticate';
  const atLimit = keys?.length >= MAX_PASSKEYS;

  useEffect(() => {
    const controller = new AbortController();
    setFailed(false);
    passkeyRequest('', { method: 'GET', signal: controller.signal })
      .then(result => {
        if (controller.signal.aborted) return;
        if (!Array.isArray(result.passkeys) ||
          !['recent', 'password', 'reauthenticate'].includes(result.verification)) {
          throw new Error();
        }
        setKeys(result.passkeys);
        setVerification(result.verification);
      })
      .catch(() => { if (!controller.signal.aborted) setFailed(true); });
    return () => controller.abort();
  }, [attempt]);

  function open(target) {
    setNotice('');
    setAction({ target });
  }

  function saved(added) {
    setKeys(current => added ? [added, ...current] : current.filter(key => key.id !== action.target.id));
    setNotice(added ? 'Passkey added. You can use it the next time you sign in.' : 'Passkey removed.');
    setAction(null);
  }

  return (
    <section className={`${styles.panel} ${styles.body} mb-5`} aria-labelledby="passkeys-title">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0 flex-[1_1_17rem]">
          <h3 id="passkeys-title" className="flex items-center gap-2 text-lg font-[600] tracking-tight">
            <Fingerprint size={21} className="text-blue-300" aria-hidden />Passkeys
          </h3>
          <p className={styles.subtitle}>Sign in with your fingerprint, face, device PIN, or a security key.</p>
        </div>
        {failed ? (
          <button type="button" className={styles.secondary} onClick={() => setAttempt(value => value + 1)}>Try again</button>
        ) : !keys ? (
          <span role="status" className="text-neutral-400">Checking passkeys…</span>
        ) : reauth ? (
          <Link className={styles.primary} href={signIn}>Sign in again</Link>
        ) : supported && !atLimit ? (
          <button type="button" id="add-passkey" className={styles.primary} onClick={() => open(null)}>
            <Plus size={16} aria-hidden /> Add passkey
          </button>
        ) : null}
      </div>
      {failed && <p role="alert" className={`${styles.error} mt-4`}>Couldn’t load your passkeys.</p>}
      {keys && (
        <>
          {reauth && <p className="mt-4 text-blue-200">For your security, sign in again to add or remove passkeys.</p>}
          {supported === false && <p className="mt-4 text-neutral-300">Open CTFGuide in a browser that supports passkeys over HTTPS to add one.</p>}
          {atLimit && <p className={`${styles.subtitle} mt-4`}>You have 10 passkeys. Remove one to add another.</p>}
          {keys.length > 0 && (
            <ul aria-label="Saved passkeys" className="mt-5">
              {keys.map(key => (
                <li key={key.id} className="flex items-center gap-3 border-t border-white/10 pt-4 [&:not(:last-child)]:pb-4">
                  <KeyRound className="hidden shrink-0 text-neutral-400 sm:block" size={18} aria-hidden />
                  <div className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                    <p className="font-medium text-white">{key.name}</p>
                    <p className="mt-1 text-[13px] text-neutral-400">
                      Added {date(key.createdAt)} · {key.lastUsedAt ? 'Last used ' + date(key.lastUsedAt) : 'Never used'}
                    </p>
                  </div>
                  {!reauth && (
                    <button type="button" className="min-h-10 px-1 text-rose-300 hover:underline"
                      aria-label={'Remove ' + key.name} onClick={() => open(key)}>Remove</button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </>
      )}
      <div role="status">{notice && <p className={`${styles.success} mt-4`}><Check size={17} aria-hidden />{notice}</p>}</div>
      {action && <PasskeyDialog username={username} target={action.target}
        verification={verification} setVerification={setVerification} onClose={() => setAction(null)} onSaved={saved} />}
    </section>
  );
}
