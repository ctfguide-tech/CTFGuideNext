import { Check, CircleCheck, Crown, Layers, Minus } from 'lucide-react';
import styles from './Settings.module.css';

const FEATURES = [
  { label: 'All Premium modules and AI lessons', standard: 'Free modules and selected AI lessons' },
  { label: 'Access to the challenge catalog' },
  { label: 'Up to 3 terminals at once', standard: '1 terminal at a time' },
  { label: 'No ads', standard: 'Limited ads' },
  { label: 'Custom banner images', proOnly: true },
  { label: 'Longer terminal sessions', proOnly: true },
  { label: 'Pro badge and colored username', proOnly: true },
  { label: 'Early access to beta features', proOnly: true },
];

export function PlanCard({ pro = false, current, children }) {
  const Icon = pro ? Crown : Layers;
  const accent = pro ? 'text-amber-300' : 'text-blue-300';

  return (
    <section className={`${styles.panel} flex min-w-0 flex-col p-5 sm:p-6`}>
      <h3 className="flex items-center gap-2 text-lg font-[600]">
        <Icon className={accent} size={20} aria-hidden="true" />
        {pro ? 'Pro' : 'Standard'}
      </h3>
      <p className="mt-3 flex flex-wrap items-baseline gap-1.5">
        <span className="text-3xl font-bold leading-tight tracking-tight">
          {pro ? '$5' : 'Free'}
        </span>
        {pro && <span className="text-sm text-neutral-400">USD / month</span>}
      </p>
      <ul className="mt-5 grow space-y-3 border-t border-white/10 pt-5 text-sm leading-5">
        {FEATURES.map(({ label, standard, proOnly }) => {
          const included = pro || !proOnly;
          const Marker = included ? Check : Minus;
          return (
            <li key={label} className="flex gap-2.5">
              <Marker
                size={16}
                className={`mt-0.5 shrink-0 ${included ? accent : 'text-neutral-500'}`}
                aria-hidden="true"
              />
              <span className={included ? 'text-neutral-200' : 'text-neutral-400'}>
                {pro ? label : standard || label}
                {!included && <span className="sr-only"> (Pro only)</span>}
              </span>
            </li>
          );
        })}
      </ul>
      {current && (
        <p className="mt-6 flex min-h-10 items-center justify-center gap-2 text-sm font-medium text-neutral-200">
          <CircleCheck size={17} className="text-emerald-300" aria-hidden="true" />
          Current plan
        </p>
      )}
      {children}
    </section>
  );
}

export default function FreeBox({ role }) {
  return <PlanCard current={role === 'USER'} />;
}
