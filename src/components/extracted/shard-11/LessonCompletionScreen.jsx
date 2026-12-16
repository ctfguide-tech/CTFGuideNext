import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { m } from 'framer-motion';
import ReactConfetti from 'react-confetti';
import { useWindowSize } from 'react-use';

export function CompletionScreen({ onRestart }) {
  const { width, height } = useWindowSize();
  const [isConfettiActive, setIsConfettiActive] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const timer = setTimeout(() => setIsConfettiActive(false), 5000);
    return () => clearTimeout(timer);
  }, []);

  const handleRestart = () => {
    router.push(
      {
        pathname: router.pathname,
        query: {
          ...router.query,
          page: 1,
        },
      },
      undefined,
      { shallow: true }
    );
    onRestart();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm">
      {isConfettiActive && <ReactConfetti width={width} height={height} />}
      <div className="mx-4 w-full max-w-lg">
        <m.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="rounded-2xl border border-neutral-700/50 bg-gradient-to-br from-neutral-800 to-neutral-900 p-8 shadow-2xl"
        >
          <div className="text-center">
            <m.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: 'spring' }}
              className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-green-400 to-green-600"
            >
              <i className="fas fa-check text-3xl text-white" aria-hidden="true" />
            </m.div>

            <m.h2
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="mb-2 mt-6 text-2xl font-bold"
            >
              Lesson Completed! 🎉
            </m.h2>

            <m.p
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="mb-8 text-neutral-400"
            >
              Congratulations! You&apos;ve successfully completed this lesson.
            </m.p>

            <m.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="mb-8 grid grid-cols-2 gap-4"
            >
              <div className="rounded-xl bg-neutral-800/50 p-4">
                <div className="text-2xl font-bold text-green-400">100%</div>
                <div className="text-sm text-neutral-400">Completion</div>
              </div>
              <div className="rounded-xl bg-neutral-800/50 p-4">
                <div className="text-2xl font-bold text-blue-400">+50</div>
                <div className="text-sm text-neutral-400">XP Earned</div>
              </div>
            </m.div>

            <m.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.6 }}
              className="flex space-x-4"
            >
              <button
                type="button"
                onClick={handleRestart}
                className="flex-1 rounded-xl bg-neutral-700/50 px-6 py-3 transition-colors hover:bg-neutral-700"
              >
                <i className="fas fa-redo mr-2" aria-hidden="true" />
                Restart Lesson
              </button>
              <Link
                href="/learn/modules"
                className="flex-1 rounded-xl bg-blue-500 px-6 py-3 text-center transition-colors hover:bg-blue-600"
              >
                <i className="fas fa-arrow-right mr-2" aria-hidden="true" />
                Next Lesson
              </Link>
            </m.div>
          </div>
        </m.div>
      </div>
    </div>
  );
}
