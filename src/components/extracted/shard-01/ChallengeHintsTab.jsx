import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import request from '@/utils/request';

const baseUrl = process.env.NEXT_PUBLIC_API_URL;

export function HintsPage({ cache }) {
  const { challenge } = cache;
  const [hints, setHints] = useState([]);
  const challengeId = challenge?.id;

  useEffect(() => {
    if (!challengeId) return undefined;

    let cancelled = false;
    const controller = new AbortController();

    async function fetchHints() {
      try {
        const url = `${baseUrl}/challenges/${challengeId}/getHints`;
        const data = await request(url, 'GET', null, { signal: controller.signal });
        if (!cancelled && data && data.success && Array.isArray(data.hintArray)) {
          setHints(
            data.hintArray.map((hint, position) => ({
              ...hint,
              stableKey: hint.id || `hint-${position + 1}`,
            }))
          );
        }
      } catch (error) {
        if (!cancelled && error?.name !== 'AbortError') {
          console.error('Failed to fetch hints:', error);
        }
      }
    }

    fetchHints();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [challengeId]);

  const showHint = async (i) => {
    if (i > 0 && hints[i - 1].message === `Hint ${i}`) {
      toast.error('Please unlock the previous hint first.');
      return;
    }

    const url = `${baseUrl}/challenges/hints-update`;
    const body = {
      hintsUsed: i,
      challengeId,
    };

    const data = await request(url, 'POST', body);
    if (data && data.success) {
      setHints((prev) =>
        prev.map((hint, position) =>
          position === i ? { ...hint, message: data.hintMessage } : hint
        )
      );
    } else {
      console.log('problem when fetching hints');
    }
  };

  return (
    <>
      <div className="grow bg-neutral-800 text-gray-50 p-3 overflow-y-auto">
        <h1 className="text-2xl font-semibold py-2 line-clamp-1">Hints</h1>
        <div>
          {hints.map((hint, idx) => (
            <button
              type="button"
              key={hint.stableKey}
              className="mb-2 w-full text-left hover:cursor-pointer bg-[#212121] px-4 py-2 text-md opacity-75 transition-opacity duration-150 hover:opacity-100"
              onClick={() => showHint(idx)}
            >
              <div className="flex place-items-center w-full">
                <span className="text-blue-500 px-2 mr-2 text-xl font-medium">Hint {idx + 1}</span>
                <div className="ml-auto">
                  <span className="mt-1 text-sm text-white bg-neutral-700 px-2 py-1 rounded-sm">
                    {Math.abs(hint.penalty)}% penalty
                  </span>
                </div>
              </div>
              <div className="px-2">
                {hint.message === `Hint ${idx + 1}` ? 'Click to unlock' : hint.message}
              </div>
            </button>
          ))}
        </div>
      </div>
      <div className="shrink-0 bg-neutral-800 h-10 w-full" />
    </>
  );
}
