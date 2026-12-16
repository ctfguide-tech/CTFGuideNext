import { useContext, useSyncExternalStore } from 'react';
import { Context } from '@/context';

const emptySubscribe = () => () => {};
const getClientUsername = () =>
  typeof window === 'undefined' ? null : localStorage.getItem('username') || '';
const getServerUsername = () => null;

const BORDER_COLOR = {
  beginner: 'border-[#05ad84] ',
  easy: 'border-green-500 ',
  medium: 'border-yellow-500 ',
  hard: 'border-red-500 ',
  insane: 'border-red-500 ',
};

const BADGE_COLOR = {
  beginner: 'bg-[#05ad84] text-[#212529] ',
  easy: 'bg-[#28a745] text-[#212529] ',
  medium: 'bg-[#f0ad4e] text-[#212529] ',
  hard: 'bg-[#dc3545] ',
  insane: 'bg-[#dc3545] ',
};

const Challenge = ({ data, inCarousel, updateData }) => {
  const { username: contextUsername } = useContext(Context);
  const storedUsername = useSyncExternalStore(
    emptySubscribe,
    getClientUsername,
    getServerUsername
  );

  const { difficulty = '' } = data;
  const difficultyKey = difficulty.toLowerCase();

  let classStyle = 'card rounded-lg px-6 py-4 w-full border-l-4 bg-[#222222] ';
  if (BORDER_COLOR[difficultyKey]) {
    classStyle += BORDER_COLOR[difficultyKey];
  }

  if (inCarousel) {
    classStyle += ' m-4 ';
    classStyle += ' w-[300px] ';
  }

  const effectiveUsername = storedUsername === null ? null : storedUsername || contextUsername || '';
  const isHidden = Boolean(
    data.private && effectiveUsername !== null && effectiveUsername !== data.creator
  );

  if (isHidden) {
    return null;
  }

  return (
    <button
      type="button"
      onClick={() => {
        updateData(true, { title: data.title, creator: data.creator, id: data.id });
      }}
      className={`${classStyle}text-left duration-4000 min-h-[190px] min-w-[200px] transition-colors ease-in-out hover:bg-neutral-800/40`}
    >
      <span className="relative block h-full">
        <span className="flex">
          <span
            className={`mb-1 mr-2 mt-1 cursor-pointer rounded-md px-2 text-sm font-semibold text-white ${
              BADGE_COLOR[difficultyKey] || ''
            }`}
          >
            {data.difficulty}
          </span>
        </span>

        <span className="mt-2 block truncate text-2xl font-bold text-white">
          {data.title.substring(0, 45)}
        </span>
        <span className="mb-3 block truncate text-sm text-white">
          {data.content.substring(0, 40)}
        </span>
        <span className="hidden truncate rounded-md text-[12px] tracking-wide text-white">
          By: {data.creator}
          {data.creator == 'almondmilk' ? (
            <i className="fas fa-check-circle ml-2 text-sm text-blue-500" aria-hidden="true" />
          ) : null}
        </span>

        <span className="bottom-1 left-0 flex w-full flex-wrap">
          {data.category.map((category) => (
            <span key={category} className="flex">
              <span className="mr-3 mt-1 overflow-hidden truncate text-ellipsis rounded-md text-[12px] text-white">
                <i className="fas fa-puzzle-piece mr-1" aria-hidden="true" />{' '}
                {category === 'reverse engineering' ? 'RE' : category}
              </span>
              <span className="my-auto mt-1 rounded-md px-2 text-[12px] text-white">
                <i className="far fa-eye mr-1" aria-hidden="true" /> {data.views}
              </span>
            </span>
          ))}
        </span>
      </span>
    </button>
  );
};

export default Challenge;
