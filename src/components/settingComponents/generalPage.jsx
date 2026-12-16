import React, { useContext } from 'react';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { Context } from '@/context';
import { ProfileFormSkeleton } from '@/components/shared/ProfileFormSkeleton';
import { useGeneralSettings } from '@/components/extracted/shard-08/useGeneralSettings';
import {
  GeneralPersonalInfoFields,
  GeneralProfileFields,
} from '@/components/extracted/shard-08/GeneralFormSections';
import { ImageCropDialog } from '@/components/extracted/shard-08/ImageCropDialog';
import { ProUpgradeModal } from '@/components/extracted/shard-08/ProUpgradeModal';

export default function General() {
  const { role } = useContext(Context);
  const settings = useGeneralSettings();
  const canEditBanner = role === 'PRO' || role === 'ADMIN';

  return (
    <div className="flex-1 xl:overflow-y-auto">
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
        <h1 className="text-3xl font-bold tracking-tight text-white">General</h1>

        {settings.isLoading ? (
          <ProfileFormSkeleton githubHandle={settings.githubHandle} />
        ) : (
          <div className="mt-6 space-y-8">
            <GeneralProfileFields settings={settings} canEditBanner={canEditBanner} />

            <GeneralPersonalInfoFields
              email={settings.userData?.email || ''}
              location={settings.location}
              setLocation={settings.setLocation}
            />

            <ImageCropDialog
              open={settings.isPopupOpen}
              onClose={() => settings.setIsPopupOpen(false)}
              onBackdropClick={() => {
                settings.setIsPopupOpen(false);
                localStorage.setItem('22-18-update', 'false');
              }}
              title="Upload a profile picture"
              descriptionPrefix="Your profile picture will be used as your avatar on the platform. So make sure it's a good representation of you! Make sure your profile picture follows CTFGuide's"
              imageSrc={settings.imageUrl}
              crop={settings.crop}
              setCrop={settings.setCrop}
              zoom={settings.zoom}
              setZoom={settings.setZoom}
              aspect={1}
              cropFrameWidth="300px"
              onCropComplete={settings.onCropComplete}
              fileInputId="profileImageInput"
              zoomInputId="profile-zoom-range"
              zoomLabel="Profile picture zoom"
              onSave={settings.handleSaveChanges}
              isSaving={settings.isSaving}
            />

            <ImageCropDialog
              open={settings.isBannerPopupOpen}
              onClose={() => settings.setIsBannerPopupOpen(false)}
              title="Upload a banner image"
              descriptionPrefix="Your banner will replace the default banner on your profile. All images must follow CTFGuide's"
              imageSrc={settings.banner}
              crop={settings.bannerCrop}
              setCrop={settings.setBannerCrop}
              zoom={settings.bannerZoom}
              setZoom={settings.setBannerZoom}
              aspect={6}
              cropFrameWidth="400px"
              onCropComplete={settings.onBannerCropComplete}
              fileInputId="bannerImageInput"
              zoomInputId="banner-zoom-range"
              zoomLabel="Banner image zoom"
              onSave={settings.handleBannerSaveChanges}
              isSaving={settings.isSaving}
            />

            <div className="flex justify-end">
              <button
                type="button"
                onClick={settings.saveGeneral}
                className="rounded-md bg-blue-500 px-4 py-2 text-white"
                disabled={settings.isSaving}
              >
                {settings.isSaving ? 'Saving…' : 'Save Changes'}
              </button>
            </div>
          </div>
        )}

        <ProUpgradeModal
          open={settings.showUpgradeModal}
          onClose={() => settings.setShowUpgradeModal(false)}
        />
      </div>

      <ToastContainer
        position="top-right"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="dark"
      />
    </div>
  );
}
