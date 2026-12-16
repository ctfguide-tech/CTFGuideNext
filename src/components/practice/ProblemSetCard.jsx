import { useState, useEffect } from 'react';
import Link from 'next/link';
import request from '@/utils/request';

const BADGE_COLOR = {
  easy: 'bg-[#28a745] text-[#212529]',
  medium: 'bg-[#f0ad4e] text-[#212529]',
  hard: 'bg-[#dc3545]',
};

const BORDER_COLOR = {
  easy: 'border-[#28a745] text-[#212529]',
  medium: 'border-[#f0ad4e] text-[#212529]',
  hard: 'border-[#dc3545]',
};

export default function ProblemSetCard({ categoryName }) {
  const [challenges, setChallenges] = useState([]);

  useEffect(() => {
    if (!categoryName) return undefined;
    let cancelled = false;
    const controller = new AbortController();

    const fetchData = async () => {
      try {
        const url = `${process.env.NEXT_PUBLIC_API_URL}/challenges?category=${encodeURIComponent(
          categoryName
        )}`;
        const data = await request(url, 'GET', null, { signal: controller.signal });
        if (!cancelled && Array.isArray(data?.result)) {
          setChallenges(data.result);
        }
      } catch (err) {
        if (!cancelled) {
          console.error(err);
        }
      }
    };

    fetchData();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [categoryName]);

  return (
    <div className="w-full overflow-x-scroll pb-4">
      <div className="mt-3 flex gap-x-5" style={{ width: 'fit-content' }}>
        {challenges.map((data) => {
          const diffKey = (data.difficulty || '').toLowerCase();
          return (
            <Link key={data.id} href={`/challenge?id=${data.id}`}>
              <div
                className={`ml-4 min-h-[190px] w-full min-w-[200px] flex-shrink-0 cursor-pointer rounded-lg border-t-8 bg-neutral-800 px-3 py-4 font-semibold text-white backdrop-blur-lg hover:bg-neutral-800 ${
                  BORDER_COLOR[diffKey] || ''
                }`}
              >
                <span
                  className={`mr-2 mt-1 rounded-lg bg-blue-900 px-2 text-sm font-semibold text-white ${
                    BADGE_COLOR[diffKey] || ''
                  }`}
                >
                  {data.difficulty}
                </span>

                <h3 className="mt-2 truncate text-2xl font-bold text-white">
                  {(data.title || '').substring(0, 45)}
                </h3>
                <p className="text-md mt-1 truncate text-white">
                  {(data.content || '').substring(0, 40)}
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
