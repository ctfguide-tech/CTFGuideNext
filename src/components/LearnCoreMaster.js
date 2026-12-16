import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { MarkDone } from '@/components/learn/MarkDone';
import { FlagIcon } from '@heroicons/react/20/solid';
import api from '@/utils/terminal-api';
import { getCookie } from '@/utils/request';

const TerminalViewport = dynamic(
  () => import('@/components/terminal/TerminalViewport'),
  { ssr: false }
);

export function LearnCoreMaster({ title, children = [] }) {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const bootLessonTerminal = async () => {
    const token = getCookie();
    if (!token) {
      setError('Please login to launch an interactive terminal workspace.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const created = await api.createSession('playground', token);
      if (created?.wsUrl) {
        setSession(created);
      } else {
        setError('Unable to connect to terminal service.');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    bootLessonTerminal();
  }, []);

  return (
    <div className="mx-auto h-full overflow-hidden">
      <div className="my-auto ml-4 flex px-4 py-4 pb-7">
        <h1 className="my-auto mt-3 flex text-2xl">
          {title}
          <FlagIcon className="ml-2 mt-1 h-6 text-blue-500" />
        </h1>

        <div className="my-auto ml-auto mt-3 flex">
          <MarkDone sublesson={4} section={1} href={'../'} />

          <a
            href="../"
            className="my-auto ml-4 rounded-md bg-red-600 px-3 py-1 text-sm font-bold text-white hover:bg-red-500"
          >
            Exit Lab
          </a>
        </div>
      </div>

      <div className="grid h-screen max-h-screen resize-x grid-cols-2 gap-0 md:grid-cols-2 lg:grid-cols-2">
        {children}
        <div className="flex h-[560px] flex-col overflow-hidden bg-neutral-950">
          {session ? (
            <TerminalViewport
              session={session}
              onReconnect={async () => {
                const token = getCookie();
                const refreshed = await api.getSession(session.sessionId, token);
                if (refreshed?.wsUrl) setSession(refreshed);
                return refreshed;
              }}
              onRestart={async () => {
                const token = getCookie();
                const restarted = await api.restartSession(session.sessionId, token);
                if (restarted?.wsUrl) setSession(restarted);
              }}
              onTerminate={async () => {
                const token = getCookie();
                await api.terminateSession(session.sessionId, token);
                setSession(null);
              }}
            />
          ) : (
            <div className="flex h-full flex-col items-center justify-center p-6 text-center text-white">
              {loading ? (
                <p className="text-neutral-300">Booting isolated Ubuntu workspace...</p>
              ) : (
                <>
                  {error && <p className="mb-3 text-sm text-amber-400">{error}</p>}
                  <button
                    type="button"
                    onClick={bootLessonTerminal}
                    className="rounded bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500"
                  >
                    Launch Terminal
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
