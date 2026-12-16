import { Locations } from '@/components/settingComponents/locations';
import { BioEditorField } from '@/components/extracted/shard-08/BioEditorField';

export function GeneralProfileFields({ settings, canEditBanner }) {
  return (
    <div className="grid grid-cols-1 gap-y-6 sm:grid-cols-6 sm:gap-x-6">
      <div className="sm:col-span-6">
        <h2 className="text-xl font-medium text-white">Profile</h2>
        <p className="mt-1 text-sm text-white">
          This information will be displayed publicly so be careful what you share.
        </p>
      </div>

      <div className="sm:col-span-3">
        <label
          htmlFor="first-name"
          className="block text-sm font-medium leading-6 text-white"
        >
          First name
        </label>
        <input
          type="text"
          name="first-name"
          id="first-name"
          autoComplete="given-name"
          value={settings.firstName}
          onChange={(e) => settings.setFirstName(e.target.value)}
          className="mt-2 block w-full rounded-md border-none bg-neutral-800 py-1.5 text-white shadow-sm sm:text-sm sm:leading-6"
        />
      </div>

      <div className="sm:col-span-3">
        <label
          htmlFor="last-name"
          className="block text-sm font-medium leading-6 text-white"
        >
          Last name
        </label>
        <input
          type="text"
          name="last-name"
          id="last-name"
          autoComplete="family-name"
          value={settings.lastName}
          onChange={(e) => settings.setLastName(e.target.value)}
          className="mt-2 block w-full rounded-md border-none bg-neutral-800 py-1.5 text-white shadow-sm sm:text-sm sm:leading-6"
        />
      </div>

      <div className="sm:col-span-6">
        <label
          htmlFor="username"
          className="block text-sm font-medium leading-6 text-white"
        >
          Username
        </label>
        <div className="mt-2 flex rounded-md shadow-sm">
          <input
            type="text"
            name="username"
            id="username"
            autoComplete="username"
            value={settings.username}
            className="block w-full rounded-md border-none bg-neutral-800 py-1.5 text-white shadow-sm sm:text-sm sm:leading-6"
            disabled
          />
        </div>
      </div>

      <div className="sm:col-span-2">
        <span className="flex text-sm font-medium leading-6 text-white">
          Profile Picture
        </span>
        <div className="mt-2 flex items-center">
          {settings.pfp && (
            <img
              className="inline-block h-12 w-12 rounded-full"
              id="pfp"
              src={settings.pfp}
              alt={settings.username ? `${settings.username} avatar` : 'User avatar'}
            />
          )}
          <input
            className="hidden"
            type="file"
            id="profileImageInput"
            aria-label="Upload profile picture"
            onChange={settings.handleImageChange}
            accept="image/*"
          />
          <button
            type="button"
            onClick={settings.handlePopupOpen}
            className="bg-neutral cursor:pointer ml-4 block rounded-md px-3 py-2 text-sm font-semibold text-white shadow-sm ring-1 ring-inset ring-slate-300 hover:bg-neutral-800 peer-focus:ring-2 peer-focus:ring-blue-600"
          >
            Change
          </button>
        </div>
      </div>

      <div className="sm:col-span-4">
        <span className="flex text-sm font-medium leading-6 text-white">
          Banner Picture{' '}
          <span className="ml-2 rounded-sm bg-gradient-to-br from-amber-600 via-yellow-700 via-75% to-amber-600 px-2 py-[-1px] text-xs font-bold">
            <i className="fas fa-crown fa-fw" aria-hidden="true" /> Exclusive to Pro
          </span>
        </span>
        <div className="mt-2 flex items-center">
          {settings.banner && (
            <img
              className="h-12 w-full object-cover"
              id="banner"
              src={settings.banner}
              alt="Profile banner"
            />
          )}
          <input
            className="hidden"
            type="file"
            id="bannerImageInput"
            aria-label="Upload banner image"
            onChange={settings.handleBannerChange}
            accept="image/*"
          />
          <button
            type="button"
            onClick={
              canEditBanner
                ? settings.handleBannerPopupOpen
                : () => settings.setShowUpgradeModal(true)
            }
            className="bg-neutral cursor:pointer ml-4 block rounded-md px-3 py-2 text-sm font-semibold text-white shadow-sm ring-1 ring-inset ring-slate-300 hover:bg-neutral-800 peer-focus:ring-2 peer-focus:ring-blue-600"
          >
            Change
          </button>
        </div>
      </div>

      <BioEditorField
        tempBio={settings.tempBio}
        setTempBio={settings.setTempBio}
        showBioPreview={settings.showBioPreview}
        setShowBioPreview={settings.setShowBioPreview}
      />

      <div className="sm:col-span-6">
        <label
          htmlFor="url"
          className="block text-sm font-medium leading-6 text-white"
        >
          Github Username
        </label>
        <input
          type="text"
          onChange={(e) => settings.setGithubHandle(e.target.value)}
          name="url"
          id="url"
          value={settings.githubHandle}
          className="mt-2 block w-full rounded-md border-none bg-neutral-800 py-1.5 text-white shadow-sm sm:text-sm sm:leading-6"
        />
        <label
          htmlFor="url"
          className="mt-0.5 block text-xs font-medium leading-6 text-white"
        >
          Your GitHub link: github.com/{settings.githubHandle}
        </label>
      </div>
    </div>
  );
}

export function GeneralPersonalInfoFields({ email, location, setLocation }) {
  return (
    <div className="grid grid-cols-1 gap-y-6 pt-8 sm:grid-cols-6 sm:gap-x-6">
      <div className="sm:col-span-6">
        <h2 className="text-xl font-medium text-white">Personal Information</h2>
        <p className="mt-1 text-sm text-white">
          This information will be displayed publicly so be careful what you share.
        </p>
      </div>

      <div className="sm:col-span-3">
        <label
          htmlFor="email"
          className="block text-sm font-medium leading-6 text-white"
        >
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
        <label
          htmlFor="country"
          className="block text-sm font-medium leading-6 text-white"
        >
          Location
        </label>
        <Locations
          id="country"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
        />
      </div>
    </div>
  );
}
