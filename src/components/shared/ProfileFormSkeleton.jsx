import Skeleton from 'react-loading-skeleton';

export function ProfileFormSkeleton({ githubHandle = '' }) {
  return (
    <div className="mt-6 space-y-8">
      <div className="grid grid-cols-1 gap-y-6 sm:grid-cols-6 sm:gap-x-6">
        <div className="sm:col-span-6">
          <h2 className="text-xl font-medium text-white">Profile</h2>
          <p className="mt-1 text-sm text-white">
            This information will be displayed publicly so be careful what you share.
          </p>
        </div>

        <div className="sm:col-span-3">
          <Skeleton height={40} baseColor="#262626" highlightColor="#3a3a3a" />
        </div>

        <div className="sm:col-span-3">
          <Skeleton height={40} baseColor="#262626" highlightColor="#3a3a3a" />
        </div>

        <div className="sm:col-span-6">
          <Skeleton height={40} baseColor="#262626" highlightColor="#3a3a3a" />
        </div>

        <div className="sm:col-span-6">
          <Skeleton height={100} baseColor="#262626" highlightColor="#3a3a3a" />
          <p className="mt-3 text-sm text-white">
            Brief description for your profile. URLs are hyperlinked.
          </p>
        </div>

        <div className="sm:col-span-6">
          <Skeleton height={40} baseColor="#262626" highlightColor="#3a3a3a" />
          <span className="mt-0.5 block text-xs font-medium leading-6 text-white">
            Your GitHub link: github.com/{githubHandle}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-y-6 pt-8 sm:grid-cols-6 sm:gap-x-6">
        <div className="sm:col-span-6">
          <h2 className="text-xl font-medium text-white">Personal Information</h2>
          <p className="mt-1 text-sm text-white">
            This information will be displayed publicly so be careful what you share.
          </p>
        </div>

        <div className="sm:col-span-3">
          <Skeleton height={40} baseColor="#262626" highlightColor="#3a3a3a" />
        </div>

        <div className="sm:col-span-3">
          <Skeleton height={40} baseColor="#262626" highlightColor="#3a3a3a" />
        </div>
      </div>
    </div>
  );
}
