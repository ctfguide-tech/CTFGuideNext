import { useContext, useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import Skeleton from 'react-loading-skeleton';
import { MarkdownViewer } from '@/components/MarkdownViewer';
import { Context } from '@/context';
import request, { getCookie } from '@/utils/request';

const SolvesLineChart = dynamic(
  () =>
    import('recharts').then((recharts) => {
      const { LineChart, Line, XAxis, YAxis, CartesianGrid } = recharts;
      function SolvesChart({ data }) {
        return (
          <LineChart className="mb-3" width={600} height={300} data={data}>
            <XAxis dataKey="date" />
            <YAxis />
            <CartesianGrid stroke="#eee" strokeDasharray="5 5" />
            <Line type="monotone" dataKey="solves" stroke="#8884d8" />
          </LineChart>
        );
      }
      return SolvesChart;
    }),
  { ssr: false }
);

const DIFFICULTY_STYLES = {
  BEGINNER: 'bg-blue-500 text-blue-50',
  EASY: 'bg-green-500 text-green-50',
  MEDIUM: 'bg-orange-500 text-orange-50',
  HARD: 'bg-red-500 text-red-50',
  INSANE: 'bg-purple-500 text-purple-50',
};

const DEFAULT_INSIGHTS = {
  solves: 0,
  attempts: 0,
  solvesLast30Days: 0,
  attemptsLast30Days: 0,
};

function useChallengeDescriptionData(challengeId, creator, isAuthenticated) {
  const [solvesData, setSolvesData] = useState([]);
  const [creatorMode, setCreatorMode] = useState(false);
  const [insights, setInsights] = useState(DEFAULT_INSIGHTS);
  const [authorPfp, setAuthorPfp] = useState('');

  useEffect(() => {
    if (!challengeId || !isAuthenticated) return undefined;

    let cancelled = false;
    const controller = new AbortController();

    async function loadInsights() {
      try {
        const base = process.env.NEXT_PUBLIC_API_URL;
        const [solvesRes, accountRes, insightsRes] = await Promise.all([
          request(`${base}/${challengeId}/insights/solvesLast10Days`, 'GET', null, {
            signal: controller.signal,
          }),
          request(`${base}/account`, 'GET', null, { signal: controller.signal }),
          request(`${base}/${challengeId}/insights`, 'GET', null, { signal: controller.signal }),
        ]);

        if (cancelled) return;
        if (Array.isArray(solvesRes)) setSolvesData(solvesRes);
        if (accountRes && typeof accountRes.creatorMode === 'boolean') {
          setCreatorMode(accountRes.creatorMode);
        }
        if (insightsRes && typeof insightsRes === 'object') setInsights(insightsRes);
      } catch (error) {
        if (!cancelled && error?.name !== 'AbortError') {
          console.error('Failed to fetch insights:', error);
        }
      }
    }

    loadInsights();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [challengeId, isAuthenticated]);

  useEffect(() => {
    if (!creator) return undefined;

    let cancelled = false;
    const controller = new AbortController();

    async function fetchAuthorPfp() {
      const fallback = `https://robohash.org/${creator}.png?set=set1&size=150x150`;
      try {
        const endPoint = `${process.env.NEXT_PUBLIC_API_URL}/users/${creator}/pfp`;
        const result = await request(endPoint, 'GET', null, { signal: controller.signal });
        if (!cancelled) {
          setAuthorPfp(result || fallback);
        }
      } catch {
        if (!cancelled) {
          setAuthorPfp(fallback);
        }
      }
    }

    fetchAuthorPfp();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [creator]);

  return { solvesData, creatorMode, insights, authorPfp };
}

function Tag({ bgColor = 'bg-neutral-700', textColor = 'text-neutral-50', children }) {
  return <p className={`${bgColor} ${textColor} capitalize rounded-sm px-2`}>{children}</p>;
}

function CreatorInsightsCard({ insights, solvesData }) {
  return (
    <>
      <hr className="border-neutral-700 mt-4" />
      <div className="w-full mt-10 bg-neutral-700/50 hover:bg-neutral-700/90 transition-colors duration-100 rounded-sm text-white mx-auto items-center">
        <div className="bg-neutral-800/40 px-4 py-1 pb-3">
          <h2 className="text-lg mt-2">
            <i className="fas fa-lightbulb mr-2" aria-hidden="true" />
            Creator Insights
          </h2>
        </div>
        <div className="grid grid-cols-4 w-full mt-2 px-5 py-2">
          <div>
            <h3 className="text-md">Solves</h3>
            <p className="text-xl">{insights.solves}</p>
          </div>
          <div>
            <h3 className="text-md">Attempts</h3>
            <p className="text-xl">{insights.attempts}</p>
          </div>
          <div>
            <h3 className="text-md">
              Solves <span className="text-neutral-500 text-sm">(30d)</span>
            </h3>
            <p className="text-xl text-white">{insights.solvesLast30Days}</p>
          </div>
          <div>
            <h3 className="text-md">
              Attempts <span className="text-neutral-500 text-sm">(30d)</span>
            </h3>
            <p className="text-xl text-white">{insights.attemptsLast30Days}</p>
          </div>
        </div>
        <br />
        <SolvesLineChart data={solvesData} />
        <br />
      </div>
    </>
  );
}

function AssociatedFilesSection({ fileIDName, fileIDLink }) {
  if (!fileIDName || !fileIDLink) {
    return <p>You may need to boot the terminal to see the associated files.</p>;
  }
  if (fileIDName === 'This challenge does not have any associated files.') {
    return <p>{fileIDName}</p>;
  }
  return (
    <a
      href={fileIDLink}
      className="mt-1 bg-neutral-700/50 hover:bg-neutral-700/90 transition-colors duration-100 hover:cursor-pointer px-5 py-2 w-full flex mx-auto items-center text-blue-500"
      target="_blank"
      rel="noopener noreferrer"
    >
      <i className="fas fa-file-alt text-blue-500 mr-2" aria-hidden="true" />
      {fileIDName}
    </a>
  );
}

function ChallengeMetadataHeader({
  challenge,
  isAuthenticated,
  upvotes,
  downvotes,
  avatarSrc,
  onVote,
}) {
  const voteClass = isAuthenticated
    ? 'cursor-pointer hover:bg-neutral-700'
    : 'cursor-not-allowed opacity-50';
  const voteTitle = isAuthenticated ? '' : 'Login to vote';

  return (
    <>
      <div className="flex items-center justify-between py-2">
        <h1 className="text-2xl font-semibold line-clamp-1">
          {challenge ? challenge.title : <Skeleton baseColor="#333" highlightColor="#666" />}
        </h1>
        <div className="ml-auto rounded-sm text-right text-2xl flex items-center">
          <button
            type="button"
            disabled={!isAuthenticated}
            onClick={() => onVote('upvote')}
            aria-label="Upvote challenge"
            className={`px-2 rounded-sm ${voteClass}`}
            title={voteTitle}
          >
            <i className="mr-2 fas fa-arrow-up text-green-500" aria-hidden="true" />
            {upvotes !== undefined ? upvotes : <Skeleton width={20} />}
          </button>
          <button
            type="button"
            disabled={!isAuthenticated}
            onClick={() => onVote('downvote')}
            aria-label="Downvote challenge"
            className={`px-2 rounded-sm ${voteClass}`}
            title={voteTitle}
          >
            <i className="mr-2 fas fa-arrow-down text-red-500" aria-hidden="true" />
            {downvotes !== undefined ? downvotes : <Skeleton width={20} />}
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 pb-2">
        {challenge ? (
          <>
            <Tag bgColor={DIFFICULTY_STYLES[challenge.difficulty]} textColor="font-bold">
              {challenge.difficulty.toLowerCase()}
            </Tag>
            {challenge.category.map((categoryName) => (
              <Tag key={categoryName}>{categoryName}</Tag>
            ))}
          </>
        ) : (
          <Skeleton baseColor="#333" highlightColor="#666" width="20rem" />
        )}
      </div>

      <div className="flex gap-2 pb-8">
        {challenge ? (
          <>
            <div className="flex items-center">
              {avatarSrc && (
                <img
                  src={avatarSrc}
                  alt={challenge.creator ? `${challenge.creator} avatar` : 'Author avatar'}
                  className="bg-neutral-700 h-8 w-8 rounded-full"
                />
              )}
              <Link
                href={`/users/${challenge.creator}`}
                className="text-blue-500 pr-3 hover:underline ml-2"
              >
                {challenge.creator}
              </Link>
            </div>
            <p className="flex text-neutral-200 opacity-70 items-center text-sm">
              <i className="fas fa-solid fa-eye mr-2 text-lg" aria-hidden="true" />
              {challenge.views}
            </p>
          </>
        ) : (
          <Skeleton baseColor="#333" highlightColor="#666" width="20rem" />
        )}
      </div>
    </>
  );
}

export function DescriptionPage({ cache, fileIDName, fileIDLink }) {
  const { challenge } = cache;
  const { username } = useContext(Context);
  const isAuthenticated = Boolean(username && getCookie());
  const challengeId = challenge?.id;
  const creator = challenge?.creator;

  const { solvesData, creatorMode, insights, authorPfp } = useChallengeDescriptionData(
    challengeId,
    creator,
    isAuthenticated
  );
  const [voteOverrides, setVoteOverrides] = useState(null);

  async function submitVote(direction) {
    if (!isAuthenticated || !challengeId) return;
    const url = `${process.env.NEXT_PUBLIC_API_URL}/challenges/${challengeId}/${direction}`;
    const response = await request(url, 'POST', {});
    if (!response || !response.success) {
      console.log(`unable to ${direction}`);
      return;
    }
    setVoteOverrides({ upvotes: response.upvotes, downvotes: response.downvotes });
  }

  const avatarSrc =
    authorPfp ||
    (creator ? `https://robohash.org/${creator}.png?set=set1&size=150x150` : '');

  return (
    <>
      <div className="grow bg-neutral-800 text-gray-50 p-3 overflow-y-auto">
        <ChallengeMetadataHeader
          challenge={challenge}
          isAuthenticated={isAuthenticated}
          upvotes={voteOverrides?.upvotes ?? challenge?.upvotes}
          downvotes={voteOverrides?.downvotes ?? challenge?.downvotes}
          avatarSrc={avatarSrc}
          onVote={submitVote}
        />

        {challenge ? (
          <MarkdownViewer content={challenge.content} />
        ) : (
          <Skeleton baseColor="#333" highlightColor="#666" count={8} />
        )}

        <hr className="border-neutral-700 mt-4" />
        <h2 className="text-xl font-semibold mt-4">Associated Files</h2>
        <AssociatedFilesSection fileIDName={fileIDName} fileIDLink={fileIDLink} />
        <hr className="border-neutral-700 mt-4" />
        {creatorMode && <CreatorInsightsCard insights={insights} solvesData={solvesData} />}
      </div>
      <div className="shrink-0 bg-neutral-800 h-10 w-full" />
    </>
  );
}
