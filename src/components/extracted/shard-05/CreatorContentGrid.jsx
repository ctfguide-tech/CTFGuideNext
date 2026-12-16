import Link from 'next/link';
import { formatUtcNumericDate } from '@/utils/formatters';

function FilterTabBar({ tabs, activeValue, onSelect }) {
  return (
    <div className="flex space-x-2 mb-4">
      {tabs.map((tab) => (
        <button
          key={tab.value}
          type="button"
          onClick={() => onSelect(tab.value)}
          className={`px-4 py-2 text-sm rounded-lg transition-colors duration-300 ${
            activeValue === tab.value
              ? 'bg-blue-600/90 text-white shadow-lg shadow-blue-600/20'
              : 'bg-white/5 text-neutral-400 hover:bg-white/10 hover:text-white'
          }`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}

const CHALLENGE_TABS = [
  { value: 'unverified', label: 'Unverified' },
  { value: 'pending', label: 'Pending' },
  { value: 'published', label: 'Published' },
];

const MODULE_TABS = [
  { value: 'unverified', label: 'Unverified' },
  { value: 'published', label: 'Published' },
];

const WRITEUP_TABS = [
  { value: 'all', label: 'All' },
  { value: 'draft', label: 'Drafts' },
  { value: 'published', label: 'Published' },
];

export default function CreatorContentGrid({
  challengeState,
  challenges,
  onSelectChallengeState,
  moduleState,
  modules,
  onSelectModuleState,
  writeupState,
  writeups,
  onSelectWriteupState,
  onNewWriteup,
}) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="bg-[#161616] rounded-2xl border border-[#232323] shadow-2xl overflow-hidden">
        <div className="p-6 border-b border-[#232323]">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-white">Challenges</h2>
            <Link
              href="/create/new"
              className="bg-blue-600 hover:bg-blue-700 text-white text-sm px-4 py-2 rounded-lg transition-colors duration-300"
            >
              New Challenge
            </Link>
          </div>
        </div>
        <div className="p-4">
          <FilterTabBar
            tabs={CHALLENGE_TABS}
            activeValue={challengeState}
            onSelect={onSelectChallengeState}
          />
          {challenges.length > 0 ? (
            <div className="space-y-3 max-h-[400px] overflow-y-auto scrollbar-thin scrollbar-thumb-neutral-700 scrollbar-track-neutral-800/50 pr-2">
              {challenges.map((challenge) => (
                <div
                  key={challenge.id}
                  className="flex items-center justify-between p-4 bg-[#1c1c1c] rounded-xl border border-[#2a2a2a] hover:border-[#333333] transition-colors duration-300"
                >
                  <div>
                    <h3 className="text-white font-medium">{challenge.title}</h3>
                    <p className="text-sm text-neutral-400 mt-1">
                      Last updated {formatUtcNumericDate(challenge.updatedAt, '—')}
                    </p>
                  </div>
                  <div className="flex space-x-3">
                    <Link
                      href={`/create/edit?id=${challenge.id}`}
                      aria-label={`Edit ${challenge.title || 'challenge'}`}
                      className="text-blue-400 hover:text-blue-300 transition-colors p-2 hover:bg-blue-600/10 rounded-lg"
                    >
                      <i className="fas fa-pencil-alt" aria-hidden="true" />
                    </Link>
                    <Link
                      href={`/challenges/${challenge.id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Open ${challenge.title || 'challenge'} in new tab`}
                      className="text-neutral-400 hover:text-neutral-300 transition-colors p-2 hover:bg-white/10 rounded-lg"
                    >
                      <i className="fas fa-external-link-alt" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 bg-[#1c1c1c] rounded-xl border border-[#2a2a2a]">
              <i className="fas fa-folder-open text-4xl text-neutral-600 mb-3" aria-hidden="true" />
              <p className="text-neutral-400">No challenges found</p>
            </div>
          )}
        </div>
      </div>

      <div className="bg-[#161616] rounded-2xl border border-[#232323] shadow-2xl overflow-hidden">
        <div className="p-6 border-b border-[#232323]">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-white">Learn Modules</h2>
            <Link
              href="/create/learn/editor"
              className="bg-blue-600 hover:bg-blue-700 text-white text-sm px-4 py-2 rounded-lg transition-colors duration-300"
            >
              Open Studio
            </Link>
          </div>
        </div>
        <div className="p-4">
          <FilterTabBar
            tabs={MODULE_TABS}
            activeValue={moduleState}
            onSelect={onSelectModuleState}
          />
          {modules.length > 0 ? (
            <div className="space-y-3 max-h-[500px] overflow-y-auto scrollbar-thin scrollbar-thumb-neutral-700 scrollbar-track-neutral-800/50 pr-2">
              {modules.map((module) => (
                <div
                  key={module.id}
                  className="flex items-center justify-between p-4 bg-[#1c1c1c] rounded-xl border border-[#2a2a2a] hover:border-[#333333] transition-colors duration-300"
                >
                  <div>
                    <h3 className="text-white font-medium">{module.title}</h3>
                    <p className="text-sm text-neutral-400 mt-1">
                      Last updated {formatUtcNumericDate(module.updatedAt, '—')}
                    </p>
                  </div>
                  <div className="flex space-x-3">
                    <Link
                      href={`/learn/${module.id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Open ${module.title || 'module'} in new tab`}
                      className="text-neutral-400 hover:text-neutral-300 transition-colors p-2 hover:bg-white/10 rounded-lg"
                    >
                      <i className="fas fa-external-link-alt" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 bg-[#1c1c1c] rounded-xl border border-[#2a2a2a]">
              <i className="fas fa-book text-4xl text-neutral-600 mb-3" aria-hidden="true" />
              <p className="text-neutral-400">No modules found</p>
            </div>
          )}
        </div>
      </div>

      <div className="bg-[#161616] rounded-2xl border border-[#232323] shadow-2xl overflow-hidden">
        <div className="p-6 border-b border-[#232323]">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-white">Writeups</h2>
            <button
              type="button"
              onClick={onNewWriteup}
              className="bg-blue-600/90 hover:bg-blue-600 text-white text-sm px-4 py-2 rounded-lg transition-colors duration-300 backdrop-blur-xl"
            >
              New Writeup
            </button>
          </div>
        </div>
        <div className="p-4">
          <FilterTabBar
            tabs={WRITEUP_TABS}
            activeValue={writeupState}
            onSelect={onSelectWriteupState}
          />
          {writeups.length > 0 ? (
            <div className="space-y-3 h-[500px] overflow-y-auto scrollbar-thin scrollbar-thumb-neutral-700 scrollbar-track-neutral-800/50 p-4">
              {writeups.map((writeup) => (
                <div
                  key={writeup.id}
                  className="flex items-center justify-between p-3 bg-neutral-800/30 rounded-lg hover:bg-neutral-800/50 transition-colors"
                >
                  <div>
                    <h3 className="text-white font-medium">{writeup.title}</h3>
                    <p className="text-sm text-neutral-400">
                      {writeup.draft ? (
                        <span className="text-yellow-500">Draft</span>
                      ) : (
                        <span className="text-green-500">Published</span>
                      )}
                      {' · '}
                      Last updated {formatUtcNumericDate(writeup.updatedAt, '—')}
                    </p>
                  </div>
                  <div className="flex space-x-2">
                    <Link
                      href={`/create/editor?cid=${writeup.id}`}
                      aria-label={`Edit ${writeup.title || 'writeup'}`}
                      className="text-blue-400 hover:text-blue-300 transition-colors"
                    >
                      <i className="fas fa-pencil-alt" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 bg-[#1c1c1c] rounded-xl border border-[#2a2a2a]">
              <i className="fas fa-pen-fancy text-4xl text-neutral-700 mb-3" aria-hidden="true" />
              <p className="text-neutral-400">No writeups yet</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
