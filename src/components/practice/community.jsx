import { useState, useEffect, useMemo } from 'react';
import ChallengeCard from '../profile/ChallengeCard';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faFolderOpen } from '@fortawesome/free-solid-svg-icons';
import { useInView } from 'react-intersection-observer';
import { ChallengeCategoryListbox } from '@/components/shared/ChallengeFormParts';

const ITEMS_PER_PAGE = 12;
const EMPTY_CHALLENGES = [];

const CATEGORY_OPTIONS = [
  { name: 'All', value: 'all' },
  { name: 'Forensics', value: 'forensics' },
  { name: 'Cryptography', value: 'cryptography' },
  { name: 'Web', value: 'web' },
  { name: 'Reverse Engineering', value: 'reverse engineering' },
  { name: 'Programming', value: 'programming' },
  { name: 'Pwn', value: 'pwn' },
  { name: 'Steganography', value: 'steganography' },
  { name: 'Other', value: 'other' },
  { name: 'Basic', value: 'basic' },
];

const CATEGORY_ICON_MAP = {
  forensics: 'fas fa-binoculars',
  cryptography: 'fas fa-lock',
  web: 'fas fa-globe',
  'reverse engineering': 'fas fa-tools',
  programming: 'fas fa-code',
  pwn: 'fas fa-skull-crossbones',
  steganography: 'fas fa-image',
  other: 'fas fa-question',
  basic: 'fas fa-graduation-cap',
  easy: 'fas fa-star',
  medium: 'fas fa-star-half',
  hard: 'fas fa-star',
};

function getCategoryIcon(category) {
  return CATEGORY_ICON_MAP[String(category || '').toLowerCase()] || 'fas fa-question';
}

export function Community({ challenges = EMPTY_CHALLENGES }) {
  const [difficulty, setDifficulty] = useState('all');
  const [category, setCategory] = useState('all');
  const [filter, setFilter] = useState('');
  const [solvedFilter, setSolvedFilter] = useState('all');
  const [visibleCount, setVisibleCount] = useState(ITEMS_PER_PAGE);

  const { ref } = useInView({
    threshold: 0,
    onChange: (isInView) => {
      if (isInView) {
        setVisibleCount((prev) => prev + ITEMS_PER_PAGE);
      }
    },
  });

  useEffect(() => {
    setDifficulty(localStorage.getItem('difficulty') || 'all');
    setCategory(localStorage.getItem('category') || 'all');
    setSolvedFilter(localStorage.getItem('solvedFilter') || 'all');
  }, []);

  const handleDifficultyChange = (nextDifficulty) => {
    setDifficulty(nextDifficulty);
    setVisibleCount(ITEMS_PER_PAGE);
    localStorage.setItem('difficulty', nextDifficulty);
  };

  const handleCategoryChange = (nextCategory) => {
    setCategory(nextCategory);
    setVisibleCount(ITEMS_PER_PAGE);
    localStorage.setItem('category', nextCategory);
  };

  const handleSolvedFilterChange = (nextSolvedFilter) => {
    setSolvedFilter(nextSolvedFilter);
    setVisibleCount(ITEMS_PER_PAGE);
    localStorage.setItem('solvedFilter', nextSolvedFilter);
  };

  const handleSearchChange = (event) => {
    setFilter(event.target.value);
    setVisibleCount(ITEMS_PER_PAGE);
  };

  const filteredResults = useMemo(() => {
    const safeChallenges = Array.isArray(challenges) ? challenges : [];
    const normalizedDifficulty = difficulty.toLowerCase();
    const normalizedCategory = category.toLowerCase();
    const normalizedSearch = filter.trim().toLowerCase();

    return safeChallenges
      .filter((challenge) => {
        if (
          normalizedDifficulty !== 'all' &&
          String(challenge.difficulty || '').toLowerCase() !== normalizedDifficulty
        ) {
          return false;
        }
        const primaryCategory = Array.isArray(challenge.category)
          ? challenge.category[0]
          : challenge.category;
        if (
          normalizedCategory !== 'all' &&
          String(primaryCategory || '').toLowerCase() !== normalizedCategory
        ) {
          return false;
        }
        if (solvedFilter === 'solved' && !challenge.solved) {
          return false;
        }
        if (solvedFilter === 'unsolved' && challenge.solved) {
          return false;
        }
        if (normalizedSearch) {
          const categoryMatch = Array.isArray(challenge.category)
            ? challenge.category.some((item) =>
                String(item || '').toLowerCase().includes(normalizedSearch)
              )
            : String(challenge.category || '').toLowerCase().includes(normalizedSearch);
          const titleMatch = String(challenge.title || '')
            .toLowerCase()
            .includes(normalizedSearch);
          const contentMatch = String(challenge.content || '')
            .toLowerCase()
            .includes(normalizedSearch);
          if (!categoryMatch && !titleMatch && !contentMatch) {
            return false;
          }
        }
        return true;
      })
      .sort((a, b) => {
        if (category === 'all') return 0;
        if (a.category < b.category) return -1;
        if (a.category > b.category) return 1;
        return 0;
      });
  }, [challenges, difficulty, category, solvedFilter, filter]);

  const displayedResults = useMemo(
    () => filteredResults.slice(0, visibleCount),
    [filteredResults, visibleCount]
  );

  return (
    <div className="mt-6 max-w-7xl text-left">
      <h1 className="text-3xl font-semibold text-white mb-4">Practice Problems</h1>
      <div className="flex flex-col md:flex-row max-w-7xl gap-4">
        <div className="w-full flex-row-reverse">
          <label
            htmlFor="difficulty"
            className="block text-sm font-medium leading-5 text-gray-200"
          >
            Difficulty
          </label>
          <select
            style={{ backgroundColor: '#212121' }}
            id="difficulty"
            className="mt-1 block w-full rounded border border-neutral-700 text-base leading-6 text-white focus:outline-none sm:text-sm sm:leading-5"
            onChange={(e) => handleDifficultyChange(e.target.value)}
            value={difficulty}
          >
            <option value="all">All</option>
            <option value="beginner">Beginner</option>
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
            <option value="insane">Insane</option>
          </select>
        </div>
        <div className="w-full">
          <label
            htmlFor="sort-category"
            className="block text-sm font-medium leading-5 text-gray-200"
          >
            Category
          </label>
          <ChallengeCategoryListbox
            id="sort-category"
            label="Category"
            category={category}
            setCategory={handleCategoryChange}
            items={CATEGORY_OPTIONS}
            getCategoryIcon={getCategoryIcon}
          />
        </div>
        <div className="w-full">
          <label
            htmlFor="solved-filter"
            className="block text-sm font-medium leading-5 text-gray-200"
          >
            Solved
          </label>
          <select
            style={{ backgroundColor: '#212121' }}
            id="solved-filter"
            className="mt-1 block w-full rounded border border-neutral-700 text-base leading-6 text-white focus:outline-none sm:text-sm sm:leading-5"
            onChange={(e) => handleSolvedFilterChange(e.target.value)}
            value={solvedFilter}
          >
            <option value="all">All</option>
            <option value="solved">Solved</option>
            <option value="unsolved">Unsolved</option>
          </select>
        </div>
        <div className="w-full">
          <label
            htmlFor="search"
            className="block text-sm font-medium leading-5 text-gray-200"
          >
            Search
          </label>
          <input
            id="search"
            style={{ backgroundColor: '#212121' }}
            value={filter}
            onChange={handleSearchChange}
            placeholder="Search for a Challenge"
            className="mt-1 block w-full rounded py-2 leading-6 border border-neutral-700 text-white focus:outline-none sm:text-sm sm:leading-5"
          />
        </div>
      </div>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
        {displayedResults.length > 0 ? (
          <>
            {displayedResults.map((challenge) => (
              <ChallengeCard
                challenge={challenge}
                key={challenge.challengeId || challenge.id}
              />
            ))}
            {visibleCount < filteredResults.length && (
              <div ref={ref} className="h-10 w-full col-span-full" />
            )}
          </>
        ) : (
          challenges.length !== 0 && (
            <div className="bg-neutral-800/50 p-4 py-10 rounded-md w-full col-span-4 text-center">
              <FontAwesomeIcon
                icon={faFolderOpen}
                className="w-10 h-10 mx-auto mb-4 text-neutral-400"
              />
              <p className="text-white">
                No challenges found with the current filters. Try changing the filters or
                search for a different challenge.
              </p>
            </div>
          )
        )}
      </div>
    </div>
  );
}
