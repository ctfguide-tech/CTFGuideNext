import { Fragment } from 'react';
import { Listbox, Transition } from '@headlessui/react';
import { CheckIcon, ChevronUpDownIcon } from '@heroicons/react/24/solid';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPenFancy, faArrowLeft, faArrowRight } from '@fortawesome/free-solid-svg-icons';
import { ChallengeCategoryListbox } from '@/components/shared/ChallengeFormParts';
import {
  CHALLENGE_CATEGORIES,
  getChallengeCategoryIcon,
} from '@/components/extracted/shard-12/challengeEditorUtils';

const DIFFICULTIES = [
  { name: 'Beginner', value: 'beginner' },
  { name: 'Easy', value: 'easy' },
  { name: 'Medium', value: 'medium' },
  { name: 'Hard', value: 'hard' },
  { name: 'Insane', value: 'insane' },
];

const DIFFICULTY_BADGE_COLORS = {
  beginner: 'bg-blue-500',
  easy: 'bg-green-500',
  medium: 'bg-yellow-500',
  hard: 'bg-red-500',
  insane: 'bg-purple-500',
};

const HINT_SLOT_KEYS = ['first-hint', 'second-hint', 'third-hint'];

export function DifficultyListbox({
  id = 'challenge-difficulty',
  difficulty,
  setDifficulty,
}) {
  const selected = DIFFICULTIES.find((d) => d.value === difficulty);

  return (
    <Listbox value={difficulty} onChange={setDifficulty}>
      {({ open }) => (
        <div className="relative mt-1">
          <Listbox.Label className="sr-only">Difficulty</Listbox.Label>
          <Listbox.Button
            id={id}
            aria-label="Difficulty"
            style={{ backgroundColor: '#212121' }}
            className="py-2 px-2 border border-neutral-700 block w-full rounded text-base leading-6 text-white focus:outline-none sm:text-sm sm:leading-5"
          >
            <span className="flex items-center">
              <span className="ml-3 block truncate">
                {selected?.name || 'Select Difficulty'}
              </span>
            </span>
            <span className="pointer-events-none absolute inset-y-0 right-0 ml-3 flex items-center pr-2">
              <ChevronUpDownIcon className="h-5 w-5 text-gray-400" aria-hidden="true" />
            </span>
          </Listbox.Button>
          <Transition
            show={open}
            as={Fragment}
            leave="transition ease-in duration-100"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <Listbox.Options className="absolute z-10 mt-1 max-h-56 w-full overflow-auto rounded-md bg-neutral-800 py-1 text-base shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none sm:text-sm">
              {DIFFICULTIES.map((item) => (
                <Listbox.Option
                  key={item.value}
                  className={({ active }) =>
                    `relative cursor-default select-none py-2 pl-3 pr-9 ${
                      active
                        ? `${DIFFICULTY_BADGE_COLORS[item.value]} text-white`
                        : 'text-white'
                    }`
                  }
                  value={item.value}
                >
                  {({ selected: isSelected, active }) => (
                    <>
                      <div className="flex items-center">
                        <span
                          className={`ml-3 block truncate ${
                            isSelected ? 'font-semibold' : 'font-normal'
                          }`}
                        >
                          {item.name}
                        </span>
                      </div>
                      {isSelected ? (
                        <span
                          className={`absolute inset-y-0 right-0 flex items-center pr-4 ${
                            active ? 'text-white' : 'text-blue-600'
                          }`}
                        >
                          <CheckIcon className="h-5 w-5" aria-hidden="true" />
                        </span>
                      ) : null}
                    </>
                  )}
                </Listbox.Option>
              ))}
            </Listbox.Options>
          </Transition>
        </div>
      )}
    </Listbox>
  );
}

export function ChallengeHeaderFields({
  newChallengeName,
  onNameChange,
  difficulty,
  setDifficulty,
  category,
  setCategory,
  errMessage = '',
}) {
  return (
    <>
      <div className="flex justify-center">
        <div className="w-3/4">
          <label
            htmlFor="challengeName"
            className="block text-sm font-medium text-neutral-300 mb-1"
          >
            Challenge Name
          </label>
          <input
            value={newChallengeName}
            id="challengeName"
            onChange={(event) => onNameChange(event.target.value)}
            className={
              errMessage !== ''
                ? 'w-full rounded-lg border border-red-600 bg-neutral-900/90 py-2 text-3xl font-semibold text-white'
                : 'hover:bg-neutral-800 cursor-pointer w-full placeholder:text-neutral-600 rounded-lg border-none bg-neutral-900/90 py-2 text-3xl font-semibold text-white'
            }
            placeholder="Untitled Challenge"
          />
        </div>

        <div className="w-full flex justify-end gap-4">
          <div className="w-1/4">
            <h1 className="text-lg font-medium text-white">Difficulty</h1>
            <DifficultyListbox
              difficulty={difficulty}
              setDifficulty={setDifficulty}
            />
          </div>
          <div className="w-1/4">
            <h1 className="text-lg font-medium text-white">Category</h1>
            <ChallengeCategoryListbox
              category={category}
              setCategory={setCategory}
              items={CHALLENGE_CATEGORIES}
              getCategoryIcon={getChallengeCategoryIcon}
            />
          </div>
        </div>
      </div>

      <div style={{ color: '#ff4c4c', fontWeight: 'bold' }}>{errMessage}</div>
      <div id="error" className="mt-4 hidden rounded-md bg-red-500 px-4 py-1">
        Something went wrong on our end. Your changes have not been saved. You can try again now or later.
      </div>
    </>
  );
}

const TOOLBAR_SNIPPETS = [
  { label: 'Insert bold text', icon: 'fas fa-bold', text: '**Enter bold here**' },
  { label: 'Insert italic text', icon: 'fas fa-italic', text: '*Enter italic here*' },
  { label: 'Insert heading', icon: 'fas fa-heading', text: '# Enter Heading here' },
  { label: 'Insert link', icon: 'fas fa-link', text: '[Name](url)' },
  { label: 'Insert code block', icon: 'fas fa-code', text: '```Enter Code here```' },
];

function MarkdownToolbar({ onInsertText, onMagicSnippet }) {
  return (
    <div className="mt-2">
      <div className="toolbar flex py-1">
        {TOOLBAR_SNIPPETS.map((item) => (
          <button
            key={item.label}
            type="button"
            aria-label={item.label}
            onClick={() => onInsertText(item.text)}
            className="toolbar-button mr-1 px-2 text-white"
          >
            <i className={item.icon} aria-hidden="true" />
          </button>
        ))}
        <button
          type="button"
          aria-label="Insert magic terminal snippet"
          onClick={onMagicSnippet}
          className="toolbar-button mr-1 px-2 text-white"
        >
          <i className="fas fa-terminal" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

function HintFieldRow({ index, hint, penaltyValue, penaltyErr, onHintChange, onPenaltyChange }) {
  const hintId = `hint-${index + 1}`;
  const penaltyId = `penalty-${index + 1}`;

  return (
    <div>
      <label
        htmlFor={hintId}
        className="mt-4 block truncate text-xl font-medium text-white"
      >
        Hint {index + 1}
      </label>
      <div className="flex justify-between gap-2 items-start">
        <textarea
          id={hintId}
          onChange={(e) => onHintChange(index, e.target.value)}
          value={hint}
          placeholder="No hint set"
          className="mt-1 w-full rounded-lg border-neutral-800 bg-neutral-900 text-white shadow-lg"
          style={{ flexBasis: '85%' }}
        />
        <div style={{ flexBasis: '15%' }}>
          <label htmlFor={penaltyId} className="sr-only">
            Hint {index + 1} penalty percentage
          </label>
          <input
            id={penaltyId}
            value={penaltyValue}
            onChange={(e) => {
              const raw = e.target.value;
              if (raw === '') {
                onPenaltyChange(index, '');
                return;
              }
              const parsed = parseInt(raw, 10);
              onPenaltyChange(index, Number.isNaN(parsed) ? 0 : parsed);
            }}
            max={100}
            min={0}
            placeholder={String(index * 5)}
            type="number"
            className={
              penaltyErr === ''
                ? 'mt-1 w-full rounded-lg border-neutral-800 bg-neutral-900 text-white shadow-lg'
                : 'mt-1 w-full rounded-lg border-red-800 bg-neutral-900 text-white shadow-lg'
            }
          />
        </div>
      </div>
    </div>
  );
}

export function ChallengeEditorPane({
  isExpanded,
  toggleExpand,
  contentPreview,
  onContentChange,
  contentRef,
  showToolbar = false,
  onInsertText,
  onMagicSnippet,
  hints,
  onHintChange,
  penalty,
  onPenaltyChange,
  penaltyErr = '',
}) {
  return (
    <div
      className={`rounded-sm bg-neutral-800/40 ${
        isExpanded ? 'col-span-4' : 'col-span-2'
      }`}
    >
      <h3 className="flex items-center bg-blue-800 px-4 py-4 text-xl font-medium leading-6 text-white">
        <FontAwesomeIcon icon={faPenFancy} className="mr-2 text-sm w-4 h-4" />
        Challenge Content Editor
        <button
          type="button"
          aria-label={isExpanded ? 'Collapse editor' : 'Expand editor'}
          onClick={toggleExpand}
          className="ml-auto text-white"
        >
          <FontAwesomeIcon
            icon={isExpanded ? faArrowLeft : faArrowRight}
            className="text-sm w-4 h-4"
          />
        </button>
      </h3>
      <div className="px-5 py-5">
        <label
          htmlFor="content"
          className="block truncate text-xl font-medium text-white"
        >
          {showToolbar ? 'Edit Challenge Instructions' : 'Challenge Instructions'}
        </label>
        {showToolbar && (
          <MarkdownToolbar
            onInsertText={onInsertText}
            onMagicSnippet={onMagicSnippet}
          />
        )}

        <textarea
          ref={contentRef}
          value={contentPreview}
          id="content"
          placeholder="You can use Markdown here!"
          className="mt-2 h-40 w-full rounded-lg border-neutral-800 bg-neutral-900 px-5 py-4 text-white shadow-lg"
          onChange={(event) => onContentChange(event.target.value)}
        />
      </div>

      <div className="px-5 py-5">
        {HINT_SLOT_KEYS.map((slotKey, idx) => (
          <HintFieldRow
            key={slotKey}
            index={idx}
            hint={hints[idx] ?? ''}
            penaltyValue={penalty[idx] ?? 0}
            penaltyErr={penaltyErr}
            onHintChange={onHintChange}
            onPenaltyChange={onPenaltyChange}
          />
        ))}
      </div>
    </div>
  );
}
