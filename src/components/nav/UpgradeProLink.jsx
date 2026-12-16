import Link from 'next/link';
import { Crown } from 'lucide-react';

export function UpgradeProLink({ role }) {
  if (role !== 'USER') return null;

  return (
    <Link
      href="/settings/billing"
      className="inline-flex h-9 items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-amber-200/80 bg-gradient-to-br from-amber-100 via-amber-300 to-amber-400 px-3 text-sm font-[600] text-amber-950 shadow-sm shadow-amber-500/10 transition-[filter,box-shadow] hover:shadow-md hover:shadow-amber-500/20 hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-300"
    >
      <Crown className="h-4 w-4" strokeWidth={2.25} aria-hidden="true" />
      Upgrade to Pro
    </Link>
  );
}
