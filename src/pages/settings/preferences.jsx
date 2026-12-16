import { BadgeCheck, UserPlus } from 'lucide-react';
import { SettingsActions, SettingsLayout, SettingsLoading } from '@/components/settingComponents/SettingsLayout';
import { useSettingsForm } from '@/components/settingComponents/useSettingsForm';
import styles from '@/components/settingComponents/Settings.module.css';

const notifications = [
  {
    key: 'FRIEND_ACCEPT', id: 'friend-notif', icon: UserPlus,
    title: 'Friend requests',
    description: 'Email me when someone sends or accepts a friend request.',
  },
  {
    key: 'CHALLENGE_VERIFY', id: 'challenge-notif', icon: BadgeCheck,
    title: 'Challenge verification',
    description: 'Email me when a challenge I created is verified.',
  },
];

function readPreferences(rows) {
  if (!Array.isArray(rows)) return null;
  return Object.fromEntries(notifications.map(({ key }) => [
    key, rows.find((row) => row.preference === key)?.value === true,
  ]));
}

export default function Preferences() {
  const form = useSettingsForm('/preferences', readPreferences, Array.isArray);
  return (
    <SettingsLayout section="preferences" dirty={form.dirty}>
      <div className="mb-6">
        <h2 className={styles.heading}>Email preferences</h2>
        <p className={styles.subtitle}>Choose which updates you receive by email.</p>
      </div>
      {!form.values ? <SettingsLoading label="email preferences" {...form.loading} /> : (
        <form className={styles.panel} onSubmit={form.save}>
          <fieldset className="min-w-0 divide-y divide-white/10 px-5 sm:px-7" disabled={form.status === 'saving'}>
            <legend className="sr-only">Email notifications</legend>
            {notifications.map(({ key, id, title, description, icon: Icon }) => (
              <label htmlFor={id} key={key} className="flex cursor-pointer items-center gap-4 py-6">
                <Icon size={21} aria-hidden="true" className="hidden shrink-0 text-blue-300 sm:block" />
                <span className="grow">
                  <span id={`${id}-title`} className="block text-[15px] font-[580]">{title}</span>
                  <span id={`${id}-description`} className={`${styles.subtitle} block`}>{description}</span>
                </span>
                <input
                  id={id}
                  type="checkbox"
                  role="switch"
                  className={styles.toggle}
                  name={key}
                  checked={form.values[key]}
                  onChange={(event) => form.change(key, event.target.checked)}
                  aria-labelledby={`${id}-title`}
                  aria-describedby={`${id}-description`}
                />
              </label>
            ))}
          </fieldset>
          <SettingsActions id="savePreferences" {...form.actions} />
        </form>
      )}
    </SettingsLayout>
  );
}
