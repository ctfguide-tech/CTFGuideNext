import Head from 'next/head';
import Link from 'next/link';
import { Dialog } from '@headlessui/react';
import { ChevronRight, X } from 'lucide-react';
import { StandardNav } from '@/components/StandardNav';
import { Footer } from '@/components/Footer';
import styles from './Studio.module.css';

export function StudioLayout({ title, back, children }) {
  return (
    <div className="flex min-h-screen flex-col">
      <Head>
        <title>{title + ' | CTFGuide'}</title>
      </Head>
      <StandardNav />
      <main className={styles.layout}>
        {back && (
          <nav className={styles.crumbs} aria-label="Breadcrumb">
            <Link href={back}>Creator Studio</Link>
            <ChevronRight size={16} aria-hidden />
            <span aria-current="page">{title}</span>
          </nav>
        )}
        {children}
      </main>
      <Footer />
    </div>
  );
}

export function Notice({ children, retry }) {
  return (
    <div className={styles.notice} role={retry ? 'alert' : 'status'}>
      {children}
      {retry && (
        <button type="button" onClick={retry} className={styles.link}>
          Try again
        </button>
      )}
    </div>
  );
}

export function StudioDialog({ title, close, busy, children }) {
  return (
    <Dialog open onClose={busy ? () => {} : close} className={styles.overlay}>
      <Dialog.Panel className={styles.dialog}>
        <div className={styles.row}>
          <Dialog.Title>{title}</Dialog.Title>
          <button
            type="button"
            className={styles.icon}
            aria-label="Close"
            disabled={busy}
            onClick={close}
          >
            <X size={20} aria-hidden />
          </button>
        </div>
        {children}
      </Dialog.Panel>
    </Dialog>
  );
}
