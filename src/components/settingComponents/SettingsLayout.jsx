import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useContext, useEffect, useState } from 'react';
import { Dialog } from '@headlessui/react';
import { Check, CircleAlert, CreditCard, Mail, ShieldCheck, UserRound } from 'lucide-react';
import { StandardNav } from '@/components/StandardNav';
import { Footer } from '@/components/Footer';
import { Context } from '@/context';
import styles from './Settings.module.css';

const sections = {
  profile: { label: 'Profile', href: '/settings', icon: UserRound },
  security: { label: 'Security', href: '/settings/security', icon: ShieldCheck },
  preferences: { label: 'Email preferences', short: 'Email', href: '/settings/preferences', icon: Mail },
  billing: { label: 'Billing', href: '/settings/billing', icon: CreditCard },
};

export function SettingsLayout({ section, dirty, children }) {
  const router = useRouter();
  const [destination, setDestination] = useState('');
  const { username, loadingAccount } = useContext(Context);
  const needsAccount = section === 'security' || section === 'billing';

  // Next links, including the main navigation, do not fire beforeunload.
  function guardLink(event) {
    if (!dirty || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest('a[href]');
    if (!link || link.target === '_blank' || link.hasAttribute('download') || link.origin !== location.origin) return;
    if (link.getAttribute('aria-current') === 'page') return;
    if (link.pathname === location.pathname && link.search === location.search) return;
    event.preventDefault();
    setDestination(link.pathname + link.search + link.hash);
  }

  useEffect(() => {
    if (!dirty) return;
    function warnBeforeLeaving(event) {
      event.preventDefault();
      event.returnValue = true;
    }
    window.addEventListener('beforeunload', warnBeforeLeaving);
    return () => window.removeEventListener('beforeunload', warnBeforeLeaving);
  }, [dirty]);

  return (
    <div className="flex min-h-screen flex-col" onClickCapture={guardLink}>
      <Head>
        <title>{`${sections[section].label} settings | CTFGuide`}</title>
      </Head>
      <StandardNav />
      <main className={styles.layout}>
        <div className={styles.sidebar}>
          <h1>Settings</h1>
          <nav aria-label="Settings" className={styles.nav}>
            {Object.entries(sections).map(([key, { href, label, short, icon: Icon }]) => (
              <Link
                key={key}
                href={href}
                aria-current={section === key ? 'page' : undefined}
                aria-label={label}
                onNavigate={section === key ? (event) => event.preventDefault() : undefined}
              >
                <Icon aria-hidden="true" size={19} />
                {short ? <><span className="hidden sm:inline">{label}</span><span className="sm:hidden">{short}</span></> : label}
              </Link>
            ))}
          </nav>
        </div>
        <div className="min-w-0">
          {needsAccount && !username ? (
            <SettingsLoading failed={!loadingAccount} label="account" retry={() => router.reload()} />
          ) : children}
        </div>
      </main>
      <Dialog open={Boolean(destination)} onClose={() => setDestination('')} className={`${styles.dialog} fixed inset-0 z-50 overflow-y-auto`}>
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" aria-hidden="true" />
        <div className="relative flex min-h-full items-center justify-center p-4">
          <Dialog.Panel className={`${styles.panel} w-full max-w-md p-6`}>
            <Dialog.Title className={styles.heading}>Discard changes?</Dialog.Title>
            <Dialog.Description className={styles.subtitle}>
              If you leave this page, your unsaved changes will be lost.
            </Dialog.Description>
            <div className="mt-6 flex flex-wrap justify-end gap-3">
              <button type="button" className={styles.secondary} onClick={() => setDestination('')}>Keep editing</button>
              <button type="button" className={styles.primary} onClick={() => router.push(destination)}>Discard changes</button>
            </div>
          </Dialog.Panel>
        </div>
      </Dialog>
      <Footer />
    </div>
  );
}

export function SettingsLoading({ failed, retry, label }) {
  if (failed) {
    return (
      <div className={`${styles.panel} flex flex-wrap items-center justify-between gap-4 p-6`}>
        <p role="alert" className={styles.error}>Couldn’t load your {label}.</p>
        <button type="button" className={styles.secondary} onClick={retry}>Try again</button>
      </div>
    );
  }
  return (
    <div role="status" className={`${styles.panel} space-y-6 p-6 motion-safe:animate-pulse`}>
      <span className="sr-only">Loading your {label}…</span>
      <div className="h-20 rounded-lg bg-white/5" />
      <div className="h-5 w-1/3 rounded bg-white/10" />
      <div className="h-12 rounded-lg bg-white/5" />
    </div>
  );
}

export function SettingsActions({ id, dirty, status, discard, submit = 'Save changes', success = 'Changes saved', error }) {
  const saving = status === 'saving';
  return (
    <div className={styles.actions} data-sticky={Boolean(discard && (dirty || status === 'saved'))}>
      {error ? (
        <p className={styles.error} role="alert"><CircleAlert size={16} aria-hidden="true" />{error}</p>
      ) : (
        <p role="status" className={styles.success}>
          {status === 'saved' && <><Check size={17} aria-hidden="true" />{success}</>}
        </p>
      )}
      {dirty && discard && (
        <button id="discard" className={styles.secondary} type="button" disabled={saving} onClick={discard}>
          Discard
        </button>
      )}
      <button type="submit" id={id} className={styles.primary} disabled={!dirty || saving}>
        {saving ? 'Saving…' : submit}
      </button>
    </div>
  );
}
