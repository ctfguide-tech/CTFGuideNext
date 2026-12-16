import { Locations } from '@/components/settingComponents/locations';

export function GeneralSettingsForm({
  firstName,
  setFirstName,
  lastName,
  setLastName,
  username,
  pfp,
  bio,
  setBio,
  githubHandle,
  setGithubHandle,
  email,
  location,
  setLocation,
  isSaving,
  onOpenAvatarModal,
  onSave,
}) {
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
          <label htmlFor="first-name" className="block text-sm font-medium leading-6 text-white">
            First name
          </label>
          <input
            type="text"
            name="first-name"
            id="first-name"
            autoComplete="given-name"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            className="mt-2 block w-full rounded-md border-none bg-neutral-800 py-1.5 text-white shadow-sm sm:text-sm sm:leading-6"
          />
        </div>

        <div className="sm:col-span-3">
          <label htmlFor="last-name" className="block text-sm font-medium leading-6 text-white">
            Last name
          </label>
          <input
            type="text"
            name="last-name"
            id="last-name"
            autoComplete="family-name"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            className="mt-2 block w-full rounded-md border-none bg-neutral-800 py-1.5 text-white shadow-sm sm:text-sm sm:leading-6"
          />
        </div>

        <div className="sm:col-span-6">
          <label htmlFor="username" className="block text-sm font-medium leading-6 text-white">
            Username
          </label>
          <div className="mt-2 flex rounded-md shadow-sm">
            <input
              type="text"
              name="username"
              id="username"
              autoComplete="username"
              value={username || 'lisamarie'}
              className="block w-full rounded-md border-none bg-neutral-800 py-1.5 text-white shadow-sm sm:text-sm sm:leading-6"
              disabled
            />
          </div>
        </div>

        <div className="sm:col-span-6">
          <span className="block text-sm font-medium leading-6 text-white">
            Profile Picture
          </span>
          <div className="mt-2 flex items-center">
            {pfp && (
              <img
                className="inline-block h-12 w-12 rounded-full"
                id="pfp"
                src={pfp}
                alt="Current avatar"
              />
            )}
            <button
              type="button"
              onClick={onOpenAvatarModal}
              className="ml-4 bg-neutral cursor-pointer block rounded-md px-3 py-2 text-sm font-semibold text-white shadow-sm ring-1 ring-inset ring-slate-300 hover:bg-neutral-800"
            >
              Change
            </button>
          </div>
        </div>

        <div className="sm:col-span-6">
          <label htmlFor="bio" className="block text-sm font-medium leading-6 text-white">
            Bio
          </label>
          <div className="mt-2">
            <textarea
              id="bio"
              name="bio"
              rows={4}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="block w-full rounded-md border-0 border-none bg-neutral-800 text-white shadow-sm placeholder:text-slate-400 focus:ring-2 focus:ring-inset focus:ring-blue-500 sm:py-1.5 sm:text-sm sm:leading-6"
            />
          </div>
          <p className="mt-3 text-sm text-white">
            Brief description for your profile. URLs are hyperlinked.
          </p>
        </div>

        <div className="sm:col-span-6">
          <label htmlFor="url" className="block text-sm font-medium leading-6 text-white">
            Github Username
          </label>
          <input
            type="text"
            onChange={(e) => setGithubHandle(e.target.value)}
            value={githubHandle}
            name="url"
            id="url"
            aria-describedby="github-link-preview"
            className="mt-2 block w-full rounded-md border-none bg-neutral-800 py-1.5 text-white shadow-sm sm:text-sm sm:leading-6"
          />
          <p id="github-link-preview" className="mt-0.5 block text-xs font-medium leading-6 text-white">
            Your GitHub link: github.com/{githubHandle}
          </p>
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
          <label htmlFor="email" className="block text-sm font-medium leading-6 text-white">
            Email address
          </label>
          <input
            type="text"
            name="email-address"
            id="email"
            autoComplete="email"
            value={email}
            className="mt-2 block w-full rounded-md border-none bg-neutral-800 py-1.5 text-white shadow-sm sm:text-sm sm:leading-6"
            disabled
          />
        </div>

        <div className="sm:col-span-3">
          <label htmlFor="location" className="block text-sm font-medium leading-6 text-white">
            Location
          </label>
          <Locations value={location} onChange={(e) => setLocation(e.target.value)} />
        </div>
      </div>

      <div className="flex justify-end gap-x-3 pt-8">
        <button
          id="save"
          type="button"
          disabled={isSaving}
          onClick={onSave}
          className="inline-flex justify-center rounded-md bg-blue-600 px-3 py-2 text-sm font-semibold text-white shadow-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        >
          {isSaving ? 'Saving...' : 'Save'}
        </button>
      </div>
    </div>
  );
}
