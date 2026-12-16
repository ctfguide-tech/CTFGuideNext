import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { Dialog } from '@headlessui/react';
import { ArrowRight, Monitor, Plus, TerminalSquare, TriangleAlert, X } from 'lucide-react';
import { findSession, sessionTitle } from '@/utils/terminal-api';
import { lessonSlug } from '@/utils/proCheckout';
import { useProPlan } from '@/utils/useProPlan';
import { ProBenefitLink } from '@/components/nav/UpgradeProLink';
import { useTerminalWorkspace } from './useTerminalWorkspace';

const DesktopViewport = dynamic(() => import('./DesktopViewport'), { ssr: false });
const TerminalViewport = dynamic(() => import('./TerminalViewport'), { ssr: false });

function labelFor(item, sessions) {
  const title = sessionTitle(item);
  return sessions.filter((s) => sessionTitle(s) === title).length > 1
    ? `${title} · ${item.sessionId.slice(0, 4)}`
    : title;
}

function SessionLimitOffer() {
  const { pathname, query } = useRouter();
  const { plan, trialEligible } = useProPlan();
  if (plan && plan !== 'USER') return null;
  if (plan !== 'USER' || trialEligible !== true) {
    return (
      <ProBenefitLink className="mt-2">
        Keep up to 3 terminals open with Pro
      </ProBenefitLink>
    );
  }

  const lesson = pathname === '/learn/lessons/[id]' && lessonSlug(query.id);
  return (
    <div className="mt-4 rounded-lg border border-neutral-700 bg-neutral-950/50 px-3 py-2.5 text-sm">
      <p>Keep this session and run up to three terminals at once.</p>
      <Link
        href={lesson ? '/settings/billing?lesson=' + lesson : '/settings/billing'}
        className="inline-flex min-h-10 items-center gap-2 font-semibold text-amber-300 hover:text-amber-100"
      >
        Try Pro free for 2 days <ArrowRight size={15} aria-hidden />
      </Link>
      <p className="text-xs text-neutral-400">Card required. Renews automatically unless canceled.</p>
    </div>
  );
}

function ConfirmTerminalAction({ action, sessions, target, onConfirm, onCancel }) {
  const { kind, choices } = action;
  const cancelButton = useRef(null);
  const [selected, setSelected] = useState(choices.length === 1 ? choices[0].sessionId : '');
  const replacing = kind === 'replace';
  const restarting = kind === 'restart';
  const kindLabel = choices[0].desktop ? 'desktop' : 'terminal';
  const title = replacing ? (choices.some(item => item.desktop) ? 'Stop a session to continue?' : 'Stop a terminal to continue?') :
    (restarting ? 'Reset this ' : 'Stop this ') + kindLabel + '?';
  const button = replacing ? 'Stop and launch' : (restarting ? 'Reset ' : 'Stop ') + kindLabel;

  return (
    <Dialog open initialFocus={cancelButton} onClose={onCancel} className="relative z-[100]">
      <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" aria-hidden="true" />
      <div className="fixed inset-0 flex items-center justify-center overflow-y-auto p-4">
        <Dialog.Panel className="max-h-full w-full max-w-md overflow-y-auto rounded-xl border border-neutral-700 bg-neutral-900 p-5 text-left text-white shadow-xl">
          <div className="mb-3 flex items-center gap-2">
            <TriangleAlert aria-hidden="true" className="h-5 w-5 shrink-0 text-amber-400" />
            <Dialog.Title className="text-lg font-semibold">{title}</Dialog.Title>
          </div>
          <Dialog.Description className="break-words text-sm leading-6 text-neutral-300">
            {replacing && (choices.length > 1
              ? `Choose a session to stop before opening ${target}. `
              : `Your plan allows one running terminal. To launch ${target}, stop ${labelFor(choices[0], sessions)} first. `)}
            {!replacing && `${labelFor(choices[0], sessions)} will be ${restarting ? 'recreated' : 'stopped'}. `}
            All files and running processes in that session will be lost.
          </Dialog.Description>
          {replacing && choices.length === 1 && <SessionLimitOffer />}
          {choices.length > 1 && (
            <fieldset className="mt-4 grid gap-2">
              <legend className="sr-only">Select a terminal to stop</legend>
              {choices.map((item) => (
                <label key={item.sessionId} className="flex cursor-pointer items-center gap-3 rounded-lg border border-neutral-700 px-3 py-2 text-sm hover:bg-neutral-800">
                  <input type="radio" name="terminal" className="text-blue-500"
                    checked={item.sessionId === selected}
                    onChange={() => setSelected(item.sessionId)} />
                  <span className="min-w-0 flex-1 truncate">{labelFor(item, choices)}</span>
                  <span className="text-xs text-neutral-400">{item.minutesRemaining} min left</span>
                </label>
              ))}
            </fieldset>
          )}
          <div className="mt-5 flex flex-wrap justify-end gap-2 text-sm font-semibold">
            <button ref={cancelButton} type="button" onClick={onCancel}
              className="rounded-md border border-neutral-600 px-3 py-2 hover:bg-neutral-800">
              Cancel
            </button>
            <button type="button" disabled={!selected} onClick={() => onConfirm(selected)}
              className="rounded-md bg-red-600 px-3 py-2 hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-50">
              {button}
            </button>
          </div>
        </Dialog.Panel>
      </div>
    </Dialog>
  );
}

function SessionBar({ workspace, target, challengeId }) {
  const { session, catalog, busy, launch, attach, askToStop } = workspace;
  const { sessions, limit, multiSession } = catalog;
  const match = findSession(sessions, challengeId);
  const onTarget = match && session?.challengeId === challengeId &&
    !sessions.find((s) => s.sessionId === session.sessionId)?.needsRestart;
  const showLaunch = multiSession || !onTarget;
  const selectedRef = useRef(null);

  useEffect(() => {
    selectedRef.current?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }, [session?.sessionId]);

  if (!sessions.length || (!multiSession && onTarget)) return null;
  return (
    <div className="flex shrink-0 items-center gap-2 border-b border-neutral-800 bg-neutral-950 px-2 py-1.5 text-xs">
      <div role="group" aria-label="Running terminal sessions" className="flex min-w-0 flex-1 gap-1 overflow-x-auto">
        {sessions.map((item) => {
          const active = item.sessionId === session?.sessionId;
          const label = labelFor(item, sessions);
          const Icon = item.desktop ? Monitor : TerminalSquare;
          return (
            <div key={item.sessionId} ref={active ? selectedRef : null}
              className={`flex shrink-0 items-center rounded-md border ${active ? 'border-blue-500/50 bg-blue-500/15 text-blue-200' : 'border-transparent text-neutral-300 hover:bg-neutral-800'}`}>
              <button type="button" disabled={busy} aria-pressed={active}
                title={`${label} · ${item.minutesRemaining} min left`}
                onClick={() => !active && attach(item.sessionId)}
                className="flex max-w-[10rem] items-center gap-1.5 rounded-md py-2 pl-2 pr-1 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-400 sm:max-w-[13rem]">
                <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">{label}</span>
              </button>
              <button type="button" disabled={busy} onClick={() => askToStop(item)}
                className="rounded p-2 text-neutral-400 hover:bg-red-500/10 hover:text-red-300"
                title={`Stop ${label}`} aria-label={`Stop ${label}`}>
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          );
        })}
      </div>
      {multiSession && (
        <span className="shrink-0 tabular-nums text-neutral-400" title="Running terminals / session limit">
          {sessions.length}/{limit}
        </span>
      )}
      {showLaunch && (
        <button type="button" disabled={busy} onClick={() => match && !onTarget ? attach(match.sessionId) : launch(Boolean(onTarget))}
          aria-label={onTarget ? `New terminal for ${target}` : `Open ${target}`}
          title={onTarget ? `New terminal for ${target}` : `Open ${target}`}
          className="flex shrink-0 items-center gap-1 rounded-md bg-blue-600 px-2 py-2 font-medium text-white hover:bg-blue-500 disabled:opacity-50">
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          {onTarget ? 'New' : challengeId === 'playground' ? 'Playground' : challengeId.startsWith('learn-desktop-') ? 'This desktop' : challengeId.startsWith('learn-') ? 'This module' : 'This challenge'}
        </button>
      )}
    </div>
  );
}

function WorkspaceContent({ challengeId, challengeTitle, attachments, autoLaunch, resumeAny, onSessionChange, onPasteReady }) {
  const workspace = useTerminalWorkspace({ challengeId, autoLaunch, resumeAny });
  const { catalog, busy, error, minutes, session, confirmation } = workspace;
  const target = challengeTitle || sessionTitle({ challengeId });
  const needsRestart = catalog.sessions.find((s) => s.sessionId === session?.sessionId)?.needsRestart;
  const current = session?.challengeId === challengeId;
  const desktop = challengeId.startsWith('learn-desktop-');
  const Viewport = session?.desktop ? DesktopViewport : TerminalViewport;
  const location = session?.isRoot ? '/root' : '/home/ctfplayer';

  useEffect(() => {
    onSessionChange?.(current ? session : null);
  }, [current, session, onSessionChange]);

  return (
    <section aria-label={desktop ? 'Desktop workspace' : 'Terminal workspace'} className="flex h-full min-h-0 w-full min-w-0 flex-col bg-neutral-950 text-white">
      {!desktop && <SessionBar workspace={workspace} target={target} challengeId={challengeId} />}
      {error && (
        <div role="alert" className="shrink-0 bg-red-950 px-3 py-2 text-sm text-red-200">{error}</div>
      )}
      {needsRestart ? (
        <div className="shrink-0 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
          Save your work before resetting this older session to load the challenge files.
        </div>
      ) : current && attachments?.length > 0 && (
        <div className="shrink-0 px-3 py-1.5 text-xs text-neutral-300">
          Challenge files in <code className="text-blue-300">{location}</code>
        </div>
      )}
      {session ? (
        <div className="min-h-0 flex-1">
          <Viewport
            key={session.sessionId}
            session={session}
            minutesRemaining={minutes}
            disabled={busy}
            onReconnect={() => workspace.attach(session.sessionId)}
            onRestart={workspace.askToRestart}
            onTerminate={() => workspace.askToStop(session)}
            onPasteReady={current && !needsRestart && !busy ? onPasteReady : undefined}
          />
        </div>
      ) : (
        <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-3 p-4 text-center">
          {busy ? (
            <span role="status" className="text-sm text-neutral-300">{desktop ? 'Opening desktop…' : 'Connecting to terminal…'}</span>
          ) : (
            <button type="button" onClick={() => workspace.launch()}
              className="flex items-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold hover:bg-blue-500">
              <TerminalSquare className="h-4 w-4" aria-hidden="true" />
              {desktop ? 'Launch desktop' : 'Launch terminal'}
            </button>
          )}
        </div>
      )}
      {confirmation && (
        <ConfirmTerminalAction action={confirmation} sessions={catalog.sessions}
          target={target} onCancel={workspace.dismiss} onConfirm={workspace.confirm} />
      )}
    </section>
  );
}

// A route change must detach the old PTY, clear pending confirmations and fetch
// a fresh ticket. Never show the previous challenge's files under a new title.
export default function TerminalWorkspace({ challengeId, ...props }) {
  if (!challengeId) return null;
  return <WorkspaceContent key={challengeId} challengeId={String(challengeId)} {...props} />;
}
