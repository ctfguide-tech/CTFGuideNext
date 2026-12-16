import Head from 'next/head';
import { useContext } from 'react';
import { Context } from '@/context';
import { StandardNav } from '@/components/StandardNav';
import { Footer } from '@/components/Footer';
import ReportForm from '@/components/dashboard/Report';
import s from '@/components/dashboard/Report.module.css';

export default function Support() {
  const { username, loadingAccount } = useContext(Context);
  return (
    <div className={s.page}>
      <Head><title>Help &amp; support | CTFGuide</title></Head>
      <StandardNav />
      <main className={s.main}>
        <header className={s.header}>
          <h1>Help &amp; support</h1>
          <p>Ask a question, report an issue or suggest an improvement.</p>
        </header>
        {username ? (
          <ReportForm key={username} />
        ) : loadingAccount ? (
          <p role="status">Loading your account…</p>
        ) : (
          <p role="alert">
            We couldn’t load your account. <button type="button" onClick={() => location.reload()}>Try again</button>
            {' '}or email <a href="mailto:support@ctfguide.com">support@ctfguide.com</a>.
          </p>
        )}
      </main>
      <Footer />
    </div>
  );
}
