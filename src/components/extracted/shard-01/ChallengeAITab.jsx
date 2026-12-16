import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { toast } from 'react-toastify';
import ReactMarkdown from 'react-markdown';
import { fetchJson } from '@/utils/request';

const baseUrl = process.env.NEXT_PUBLIC_API_URL;

const STARTER_PROMPTS = [
  'How should I approach this challenge?',
  'What cybersecurity concepts are relevant here?',
  'What tools or techniques should I explore first?',
];

function formatNumber(value) {
  return Number(value || 0).toLocaleString();
}

function TokenBudgetBadge({ usage }) {
  if (!usage) return null;

  if (usage.unlimited) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-500/40 bg-blue-500/15 px-2.5 py-1 text-xs font-medium text-blue-300">
        <i className="fas fa-infinity" aria-hidden="true" />
        Pro · Unlimited AI
      </span>
    );
  }

  const limit = usage.tokenLimit || 1;
  const remaining = Math.max(0, usage.tokensRemaining ?? 0);
  const usedPct = Math.min(100, Math.round(((usage.tokensUsed || 0) / limit) * 100));
  const isLow = remaining <= Math.ceil(limit * 0.15);

  return (
    <div className="flex items-center gap-2">
      <div className="flex flex-col items-end">
        <span className={`text-xs font-medium ${isLow ? 'text-amber-300' : 'text-neutral-300'}`}>
          {formatNumber(remaining)} / {formatNumber(limit)} tokens left
        </span>
        <div className="mt-1 h-1.5 w-28 overflow-hidden rounded-full bg-neutral-700">
          <div
            className={`h-full transition-all ${isLow ? 'bg-amber-400' : 'bg-orange-400'}`}
            style={{ width: `${usedPct}%` }}
          />
        </div>
      </div>
      <Link
        href="/settings/billing"
        className="rounded-md bg-blue-600 px-2.5 py-1 text-xs font-medium text-white transition-colors hover:bg-blue-500"
      >
        Go Pro
      </Link>
    </div>
  );
}

export function AIPage(props) {
  // Acknowledgement, usage and unsent drafts belong to one challenge only.
  return <ChallengeTutor key={props.cache?.challenge?.id} {...props} />;
}

function ChallengeTutor({ cache, setCache }) {
  const challenge = cache?.challenge;
  const challengeId = challenge?.id;

  const [statusLoading, setStatusLoading] = useState(true);
  const [statusError, setStatusError] = useState('');
  const [usedAi, setUsedAi] = useState(false);
  const [solved, setSolved] = useState(false);
  const [usage, setUsage] = useState(null);
  const [acknowledged, setAcknowledged] = useState(false);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef(null);
  const pendingRequest = useRef(null);

  const messages = (challengeId && cache?.aiChats?.[challengeId]) || [];

  const updateMessages = (updater) => {
    if (!challengeId || !setCache) return;
    const prevChats = cache?.aiChats || {};
    const prevList = prevChats[challengeId] || [];
    const nextList = typeof updater === 'function' ? updater(prevList) : updater;
    setCache('aiChats', { ...prevChats, [challengeId]: nextList });
  };

  useEffect(() => {
    if (!challengeId) return undefined;

    let cancelled = false;
    const controller = new AbortController();
    setStatusLoading(true);
    setStatusError('');

    async function loadAiStatus() {
      try {
        const res = await fetchJson(
          `${baseUrl}/challenges/${encodeURIComponent(challengeId)}/ai`,
          {
            method: 'GET',
            includeAuth: true,
            signal: controller.signal,
          }
        );
        if (cancelled) return;
        if (res.ok && res.data?.success) {
          setUsedAi(Boolean(res.data.usedAi));
          setSolved(Boolean(res.data.solved));
          setUsage(res.data.usage || null);
          if (res.data.usedAi || res.data.solved) {
            setAcknowledged(true);
          }
        } else {
          setStatusError(res.data?.error || 'Could not load AI tutor status.');
        }
      } catch (error) {
        if (!cancelled && error?.name !== 'AbortError') {
          setStatusError('Could not load AI tutor status.');
        }
      } finally {
        if (!cancelled) {
          setStatusLoading(false);
        }
      }
    }

    loadAiStatus();

    return () => {
      cancelled = true;
      controller.abort();
      pendingRequest.current?.abort();
    };
  }, [challengeId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, sending]);

  const tokenLimitReached = Boolean(usage && !usage.unlimited && (usage.tokensRemaining ?? 0) <= 0);

  const sendMessage = async (rawText) => {
    const text = String(rawText ?? input).trim();
    if (!text || !challengeId || !acknowledged || sending || tokenLimitReached) return;
    const controller = new AbortController();
    pendingRequest.current = controller;

    const historyPayload = messages
      .filter((m) => !m.error)
      .slice(-10)
      .map((m) => ({ role: m.role, content: m.content }));

    const userMsg = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: text,
    };

    const nextMessages = [...messages, userMsg];
    updateMessages(nextMessages);
    setInput('');
    setSending(true);

    try {
      const res = await fetchJson(
        `${baseUrl}/challenges/${encodeURIComponent(challengeId)}/ai`,
        {
          method: 'POST',
          includeAuth: true,
          signal: controller.signal,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: text,
            history: historyPayload,
          }),
        }
      );

      if (controller.signal.aborted) return;
      if (res.ok && res.data?.success) {
        setUsedAi(true);
        setAcknowledged(true);
        if (res.data.usage) {
          setUsage(res.data.usage);
        }
        updateMessages([
          ...nextMessages,
          {
            id: `ai-${Date.now()}`,
            role: 'assistant',
            content: res.data.response,
          },
        ]);
        return;
      }

      if (res.data?.usage) {
        setUsage(res.data.usage);
      }

      const errorMessage =
        res.data?.error || 'CTFGuide AI could not respond right now. Please try again.';
      toast.error(errorMessage);
      updateMessages([
        ...nextMessages,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          content: errorMessage,
          error: true,
        },
      ]);
    } catch {
      if (controller.signal.aborted) return;
      const errorMessage = 'Network error reaching CTFGuide AI. Please try again.';
      toast.error(errorMessage);
      updateMessages([
        ...nextMessages,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          content: errorMessage,
          error: true,
        },
      ]);
    } finally {
      pendingRequest.current = null;
      setSending(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage(input);
  };

  if (!challengeId || statusLoading) {
    return (
      <div className="flex flex-1 min-h-0 items-center justify-center bg-neutral-800 p-6 text-neutral-300">
        <i className="fas fa-spinner fa-spin mr-2 text-orange-400" aria-hidden="true" />
        Loading CTFGuide AI...
      </div>
    );
  }

  if (statusError) {
    return (
      <div className="flex flex-1 min-h-0 flex-col items-center justify-center bg-neutral-800 p-6 text-center text-neutral-300">
        <i className="fas fa-exclamation-triangle mb-2 text-2xl text-amber-400" aria-hidden="true" />
        <p className="text-sm">{statusError}</p>
      </div>
    );
  }

  return (
    <div className="flex flex-1 min-h-0 flex-col bg-neutral-800 text-gray-50 overflow-hidden">
      {/* Header */}
      <div className="shrink-0 border-b border-neutral-700 bg-neutral-800/90 px-4 py-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-500/15 text-orange-400">
              <i className="fas fa-robot" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-base font-semibold leading-tight text-white">CTFGuide AI</h1>
              <p className="text-xs text-neutral-400">AI hints for this challenge</p>
            </div>
          </div>
          <TokenBudgetBadge usage={usage} />
        </div>

        {usedAi && !solved && (
          <div
            role="status"
            className="mt-2.5 flex items-center gap-2 rounded-md border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-xs text-amber-200"
          >
            <i className="fas fa-ban text-amber-400" aria-hidden="true" />
            <span>
              You used an AI hint. You can still solve this challenge for practice, but it won’t earn points.
            </span>
          </div>
        )}
      </div>

      {/* Confirmation Gate before first AI use */}
      {!acknowledged && !usedAi && !solved ? (
        <div className="flex flex-1 min-h-0 flex-col overflow-y-auto p-4">
          <div className="m-auto w-full max-w-lg shrink-0 rounded-lg border border-neutral-700 bg-neutral-900/80 p-5 shadow-lg">
            <div className="flex items-center gap-2 text-amber-400">
              <i className="fas fa-exclamation-triangle" aria-hidden="true" />
              <h2 className="text-lg font-semibold text-white">Before using CTFGuide AI</h2>
            </div>

            <p className="mt-2 text-sm text-neutral-300">
              CTFGuide AI can help you reason through{' '}
              <span className="font-medium text-white">{challenge?.title || 'this challenge'}</span>{' '}
              when you&apos;re stuck.
            </p>

            <ul className="mt-4 space-y-2.5 text-sm text-neutral-200">
              <li className="flex items-start gap-2.5">
                <i className="fas fa-ban mt-0.5 text-red-400" aria-hidden="true" />
                <span>
                  <strong className="text-white">Using an AI hint means zero points for this challenge.</strong>{' '}
                  You can still solve it for practice. Other challenges are unaffected.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <i className="fas fa-shield-alt mt-0.5 text-orange-400" aria-hidden="true" />
                <span>
                  Ask for a clue about what to try next. The tutor is designed to guide you without revealing the answer.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <i className="fas fa-bolt mt-0.5 text-blue-400" aria-hidden="true" />
                <span>
                  {usage?.unlimited ? (
                    <>
                      Your CTFGuide Pro plan includes unlimited AI hints.
                    </>
                  ) : (
                    <>
                      Free accounts include{' '}
                      {formatNumber(usage?.tokenLimit)} AI tokens. Pro includes unlimited AI hints.
                    </>
                  )}
                </span>
              </li>
            </ul>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                type="button"
                disabled={tokenLimitReached}
                onClick={() => setAcknowledged(true)}
                className="rounded-md bg-orange-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-orange-500 disabled:cursor-not-allowed disabled:bg-neutral-700 disabled:text-neutral-400"
              >
                {tokenLimitReached
                  ? 'Token limit reached'
                  : 'I understand, start tutor'}
              </button>
              {!usage?.unlimited && (
                <Link
                  href="/settings/billing"
                  className="rounded-md border border-blue-500/50 bg-blue-600/20 px-4 py-2 text-sm font-medium text-blue-300 transition-colors hover:bg-blue-600/30"
                >
                  Upgrade to Pro
                </Link>
              )}
            </div>
          </div>
        </div>
      ) : (
        <>
          {/* Chat Messages */}
          <div className="flex-1 min-h-0 space-y-3 overflow-y-auto p-4">
            <div className="flex items-start gap-2.5">
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-orange-500/15 text-orange-400">
                <i className="fas fa-robot text-xs" aria-hidden="true" />
              </div>
              <div className="max-w-[85%] rounded-lg border border-neutral-700 bg-neutral-900/80 px-3.5 py-2.5 text-sm text-neutral-200">
                <p>
                  Hi! I&apos;m your CTFGuide AI tutor for{' '}
                  <strong className="text-white">{challenge?.title || 'this challenge'}</strong>.
                  Tell me what you&apos;ve tried or where you&apos;re stuck, and I&apos;ll help
                  guide your next step without giving away the answer.
                </p>
              </div>
            </div>

            {messages.length === 0 && !tokenLimitReached && (
              <div className="flex flex-wrap gap-2 pl-9">
                {STARTER_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    disabled={sending}
                    onClick={() => sendMessage(prompt)}
                    className="rounded-full border border-neutral-600 bg-neutral-700/60 px-3 py-1.5 text-xs text-neutral-200 transition-colors hover:border-orange-400/60 hover:bg-neutral-700 hover:text-white disabled:opacity-50"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            )}

            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`flex max-w-[85%] items-start gap-2.5 ${
                    msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'
                  }`}
                >
                  {msg.role === 'assistant' && (
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-orange-500/15 text-orange-400">
                      <i className="fas fa-robot text-xs" aria-hidden="true" />
                    </div>
                  )}
                  <div
                    className={`rounded-lg px-3.5 py-2.5 text-sm ${
                      msg.role === 'user'
                        ? 'bg-blue-600 text-white'
                        : msg.error
                          ? 'border border-red-500/40 bg-red-500/10 text-red-200'
                          : 'border border-neutral-700 bg-neutral-900/80 text-neutral-100'
                    }`}
                  >
                    {msg.role === 'user' ? (
                      <p className="whitespace-pre-wrap break-words">{msg.content}</p>
                    ) : (
                      <div className="markdown max-w-none [overflow-wrap:anywhere]">
                        <ReactMarkdown disallowedElements={['img', 'a']} unwrapDisallowed>
                          {msg.content}
                        </ReactMarkdown>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}

            {sending && (
              <div className="flex items-start gap-2.5">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-orange-500/15 text-orange-400">
                  <i className="fas fa-robot text-xs" aria-hidden="true" />
                </div>
                <div className="rounded-lg border border-neutral-700 bg-neutral-900/80 px-3.5 py-2.5 text-xs text-neutral-400">
                  <i className="fas fa-circle-notch fa-spin mr-2 text-orange-400" aria-hidden="true" />
                  Thinking...
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Footer: Token Limit Banner or Chat Input */}
          <div className="shrink-0 border-t border-neutral-700 bg-neutral-900/70 p-3">
            {tokenLimitReached ? (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-blue-500/40 bg-blue-500/10 px-3.5 py-2.5">
                <div className="text-xs text-neutral-200">
                  <p className="font-semibold text-white">Free AI token limit reached</p>
                  <p className="mt-0.5 text-neutral-300">
                    Upgrade to CTFGuide Pro for unlimited AI tutor usage on all challenges.
                  </p>
                </div>
                <Link
                  href="/settings/billing"
                  className="shrink-0 rounded-md bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-500"
                >
                  Upgrade to Pro
                </Link>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="flex items-center gap-2">
                <label htmlFor="challenge-ai-input" className="sr-only">
                  Ask CTFGuide AI for a hint or explanation
                </label>
                <input
                  id="challenge-ai-input"
                  type="text"
                  value={input}
                  maxLength={2000}
                  disabled={sending}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Describe what you've tried or ask a question..."
                  className="min-w-0 flex-1 rounded-md border border-neutral-600 bg-neutral-800 px-3 py-2 text-sm text-white placeholder-neutral-400 focus:border-orange-500 focus:outline-none disabled:opacity-60"
                />
                <button
                  type="submit"
                  disabled={sending || !input.trim()}
                  className="rounded-md bg-orange-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-orange-500 disabled:cursor-not-allowed disabled:bg-neutral-700 disabled:text-neutral-400"
                >
                  {sending ? 'Sending...' : 'Send'}
                </button>
              </form>
            )}
          </div>
        </>
      )}
    </div>
  );
}
