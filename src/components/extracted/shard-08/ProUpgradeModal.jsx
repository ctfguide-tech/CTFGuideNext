import Link from 'next/link';
import { Dialog } from '@headlessui/react';
import { ArrowRight, Check, Crown } from 'lucide-react';
import styles from '@/components/settingComponents/Settings.module.css';

const INCLUDED_FEATURES = [
  'Up to 3 terminals at once',
  'Longer terminal sessions',
  'Custom profile banner',
  'Pro badge and username color',
];

export function ProUpgradeModal({ open, onClose, dirty }) {
  return (
    <Dialog open={open} onClose={onClose} className={`${styles.dialog} fixed inset-0 z-50 overflow-y-auto`}>
      <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" aria-hidden="true" />
      <div className="relative flex min-h-full items-center justify-center p-4">
        <Dialog.Panel className={`${styles.panel} w-full max-w-md p-6 sm:p-7`}>
          <Crown size={25} className="mb-4 text-amber-300" aria-hidden="true" />
          <Dialog.Title className={styles.heading}>Customize your banner with Pro</Dialog.Title>
          <Dialog.Description className={styles.subtitle}>
            CTFGuide Pro includes these benefits for $5 USD per month.
          </Dialog.Description>
          <ul className="my-6 space-y-3">
            {INCLUDED_FEATURES.map((feature) => (
              <li key={feature} className="flex items-center gap-3">
                <Check size={17} className="shrink-0 text-amber-300" aria-hidden="true" />
                {feature}
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap justify-end gap-3 border-t border-white/10 pt-5">
            <button type="button" onClick={onClose} className={styles.secondary}>Cancel</button>
            <Link
              href="/settings/billing"
              className={styles.primary}
              target={dirty ? '_blank' : undefined}
              rel={dirty ? 'noopener noreferrer' : undefined}
            >
              View plans <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </Dialog.Panel>
      </div>
    </Dialog>
  );
}
