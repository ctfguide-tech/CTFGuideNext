import React, { useState, useRef, useEffect } from 'react';
import { Locations } from '@/components/settingComponents/locations';
import request from '@/utils/request';
import 'react-loading-skeleton/dist/skeleton.css';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { ProfileFormSkeleton } from '@/components/shared/ProfileFormSkeleton';

export default function General() {
  const bioRef = useRef(null);

  const [inputText, setInputText] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [location, setLocation] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [tempBio, setTempBio] = useState('');

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();

    const fetchUserData = async () => {
      try {
        const userData = await request(
          `${process.env.NEXT_PUBLIC_API_URL}/account`,
          'GET',
          null,
          { signal: controller.signal }
        );
        if (cancelled || !userData) return;

        setInputText(userData.githubUrl || '');
        setFirstName(userData.firstName || '');
        setLastName(userData.lastName || '');
        setTempBio(userData.bio || '');
        setLocation(userData.location || '');
      } catch (err) {
        if (!cancelled) {
          console.error('Failed to fetch user data', err);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    fetchUserData();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, []);

  const saveGeneral = async () => {
    setIsSaving(true);

    const data = {
      bio: tempBio || '',
      githubUrl: inputText || '',
      firstName: firstName || '',
      lastName: lastName || '',
      location: location || '',
    };

    try {
      await request(`${process.env.NEXT_PUBLIC_API_URL}/account`, 'PUT', data);
      toast.success('Changes saved successfully!');
    } catch (err) {
      console.error('Failed to save general information', err);
      toast.error('Failed to save changes.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="flex-1 xl:overflow-y-auto">
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
        <h1 className="text-3xl font-bold tracking-tight text-white">
          General
        </h1>

        {isLoading ? (
          <ProfileFormSkeleton githubHandle={inputText} />
        ) : (
          <div className="mt-6 space-y-8">
            <div className="grid grid-cols-1 gap-y-6 sm:grid-cols-6 sm:gap-x-6">
              <div className="sm:col-span-6">
                <h2 className="text-xl font-medium text-white">Profile</h2>
                <p className="mt-1 text-sm text-white">
                  This information will be displayed publicly so be careful what
                  you share.
                </p>
              </div>

              <div className="sm:col-span-3">
                <label
                  htmlFor="profile-first-name"
                  className="mb-1 block text-sm font-medium text-white"
                >
                  First name
                </label>
                <input
                  id="profile-first-name"
                  type="text"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="w-full rounded-md bg-neutral-800 px-3 py-2 text-white"
                  placeholder="First Name"
                />
              </div>

              <div className="sm:col-span-3">
                <label
                  htmlFor="profile-last-name"
                  className="mb-1 block text-sm font-medium text-white"
                >
                  Last name
                </label>
                <input
                  id="profile-last-name"
                  type="text"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="w-full rounded-md bg-neutral-800 px-3 py-2 text-white"
                  placeholder="Last Name"
                />
              </div>

              <div className="sm:col-span-6">
                <label
                  htmlFor="profile-bio"
                  className="mb-1 block text-sm font-medium text-white"
                >
                  Bio
                </label>
                <textarea
                  id="profile-bio"
                  ref={bioRef}
                  value={tempBio}
                  onChange={(e) => setTempBio(e.target.value)}
                  className="w-full rounded-md bg-neutral-800 px-3 py-2 text-white"
                  placeholder="Bio"
                />
                <p className="mt-3 text-sm text-white">
                  Brief description for your profile. URLs are hyperlinked.
                </p>
              </div>

              <div className="sm:col-span-6">
                <label
                  htmlFor="url"
                  className="mb-1 block text-sm font-medium text-white"
                >
                  GitHub Username
                </label>
                <input
                  id="url"
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  className="w-full rounded-md bg-neutral-800 px-3 py-2 text-white"
                  placeholder="Your GitHub link: github.com/"
                />
                <p className="mt-0.5 block text-xs font-medium leading-6 text-white">
                  Your GitHub link: github.com/{inputText}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-y-6 pt-8 sm:grid-cols-6 sm:gap-x-6">
              <div className="sm:col-span-6">
                <h2 className="text-xl font-medium text-white">
                  Personal Information
                </h2>
                <p className="mt-1 text-sm text-white">
                  This information will be displayed publicly so be careful what
                  you share.
                </p>
              </div>

              <div className="sm:col-span-3">
                <label
                  htmlFor="profile-location"
                  className="mb-1 block text-sm font-medium text-white"
                >
                  Location
                </label>
                <input
                  id="profile-location"
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full rounded-md bg-neutral-800 px-3 py-2 text-white"
                  placeholder="Location"
                />
              </div>

              <div className="sm:col-span-3">
                <Locations
                  selectedLocation={location}
                  setSelectedLocation={setLocation}
                />
              </div>
            </div>

            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={saveGeneral}
                disabled={isSaving}
                className="rounded-md bg-blue-500 px-4 py-2 text-white disabled:opacity-50"
              >
                {isSaving ? 'Saving...' : 'Save'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
