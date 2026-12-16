import { useEffect, useState } from 'react';
import { Dialog } from '@headlessui/react';
import { ArrowUpRight, CircleCheck } from 'lucide-react';
import Confetti from 'react-confetti';
import Image from 'next/image';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { lessonSlug, savedCheckoutLesson, saveCheckoutLesson } from '@/utils/proCheckout';
import { useProPlan } from '@/utils/useProPlan';
import { SettingsLayout } from '@/components/settingComponents/SettingsLayout';
import FreeBox from '@/components/settingComponents/FreeBox';
import UpgradeBox from '@/components/settingComponents/UpgradeBox';
import styles from '@/components/settingComponents/Settings.module.css';

const BILLING_PORTAL = 'https://billing.stripe.com/p/login/28o4i86t419hh1K3cc';

function SubscribeDialog({ premium, lesson }) {
  const router = useRouter();
  const [viewport, setViewport] = useState(null);
  const open = router.query.payment === 'true';

  useEffect(() => {
    if (open && premium && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setViewport({ width: window.innerWidth, height: window.innerHeight });
    }
  }, [open, premium]);

  function close() {
    const query = { ...router.query };
    delete query.payment;
    if (lesson) query.lesson = lesson;
    saveCheckoutLesson('');
    router.replace({ pathname: router.pathname, query }, undefined, { shallow: true, scroll: false });
  }

  return (
    <Dialog open={open} onClose={close} className={`${styles.dialog} fixed inset-0 z-50`}>
      <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" aria-hidden="true" />
      {premium && viewport && (
        <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
          <Confetti {...viewport} recycle={false} numberOfPieces={175} />
        </div>
      )}
      <div className="fixed inset-0 overflow-y-auto">
        <div className="flex min-h-full items-center justify-center p-4">
          <Dialog.Panel className={`${styles.panel} w-full max-w-sm p-6 text-center text-white sm:p-8`}>
            <Image
              src="/FancyKana.png"
              alt=""
              width={112}
              height={112}
              className="mx-auto mb-5 h-28 w-28 object-contain"
            />
            <Dialog.Title className="text-2xl font-[600] leading-tight tracking-tight">
              {premium ? <>Welcome to <span className="text-amber-300">CTFGuide Pro!</span></> : 'Confirming your upgrade'}
            </Dialog.Title>
            <Dialog.Description className="mt-2 text-sm text-neutral-300">
              {premium
                ? 'CTFGuide Premium is active. You can now open every module and AI lesson.'
                : 'We’re checking your subscription. If your lesson is still locked, refresh billing in a moment.'}
            </Dialog.Description>
            {lesson && (
              <Link
                href={`/learn/lessons/${lesson}`}
                onClick={() => saveCheckoutLesson('')}
                className={`${styles.primary} mt-6 w-full`}
              >
                Return to lesson
              </Link>
            )}
            <button type="button" onClick={close} className={`${lesson ? styles.secondary : styles.primary} ${lesson ? 'mt-2' : 'mt-6'} w-full`}>
              Close
            </button>
          </Dialog.Panel>
        </div>
      </div>
    </Dialog>
  );
}

export default function Billing() {
  const router = useRouter();
  const confirming = router.query.payment === 'true';
  const { role, premium, plan } = useProPlan({ confirming });
  const [savedLesson, setSavedLesson] = useState('');

  useEffect(() => {
    if (confirming) setSavedLesson(savedCheckoutLesson());
  }, [confirming]);

  const lesson = lessonSlug(router.query.lesson) || (confirming ? savedLesson : '');

  return (
    <SettingsLayout section="billing">
      <div className="mb-6">
        <h2 className={styles.heading}>Billing</h2>
        <p className={styles.subtitle}>CTFGuide Premium is included with Pro. Unlock all modules and AI lessons across every learning path.</p>
        {lesson && (
          <Link href={`/learn/lessons/${lesson}`} className="mt-3 inline-flex items-center gap-1 text-sm text-blue-300 hover:underline">
            Return to lesson <ArrowUpRight size={15} aria-hidden="true" />
          </Link>
        )}
      </div>
      {(premium || (role && role !== 'USER')) && (
        <div className={`${styles.panel} mb-5 flex flex-wrap items-center justify-between gap-4 p-5`}>
          <p className="flex items-center gap-2 text-sm font-medium">
            {premium ? (
              <>
                <CircleCheck size={18} className="text-emerald-300" aria-hidden="true" />
                CTFGuide Premium is active
              </>
            ) : 'Stripe billing portal'}
          </p>
          <a href={BILLING_PORTAL} className={styles.secondary}>
            Manage subscription <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        </div>
      )}
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,18rem),1fr))] gap-5">
        <FreeBox role={plan} />
        <UpgradeBox role={confirming && !premium ? '' : plan} lesson={lesson} />
      </div>
      <SubscribeDialog premium={premium} lesson={lesson} />
    </SettingsLayout>
  );
}
