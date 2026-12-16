import { useRouter } from 'next/router';

export default function Dropdown({ tab }) {
  const router = useRouter();

  return (
    <div className="mt-10 flex-none pl-4 pr-4 border-none ">
      <label htmlFor="settings-section-select" className="sr-only">
        Settings Section
      </label>
      <select
        id="settings-section-select"
        className="w-full p-2 text-lg font-medium text-white bg-neutral-800 border-none rounded"
        value={tab} // Set the default value based on the tab prop
        onChange={(e) => router.push(e.target.value, null, { shallow: true })}
      >
        <option value="../settings">General</option>
        <option value="../settings/security">Security</option>
        <option value="../settings/preferences">Email Preferences</option>
        <option value="../settings/billing">Billing</option>
      </select>
    </div>
  );
}