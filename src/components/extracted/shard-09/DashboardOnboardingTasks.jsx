import { useState } from 'react';
import Link from 'next/link';
import s from '@/components/dashboard/Dashboard.module.css';
import { Circle, CircleCheck, X } from 'lucide-react';

export function DashboardOnboardingTasks({ account, streak }) {
  const [hidden, setHidden] = useState(false);
  if (hidden || !account || !streak || (account.profileImage && streak.totalSolves > 0)) return null;

  const tasks = [
    { href: '/settings', title: 'Add a profile picture', done: Boolean(account.profileImage) },
    { href: '/practice', title: 'Solve your first challenge', done: streak.totalSolves > 0 },
  ];

  return (
    <section className={`relative ${s.panel}`}>
      <h2 className="text-lg font-[610] tracking-tight">Onboarding Tasks</h2>
      <button type="button" onClick={() => setHidden(true)} aria-label="Hide getting started" className="absolute right-2 top-2 rounded-lg p-2 text-neutral-400 hover:bg-neutral-800 hover:text-white">
        <X size={18} aria-hidden="true" />
      </button>
      <div className="mt-3 flex flex-wrap gap-x-7 gap-y-2">
        {tasks.map(({ href, title, done }) => {
          const Icon = done ? CircleCheck : Circle;
          return (
            <Link key={title} href={href} className="inline-flex items-center gap-2 text-sm text-neutral-300 hover:text-white">
              <Icon className={done ? 'text-emerald-300' : 'text-neutral-500'} size={16} aria-hidden="true" />
              <span className={done ? 'text-neutral-400 line-through' : ''}>{title}</span>
              {done && <span className="sr-only">completed</span>}
            </Link>
          );
        })}
      </div>
    </section>
  );
}
