import Link from 'next/link';

const TUTORIALS = [
  {
    title: 'Challenge Creation',
    description: 'Learn how to create engaging CTF challenges',
    icon: 'fas fa-flag',
    iconColor: 'text-blue-400/80',
    gradient: 'from-blue-600/20 via-blue-800/20',
    videoId: 'YOUR_YOUTUBE_VIDEO_ID_1',
  },
  {
    title: 'Writeup Mastery',
    description: 'Master the art of creating helpful writeups',
    icon: 'fas fa-pen-fancy',
    iconColor: 'text-purple-400/80',
    gradient: 'from-purple-600/20 via-purple-800/20',
    videoId: 'YOUR_YOUTUBE_VIDEO_ID_2',
  },
  {
    title: 'Learning Modules',
    description: 'Design educational content for CTF learners',
    icon: 'fas fa-book',
    iconColor: 'text-green-400/80',
    gradient: 'from-green-600/20 via-green-800/20',
    videoId: 'YOUR_YOUTUBE_VIDEO_ID_3',
  },
];

export function CreatorSubNav() {
  return (
    <div className="border-b border-[#232323] bg-[#161616]/80 backdrop-blur-xl sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center space-x-8 h-16">
          <Link
            href="/create"
            className="text-sm font-medium border-b-2 h-full flex items-center transition-colors border-blue-500 text-white"
          >
            Home
          </Link>
          <Link
            href="/create/compute"
            className="text-sm font-medium border-b-2 h-full flex items-center transition-colors border-transparent text-neutral-400 hover:text-white hover:border-[#333333]"
          >
            <i className="fas fa-server mr-2" aria-hidden="true" />
            Docker Containers{' '}
            <span className="text-xs px-1 ml-2 rounded bg-blue-900 text-white">BETA</span>
          </Link>
          <Link
            href="/create/earnings"
            className="text-sm font-medium border-b-2 h-full flex items-center transition-colors border-transparent text-neutral-400 hover:text-white hover:border-[#333333]"
          >
            <i className="fas fa-wallet mr-2" aria-hidden="true" />
            Earnings
          </Link>
          <Link
            href="/create/settings"
            className="hidden text-sm font-medium border-b-2 h-full flex items-center transition-colors border-transparent text-neutral-400 hover:text-white hover:border-[#333333]"
          >
            <i className="fas fa-cog mr-2" aria-hidden="true" />
            Creator Settings
          </Link>
        </div>
      </div>
    </div>
  );
}

export function CreatorStudioBanner({ creatorMode, onToggleCreatorMode, onOpenTutorial }) {
  return (
    <div className="bg-[#161616] rounded-2xl border border-[#232323] shadow-2xl p-6 mb-8">
      <div className="flex items-center justify-between mb-2">
        <div>
          <h1 className="text-2xl font-bold text-white">Creator Studio</h1>
          <p className="text-neutral-400 mt-1">Manage your challenges, modules, and writeups</p>
        </div>
        <div className="flex items-center gap-3">
          <div className={`flex items-center ${creatorMode ? 'text-green-400' : 'text-neutral-400'}`}>
            <div
              className={`w-2 h-2 rounded-full mr-2 ${
                creatorMode ? 'bg-green-400' : 'bg-neutral-400'
              }`}
            />
            <span className="text-sm">Creator Mode</span>
          </div>
          <button
            type="button"
            onClick={onToggleCreatorMode}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors duration-300 ${
              creatorMode
                ? 'bg-[#1c1c1c] text-neutral-400 hover:bg-[#232323] hover:text-white border border-[#2a2a2a]'
                : 'bg-blue-600 text-white hover:bg-blue-700'
            }`}
          >
            {creatorMode ? 'Switch to Viewer' : 'Switch to Creator'}
          </button>
        </div>
      </div>

      <div className="hidden grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
        {TUTORIALS.map((tutorial) => (
          <button
            key={tutorial.title}
            type="button"
            className="text-left group bg-[#1c1c1c] rounded-xl border border-[#2a2a2a] overflow-hidden hover:border-[#333333] transition-colors duration-300 cursor-pointer"
            onClick={() => onOpenTutorial(tutorial)}
          >
            <div
              className={`aspect-video w-full overflow-hidden relative bg-gradient-to-br ${tutorial.gradient} to-[#1c1c1c] p-6 flex items-end`}
            >
              <div className="absolute top-6 left-6">
                <i className={`${tutorial.icon} text-2xl ${tutorial.iconColor}`} aria-hidden="true" />
              </div>
              <h3 className="text-lg text-white font-medium">{tutorial.title}</h3>
            </div>
            <div className="p-4">
              <p className="text-sm text-neutral-400 mb-3">{tutorial.description}</p>
              <span className="inline-flex items-center text-sm text-blue-400 hover:text-blue-300 group-hover:translate-x-1 transition-transform">
                Watch Tutorial
                <svg
                  className="w-4 h-4 ml-1"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

export function CreatorStatsOverview({ stats }) {
  return (
    <div className="bg-[#161616] rounded-2xl border border-[#232323] shadow-2xl p-8 mb-8">
      <h2 className="text-2xl font-semibold text-white mb-6">Creator Overview</h2>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {stats.map((stat) => (
          <div
            key={stat.id}
            className="bg-[#1c1c1c] rounded-xl p-6 border border-[#2a2a2a] hover:border-[#333333] transition-transform duration-300 hover:-translate-y-1"
          >
            <dt className="text-neutral-400 text-sm font-medium">{stat.name}</dt>
            <dd className="text-3xl font-semibold text-white mt-2">{stat.value}</dd>
          </div>
        ))}
      </div>
    </div>
  );
}
