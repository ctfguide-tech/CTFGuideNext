import Link from 'next/link';
import { Disclosure } from '@headlessui/react';
import { UpgradeProLink } from '@/components/nav/UpgradeProLink';

export function NavMobileMenu({
  links,
  username,
  guestAllowed,
  role,
  onLogout,
  onNotifications,
}) {
  const item =
    'flex min-h-11 w-full items-center rounded-md px-3 text-sm font-medium text-neutral-200 hover:bg-neutral-800 aria-[current]:bg-blue-400/10 aria-[current]:text-blue-300';
  return (
    <Disclosure.Panel className="absolute inset-x-0 top-full max-h-[calc(100dvh-4rem)] overflow-y-auto border-b border-neutral-700 bg-[#191b1f] p-3 shadow-xl lg:hidden">
      <div className="grid grid-cols-2 gap-1">
        <Disclosure.Button as={Link} href="/dashboard" className={item}>
          Dashboard
        </Disclosure.Button>
        {links.map(({ name, href, active }) => (
          <Disclosure.Button
            as={Link}
            href={href}
            key={href}
            aria-current={active ? 'page' : undefined}
            className={item}
          >
            {name}
          </Disclosure.Button>
        ))}
      </div>
      {!guestAllowed && (
        <div className="mt-2 grid grid-cols-2 gap-1 border-t border-neutral-700 pt-2">
          {username && (
            <Disclosure.Button
              as={Link}
              href={'/users/' + encodeURIComponent(username)}
              className={item}
            >
              Profile
            </Disclosure.Button>
          )}
          <Disclosure.Button as={Link} href="/terminal" className={item}>
            Terminal sessions
          </Disclosure.Button>
          <Disclosure.Button onClick={onNotifications} className={item}>
            Notifications
          </Disclosure.Button>
          <Disclosure.Button as={Link} href="/settings" className={item}>
            Settings
          </Disclosure.Button>
          {role === 'ADMIN' && (
            <Disclosure.Button as={Link} href="/moderation" className={item}>
              Moderation
            </Disclosure.Button>
          )}
          <Disclosure.Button as={Link} href="/report" className={item}>
            Help &amp; support
          </Disclosure.Button>
          <Disclosure.Button onClick={onLogout} className={item}>
            Sign out
          </Disclosure.Button>
          {role === 'USER' && (
            <div className="col-span-2 px-3 py-2">
              <UpgradeProLink role={role} />
            </div>
          )}
        </div>
      )}
    </Disclosure.Panel>
  );
}
