import { Dialog } from '@headlessui/react';
import { useState } from 'react';
import Image from 'next/image';
import { X } from 'lucide-react';
import styles from './Player.module.css';

export function Avatar({ user, size = 44 }) {
  const [broken, setBroken] = useState(false);
  const name = user.username || '';
  const src =
    user.profileImage ||
    'https://robohash.org/' + encodeURIComponent(name) + '.png?set=set1&size=150x150';
  return (
    <span className={styles.avatar} style={{ '--avatar-size': size + 'px' }}>
      {!broken && validImage(src) ? (
        <Image
          unoptimized
          width={size}
          height={size}
          onError={() => setBroken(true)}
          src={src}
          alt={name + ' avatar'}
          referrerPolicy="no-referrer"
        />
      ) : (
        name[0]?.toUpperCase()
      )}
    </span>
  );
}

export function validImage(url) {
  return typeof url === 'string' && /^(https:\/\/[^/\\\s]+\/|\/[^/\\])/i.test(url);
}

export function Modal({ title, close, children }) {
  return (
    <Dialog open onClose={close} className={styles.dialog}>
      <div className={styles.scrim} aria-hidden />
      <div className={styles.dialogInner}>
        <Dialog.Panel className={styles.dialogBody}>
          <div className={styles.row}>
            <Dialog.Title className={styles.heading}>{title}</Dialog.Title>
            <button type="button" className={styles.icon} aria-label="Close dialog" onClick={close}>
              <X size={19} aria-hidden />
            </button>
          </div>
          {children}
        </Dialog.Panel>
      </div>
    </Dialog>
  );
}

export function ResourceState({ resource, name }) {
  return (
    <div className={styles.message} role="status">
      {resource.loading ? (
        'Loading ' + name + '…'
      ) : (
        <>
          Couldn’t load {name}.{' '}
          <button type="button" className={styles.link} onClick={resource.reload}>
            Try again
          </button>
        </>
      )}
    </div>
  );
}
