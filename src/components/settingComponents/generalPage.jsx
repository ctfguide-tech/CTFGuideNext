import { useContext, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, Camera, Crown, ImagePlus } from 'lucide-react';
import { Context } from '@/context';
import { GeneralProfileFields } from '@/components/extracted/shard-08/GeneralFormSections';
import { ImageCropDialog } from '@/components/extracted/shard-08/ImageCropDialog';
import { ProUpgradeModal } from '@/components/extracted/shard-08/ProUpgradeModal';
import { SettingsActions, SettingsLayout, SettingsLoading } from './SettingsLayout';
import { useSettingsForm } from './useSettingsForm';
import styles from './Settings.module.css';

function readProfile(account) {
  if (!account?.username) return null;
  const { firstName, lastName, bio, githubUrl, location } = account;
  return {
    firstName: firstName || '',
    lastName: lastName || '',
    bio: bio || '',
    githubUrl: githubUrl || '',
    location: location || '',
  };
}

function AccountHeader({ account, dirty }) {
  const { username, email, role } = account;
  const { setProfilePic } = useContext(Context);
  const [avatar, setAvatar] = useState(account.profileImage || `https://robohash.org/${encodeURIComponent(username)}.png?set=set1&size=150x150`);
  const [banner, setBanner] = useState(account.bannerImage);
  const [dialog, setDialog] = useState(null);
  const [message, setMessage] = useState('');
  const canEditBanner = role === 'PRO' || role === 'ADMIN';

  function imageSaved(url) {
    if (dialog === 'avatar') {
      setAvatar(url);
      setProfilePic(url);
      setMessage('Profile picture updated');
    } else {
      setBanner(url);
      setMessage('Banner updated');
    }
    setDialog(null);
  }

  return (
    <section className={`${styles.panel} mb-5`} aria-label="Account">
      <div className={styles.banner}>
        {banner && <Image src={banner} alt="" fill unoptimized className="object-cover" onError={() => setBanner('')} />}
        <button
          type="button"
          className={styles.changeBanner}
          onClick={() => setDialog(canEditBanner ? 'banner' : 'upgrade')}
        >
          <ImagePlus size={15} aria-hidden="true" className="hidden sm:block" />
          Edit banner
          {!canEditBanner && <Crown size={15} className="text-amber-300" aria-label="Pro only" />}
        </button>
      </div>
      <div className={styles.identity}>
        <button
          type="button"
          className={styles.avatar}
          aria-label="Change profile picture"
          title="Change profile picture"
          onClick={() => setDialog('avatar')}
        >
          {avatar ? (
            <Image src={avatar} alt="" width={96} height={96} unoptimized onError={() => setAvatar('')} />
          ) : username[0].toUpperCase()}
          <span><Camera size={16} aria-hidden="true" /></span>
        </button>
        <div className="min-w-0">
          <h2 className={styles.heading}>{username}</h2>
          {email && <p className="mt-0.5 text-[var(--muted)]"><span className="sr-only">Account email </span>{email}</p>}
        </div>
        <Link
          href={`/users/${encodeURIComponent(username)}`}
          target="_blank"
          rel="noopener noreferrer"
          className={styles.secondary}
          aria-label="View profile in a new tab"
        >
          View profile <ArrowUpRight size={16} aria-hidden="true" />
        </Link>
      </div>
      <span role="status" className="sr-only">{message}</span>
      {dialog === 'upgrade' && <ProUpgradeModal open dirty={dirty} onClose={() => setDialog(null)} />}
      {(dialog === 'avatar' || dialog === 'banner') && (
        <ImageCropDialog
          banner={dialog === 'banner'}
          username={username}
          currentImage={dialog === 'banner' ? banner : avatar}
          onClose={() => setDialog(null)}
          onSaved={imageSaved}
        />
      )}
    </section>
  );
}

export default function General() {
  const form = useSettingsForm('', readProfile, (result) => result?.success);
  return (
    <SettingsLayout section="profile" dirty={form.dirty}>
      {!form.data ? <SettingsLoading label="profile" {...form.loading} /> : (
        <>
          <AccountHeader account={form.data} dirty={form.dirty} />
          <form className={styles.panel} onSubmit={form.save}>
            <fieldset disabled={form.status === 'saving'} className={styles.body}>
              <div className="mb-5">
                <h2 className={styles.heading}>Public profile</h2>
                <p className={styles.subtitle}>These details are visible to other CTFGuide users.</p>
              </div>
              <GeneralProfileFields values={form.values} change={form.change} />
            </fieldset>
            <SettingsActions id="save" {...form.actions} />
          </form>
        </>
      )}
    </SettingsLayout>
  );
}
