import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Skeleton from 'react-loading-skeleton';
import { EyeIcon, PuzzlePieceIcon } from '@heroicons/react/20/solid';
import request from '@/utils/request';

const COLOR_TEXT = {
  BEGINNER: 'bg-blue-500 text-blue-50',
  EASY: 'bg-green-500 text-green-50',
  MEDIUM: 'bg-orange-500 text-orange-50',
  HARD: 'bg-red-500 text-red-50',
  INSANE: 'bg-purple-500 text-purple-50',
};

const COLOR_BORDER = {
  BEGINNER: 'border-blue-500',
  EASY: 'border-green-500',
  MEDIUM: 'border-orange-500',
  HARD: 'border-red-500',
  INSANE: 'border-purple-500',
};

function MetricStat({ value }) {
  return value !== undefined ? value : <Skeleton width={20} />;
}

function CreatorRoleBadge({ role }) {
  if (role === 'ADMIN') {
    return (
      <span className="text-red-500 text-xs ml-1">
        <i className="fas fa-code fa-fw" aria-hidden="true" />
      </span>
    );
  }
  if (role === 'PRO') {
    return (
      <span className="text-yellow-500 text-xs ml-1">
        <i className="fas fa-crown fa-fw" aria-hidden="true" />
      </span>
    );
  }
  return null;
}

function ChallengeCardSkeleton({ className = '', ...props }) {
  return (
    <div {...props} className={`bg-neutral-800 w-full rounded-sm pl-8 pr-6 py-4 leading-8 ${className}`}>
      <Skeleton baseColor="#262626" highlightColor="#3a3a3a" width="10rem" />
      <Skeleton baseColor="#262626" highlightColor="#3a3a3a" width="12rem" />
      <Skeleton baseColor="#262626" highlightColor="#3a3a3a" width="4rem" />
      <Skeleton baseColor="#262626" highlightColor="#3a3a3a" />
    </div>
  );
}

/**
 * @param {import('react').HTMLAttributes<HTMLDivElement> & { challenge: {id: string, title: string, category: string, difficulty: string, createdAt: string, creator: string, views: number, likes: number} }} props
 */
const ChallengeCard = ({ challenge, className = '', ...props }) => {
  const creatorUsername = challenge?.creator;
  const fallbackPfp = `https://robohash.org/${encodeURIComponent(creatorUsername || 'user')}.png?set=set1&size=150x150`;
  const [creatorPfp, setCreatorPfp] = useState('');
  const [creator, setCreator] = useState(null);

  useEffect(() => {
    if (!creatorUsername) return undefined;
    let cancelled = false;

    async function fetchCreatorData() {
      const endPoint = `${process.env.NEXT_PUBLIC_API_URL}/users/${creatorUsername}`;
      const result = await request(endPoint, 'GET', null);
      if (cancelled) return;
      setCreator(result);
      setCreatorPfp(result?.profileImage || '');
    }

    fetchCreatorData();
    return () => {
      cancelled = true;
    };
  }, [creatorUsername]);

  if (!challenge) {
    return <ChallengeCardSkeleton className={className} {...props} />;
  }

  const borderClass = COLOR_BORDER[challenge.difficulty] || '';
  const solvedBgClass = challenge.solved ? 'bg-green-900/50' : 'bg-[#212121]';
  const badgeClass = COLOR_TEXT[challenge.difficulty] || '';

  return (
    <Link
      {...props}
      className={`group w-full border-l-4 ${borderClass} ${solvedBgClass} px-5 py-6 transition-colors duration-300 hover:bg-[#2c2c2c] ${className}`}
      href={`/challenges/${challenge.id}`}
    >
      <div className="flex justify-between">
        <h1 className="truncate text-2xl text-white w-2/3">{challenge.title}</h1>
        <div className="flex items-center text-gray-400">
          <span className="text-green-300">
            <i className="fas fa-arrow-up text-green-300" aria-hidden="true" />{' '}
            <MetricStat value={challenge.upvotes} />
          </span>
          <span className="ml-2 text-red-300">
            <i className="fas fa-arrow-down text-red-200" aria-hidden="true" />{' '}
            <MetricStat value={challenge.downvotes} />
          </span>
        </div>
      </div>

      <div className="mt-2 flex items-center text-gray-400">
        <img
          className="h-5 w-5 mr-2 rounded-full"
          src={creatorPfp || fallbackPfp}
          onError={() => setCreatorPfp('/default_pfp.jpeg')}
          alt={`${creatorUsername || 'Creator'} avatar`}
        />
        <span className="truncate">@{creatorUsername}</span>
        <CreatorRoleBadge role={creator?.role} />
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-y-2">
        <PuzzlePieceIcon className="h-5 w-5 mr-2 text-white" aria-hidden="true" />
        <span className="min-w-0 truncate text-white">
          {Array.isArray(challenge.category) ? challenge.category.join(', ') : challenge.category}
        </span>
        <span className={`ml-4 px-2 rounded-sm text-sm font-bold capitalize ${badgeClass}`}>
          {challenge.difficulty ? challenge.difficulty.toLowerCase() : <Skeleton />}
        </span>

        <div className="ml-auto flex text-gray-400">
          <EyeIcon className="h-5 w-5 mr-2" aria-hidden="true" />
          <span>
            <MetricStat value={challenge.views} />
          </span>
        </div>
      </div>
    </Link>
  );
};

export default ChallengeCard;