import Link from 'next/link';
import {
  ArrowRight, ArrowUpRight, Braces, Eye, FileSearch, Globe, Image, KeyRound,
  Puzzle, Shield, Terminal, Wrench,
} from 'lucide-react';

const categories = {
  cryptography: KeyRound,
  web: Globe,
  steganography: Image,
  forensics: FileSearch,
  programming: Braces,
  'reverse engineering': Wrench,
  basic: Terminal,
  pwn: Shield,
};

const difficultyColors = {
  BEGINNER: 'text-blue-300',
  EASY: 'text-emerald-300',
  MEDIUM: 'text-amber-300',
  HARD: 'text-red-300',
  INSANE: 'text-violet-300',
  IMPOSSIBLE: 'text-fuchsia-300',
};

function ChallengePick({ challenge }) {
  const { id, title, category, creator, difficulty, views } = challenge;
  const topic = (Array.isArray(category) ? category[0] : category)?.toLowerCase() || 'Other';
  const Icon = Object.hasOwn(categories, topic) ? categories[topic] : Puzzle;
  return (
    <Link href={`/challenges/${id}`} className="group flex min-w-0 flex-col rounded-2xl border border-white/10 bg-[#1e1f1e] p-5 transition-colors hover:border-blue-400/60 hover:bg-[#232423]">
      <div className="flex items-center justify-between gap-2 text-sm">
        <span className="flex min-w-0 items-center gap-2 capitalize text-neutral-300">
          <Icon size={17} className="shrink-0 text-blue-300" aria-hidden="true" />
          <span className="truncate">{topic}</span>
        </span>
        {difficulty && <span className={`shrink-0 text-xs font-medium capitalize ${difficultyColors[difficulty] || 'text-neutral-300'}`}>{difficulty.toLowerCase()}</span>}
      </div>
      <h3 className="my-4 flex grow items-start justify-between gap-3 text-xl font-[600] leading-snug">
        <span className="[overflow-wrap:anywhere]">{title}</span>
        <ArrowUpRight aria-hidden="true" className="mt-1 shrink-0 text-neutral-500 group-hover:text-blue-300" size={19} />
      </h3>
      <div className="flex items-center justify-between gap-3 text-xs text-neutral-400">
        <span className="truncate">{creator && `by ${creator}`}</span>
        {Number.isFinite(views) && <span className="flex items-center gap-1"><Eye size={14} aria-hidden="true" /> {views.toLocaleString()}<span className="sr-only"> views</span></span>}
      </div>
    </Link>
  );
}

export function ChallengePicks({ title, items, showBrowse = false }) {
  return (
    <section>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xl font-[600] tracking-tight sm:text-2xl">{title}</h2>
        {showBrowse && (
          <Link href="/practice" className="inline-flex items-center gap-1.5 text-sm text-blue-300 hover:underline">
            Browse all <ArrowRight size={15} aria-hidden="true" />
          </Link>
        )}
      </div>
      {items?.length === 0 ? (
        <p className="text-sm text-neutral-400">No challenges to show right now.</p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {items ? items.map((challenge) => (
            <ChallengePick key={challenge.id} challenge={challenge} />
          )) : (
            <>
              <div className="h-36 rounded-2xl bg-white/5 motion-safe:animate-pulse" />
              <div className="h-36 rounded-2xl bg-white/5 motion-safe:animate-pulse" />
            </>
          )}
        </div>
      )}
    </section>
  );
}
