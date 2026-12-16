import Link from 'next/link';
import { useContext } from 'react';
import { ArrowRight, Crown } from 'lucide-react';
import { useProPlan } from '@/utils/useProPlan';
import { Context } from '@/context';

export function ProBenefitLink({ children, className = '' }) {
  const { role } = useContext(Context);
  if (role !== 'USER') return null;

  return (
    <Link
      href="/settings/billing"
      className={`group inline-flex min-h-10 max-w-full items-center gap-2 rounded-md text-sm font-medium text-amber-300 transition-colors hover:text-amber-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 ${className}`}
    >
      <Crown className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span>{children}</span>
      <ArrowRight className="h-4 w-4 shrink-0 motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5" aria-hidden="true" />
    </Link>
  );
}

export function UpgradeProLink({ role }) {
  const { trialEligible, premium } = useProPlan({ enabled: role === 'USER' });
  if (role !== 'USER' || premium) return null;

  return (
    <Link
      href="/settings/billing"
      className="inline-flex h-9 items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-amber-200/80 bg-gradient-to-br from-amber-100 via-amber-300 to-amber-400 px-3 text-sm font-[600] text-amber-950 shadow-sm shadow-amber-500/10 transition-[filter,box-shadow] hover:shadow-md hover:shadow-amber-500/20 hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-300"
    >
      <Crown className="h-4 w-4" strokeWidth={2.25} aria-hidden="true" />
      {trialEligible ? 'Try Pro free' : 'Upgrade to Pro'}
    </Link>
  );
}
