import { useState, useEffect, useMemo } from 'react';
import ChallengeCard from '../profile/ChallengeCard';
import { Search, SearchX } from 'lucide-react';
import { useInView } from 'react-intersection-observer';
import s from './Practice.module.css';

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

export function Community({ challenges, retry }) {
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
    const safeChallenges = challenges ?? EMPTY_CHALLENGES;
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

  const filtered = Boolean(filter) || difficulty !== 'all' || category !== 'all' || solvedFilter !== 'all';

  function clearFilters() {
    setFilter('');
    handleDifficultyChange('all');
    handleCategoryChange('all');
    handleSolvedFilterChange('all');
  }

  return (
    <>
      <header className={s.heading}>
        <h1>Practice Problems</h1>
        <div className={s.summary}>
          <span role="status">
            {challenges && `${filteredResults.length} ${filteredResults.length === 1 ? 'challenge' : 'challenges'}`}
          </span>
          {filtered && <button type="button" onClick={clearFilters}>Clear filters</button>}
        </div>
      </header>
      <div className={s.filters} role="search" aria-label="Practice problems">
        <label>
          Difficulty
          <select id="difficulty" value={difficulty} onChange={e => handleDifficultyChange(e.target.value)}>
            <option value="all">All</option>
            <option value="beginner">Beginner</option>
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
            <option value="insane">Insane</option>
            <option value="impossible">Impossible</option>
          </select>
        </label>
        <label>
          Category
          <select id="sort-category" value={category} onChange={e => handleCategoryChange(e.target.value)}>
            {CATEGORY_OPTIONS.map(({ name, value }) => <option key={value} value={value}>{name}</option>)}
          </select>
        </label>
        <label>
          Status
          <select id="solved-filter" value={solvedFilter} onChange={e => handleSolvedFilterChange(e.target.value)}>
            <option value="all">All</option>
            <option value="solved">Solved</option>
            <option value="unsolved">Unsolved</option>
          </select>
        </label>
        <label>
          Search
          <span className={s.search}>
            <Search size={16} aria-hidden />
            <input id="search" type="search" value={filter} onChange={handleSearchChange} placeholder="Keyword" />
          </span>
        </label>
      </div>

      {challenges === null ? (
        <div className={s.empty} role="alert">
          Couldn’t load challenges. <button type="button" onClick={retry}>Try again</button>
        </div>
      ) : challenges && !displayedResults.length ? (
        <div className={s.empty}>
          <SearchX size={24} aria-hidden />
          <p>{filtered ? 'No challenges match your filters.' : 'No challenges available yet.'}</p>
        </div>
      ) : (
        <div className={s.grid} aria-busy={!challenges}>
          {challenges ? displayedResults.map(challenge => (
            <ChallengeCard key={challenge.challengeId || challenge.id} challenge={challenge} heading="h2" />
          )) : Array.from({ length: 6 }, (_, i) => <ChallengeCard key={i} />)}
          {visibleCount < filteredResults.length && <div ref={ref} className="col-span-full h-1" />}
        </div>
      )}
    </>
  );
}
