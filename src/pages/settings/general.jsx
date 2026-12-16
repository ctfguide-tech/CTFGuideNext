import Head from 'next/head';
import { Footer } from '@/components/Footer';
import { StandardNav } from '@/components/StandardNav';
import Sidebar from '@/components/settingComponents/sidebar';
import { useGeneralSettings } from '@/components/extracted/shard-09/useGeneralSettings';
import { GeneralSettingsForm } from '@/components/extracted/shard-09/GeneralSettingsForm';
import { AvatarUploadModal } from '@/components/extracted/shard-09/AvatarUploadModal';

export default function General() {
  const {
    isPopupOpen,
    setIsPopupOpen,
    previewUrl,
    pfp,
    username,
    firstName,
    setFirstName,
    lastName,
    setLastName,
    bio,
    setBio,
    githubHandle,
    setGithubHandle,
    email,
    location,
    setLocation,
    isSaving,
    handleImageChange,
    handleImageDrop,
    handleSaveAvatar,
    saveGeneral,
  } = useGeneralSettings();

  return (
    <>
      <Head>
        <title>User Settings</title>
        <meta name="description" content="Cybersecurity made easy for everyone" />
      </Head>

      <StandardNav />

      <div className="mx-auto flex max-w-6xl">
        <Sidebar />

        <div className="flex-1 xl:overflow-y-auto">
          <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
            <h1 className="text-3xl font-bold tracking-tight text-white">General</h1>

            <GeneralSettingsForm
              firstName={firstName}
              setFirstName={setFirstName}
              lastName={lastName}
              setLastName={setLastName}
              username={username}
              pfp={pfp}
              bio={bio}
              setBio={setBio}
              githubHandle={githubHandle}
              setGithubHandle={setGithubHandle}
              email={email}
              location={location}
              setLocation={setLocation}
              isSaving={isSaving}
              onOpenAvatarModal={() => setIsPopupOpen(true)}
              onSave={saveGeneral}
            />

            <AvatarUploadModal
              open={isPopupOpen}
              onClose={() => setIsPopupOpen(false)}
              pfp={pfp}
              previewUrl={previewUrl}
              onFileChange={handleImageChange}
              onDrop={handleImageDrop}
              onSave={handleSaveAvatar}
            />
          </div>
        </div>
      </div>

      <Footer />
    </>
  );
}
