import { useState } from 'react';
import { Eye, EyeOff, LockKeyhole } from 'lucide-react';
import styles from './Settings.module.css';

export default function PasswordField({ id, label, value, onChange, ...props }) {
  const [visible, setVisible] = useState(false);
  const Toggle = visible ? EyeOff : Eye;
  return (
    <div>
      <label htmlFor={id} className={styles.label}>{label}</label>
      <div className={styles.control}>
        <LockKeyhole size={17} aria-hidden="true" />
        <input
          type={visible ? 'text' : 'password'}
          name={id}
          id={id}
          required
          autoComplete={id === 'oldPassword' ? 'current-password' : 'new-password'}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          {...props}
        />
        <button
          type="button"
          aria-label={`${visible ? 'Hide' : 'Show'} ${label.toLowerCase()}`}
          aria-controls={id}
          onClick={() => setVisible(!visible)}
        >
          <Toggle size={17} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
