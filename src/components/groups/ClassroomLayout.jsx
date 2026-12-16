import { useEffect, useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { Dialog } from '@headlessui/react';
import { ChevronRight, Copy, Check, X } from 'lucide-react';
import { StandardNav } from '@/components/StandardNav';
import { Footer } from '@/components/Footer';
import request from '@/utils/request';
import ClassroomNav from './classroomNav';
import s from './Classroom.module.css';

export function api(path, method = 'GET', body, signal) {
  return request(process.env.NEXT_PUBLIC_API_URL + path, method, body, {
    signal,
  });
}

export function failure(response, fallback) {
  return (
    [response?.message, response?.error].find(
      (m) => typeof m === 'string' && m.length < 220,
    ) || fallback
  );
}

export function Page({ title, children, narrow }) {
  return (
    <div className="flex min-h-screen flex-col">
      <Head>
        <title>{title + ' | CTFGuide'}</title>
      </Head>
      <StandardNav />
      <main className={s.layout}>
        <div className={narrow ? s.narrow : undefined}>{children}</div>
      </main>
      <Footer />
    </div>
  );
}

export function Crumbs({ classroom, children }) {
  return (
    <nav className={s.crumbs} aria-label="Breadcrumb">
      <Link href="/groups">Classrooms</Link>
      <ChevronRight size={15} aria-hidden />
      {classroom && (
        <>
          <Link
            href={`/groups/${encodeURIComponent(classroom.classCode)}/home`}
          >
            {classroom.name || classroom.classCode}
          </Link>
          <ChevronRight size={15} aria-hidden />
        </>
      )}
      <span aria-current="page">{children}</span>
    </nav>
  );
}

export function Notice({ children, retry }) {
  return (
    <div className={s.notice} role={retry ? 'alert' : 'status'}>
      {children}
      {retry && (
        <button type="button" className={s.link} onClick={retry}>
          Try again
        </button>
      )}
    </div>
  );
}

export function Modal({ title, onClose, children, busy, initialFocus }) {
  return (
    <Dialog
      open
      onClose={busy ? () => {} : onClose}
      initialFocus={initialFocus}
      className={s.overlay}
    >
      <Dialog.Panel className={s.dialog}>
        <Dialog.Title>{title}</Dialog.Title>
        <button
          type="button"
          disabled={busy}
          className={s.iconButton}
          onClick={onClose}
          aria-label="Close"
        >
          <X size={19} aria-hidden />
        </button>
        {children}
      </Dialog.Panel>
    </Dialog>
  );
}

export function CopyButton({ value, label }) {
  const [state, setState] = useState('');
  useEffect(() => {
    if (!state) return;
    const timer = setTimeout(() => setState(''), 2600);
    return () => clearTimeout(timer);
  }, [state]);
  return (
    <button
      className={s.link}
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          setState('Copied');
        } catch {
          setState('Select and copy manually');
        }
      }}
      aria-live="polite"
    >
      {state === 'Copied' ? (
        <Check size={16} aria-hidden />
      ) : (
        <Copy size={16} aria-hidden />
      )}
      {state || label}
    </button>
  );
}

export function ClassroomPage({ title, children }) {
  const {
    query: { group },
  } = useRouter();
  const [revision, setRevision] = useState(0);
  const [result, setResult] = useState(null);
  useEffect(() => {
    if (!group) return;
    const controller = new AbortController();
    const { signal } = controller;
    const code = encodeURIComponent(group);
    async function load() {
      const details = await api(
        '/classroom/classroom-by-classcode/' + code,
        'GET',
        null,
        signal,
      );
      if (signal.aborted) return;
      let teacher = details?.isTeacher;
      if (details?.success && typeof teacher !== 'boolean') {
        const role = await api('/classroom/auth/' + code, 'GET', null, signal);
        if (role?.success) teacher = role.isTeacher;
      }
      if (signal.aborted) return;
      const classroom =
        details?.success &&
        details.body?.classCode &&
        typeof teacher === 'boolean'
          ? details.body
          : null;
      setResult({ group, classroom, teacher, revision });
    }
    load();
    return () => controller.abort();
  }, [group, revision]);
  const reload = () => setRevision((v) => v + 1);
  const ready = result?.group === group && result?.revision === revision;
  const classroom = ready && result.classroom;
  return (
    <Page title={classroom ? `${title} · ${classroom.name}` : title}>
      <Crumbs classroom={title === 'Overview' ? null : classroom}>
        {title === 'Overview' ? classroom?.name || 'Overview' : title}
      </Crumbs>
      {!ready ? (
        <Notice>Loading classroom…</Notice>
      ) : !classroom ? (
        <Notice retry={reload}>
          We couldn’t open this classroom. Check that you’re a member.
        </Notice>
      ) : (
        <div key={group}>
          <ClassroomNav
            classCode={classroom.classCode}
            isTeacher={result.teacher}
          />
          {children({ classroom, isTeacher: result.teacher, reload })}
        </div>
      )}
    </Page>
  );
}
