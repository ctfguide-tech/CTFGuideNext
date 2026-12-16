import Link from 'next/link';
import { AtSign, Cake } from 'lucide-react';
import auth from '@/components/auth/AuthLayout.module.css';
import s from './Onboarding.module.css';

const USERNAME_HELP = 'Use 3–20 letters or digits. Start with a letter.';

// Use the visitor’s calendar day throughout. Parsing a date-only string as a
// timestamp can move the age cutoff by a day in some time zones.
function birthdayLimit() {
  const now = new Date();
  const year = now.getFullYear() - 13;
  const month = now.getMonth() + 1;
  const day = Math.min(now.getDate(), new Date(year, month, 0).getDate());
  return [
    year,
    String(month).padStart(2, '0'),
    String(day).padStart(2, '0'),
  ].join('-');
}

export function validateField(field, editing = false) {
  if (field.name === 'username') {
    const username = field.value.trim();
    if (!username) return editing ? '' : 'Choose a username.';
    if (!/^[a-zA-Z]/.test(username))
      return 'Start your username with a letter.';
    if (!/^[a-zA-Z0-9]+$/.test(username))
      return 'Use only letters and numbers.';
    if ((!editing && username.length < 3) || username.length > 20)
      return 'Use 3–20 characters.';
  }
  if (field.name === 'birthday') {
    if (!field.value || field.validity.badInput)
      return 'Enter your date of birth.';
    if (field.validity.rangeUnderflow)
      return 'Enter a date on or after January 1, 1900.';
    if (field.validity.rangeOverflow)
      return 'You must be at least 13 years old to join.';
  }
  if (field.name === 'terms' && !field.checked)
    return 'Accept the terms and privacy policy to continue.';
  return '';
}

function Feedback({ name, error, children }) {
  if (!error && !children) return null;
  return (
    <p
      id={name + '-feedback'}
      className={error ? s.error : s.hint}
      role={error ? 'alert' : undefined}
    >
      {error || children}
    </p>
  );
}

export function ProfileFields({ errors, busy }) {
  return (
    <>
      <div>
        <label htmlFor="onboarding-username" className={auth.label}>
          Public username
        </label>
        <div className={auth.field}>
          <AtSign size={18} strokeWidth={1.7} aria-hidden="true" />
          <input
            name="username"
            id="onboarding-username"
            autoComplete="username"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            placeholder="yourname"
            required
            readOnly={busy}
            aria-invalid={Boolean(errors.username)}
            aria-describedby="username-feedback"
            onBlur={({ target }) => {
              target.value = target.value.trim().toLowerCase();
            }}
          />
        </div>
        <Feedback name="username" error={errors.username}>
          {USERNAME_HELP}
        </Feedback>
      </div>
      <fieldset>
        <legend className={auth.label}>
          Name <span className={s.optional}>(optional)</span>
        </legend>
        <div className={s.names}>
          <div className={auth.field}>
            <label className="sr-only" htmlFor="onboarding-firstname">
              First name
            </label>
            <input
              id="onboarding-firstname"
              name="firstName"
              autoComplete="given-name"
              placeholder="First name"
              readOnly={busy}
            />
          </div>
          <div className={auth.field}>
            <label className="sr-only" htmlFor="onboarding-lastname">
              Last name
            </label>
            <input
              id="onboarding-lastname"
              name="lastName"
              autoComplete="family-name"
              placeholder="Last name"
              readOnly={busy}
            />
          </div>
        </div>
      </fieldset>
      <div>
        <label htmlFor="onboarding-birthday" className={auth.label}>
          Date of birth
        </label>
        <div className={auth.field}>
          <Cake size={18} strokeWidth={1.7} aria-hidden="true" />
          <input
            id="onboarding-birthday"
            name="birthday"
            type="date"
            autoComplete="bday"
            min="1900-01-01"
            max={birthdayLimit()}
            required
            readOnly={busy}
            aria-invalid={Boolean(errors.birthday)}
            aria-describedby="birthday-feedback"
          />
        </div>
        <Feedback name="birthday" error={errors.birthday}>
          You must be at least 13 years old.
        </Feedback>
      </div>
      <div>
        <div className={s.consent}>
          <input
            id="onboarding-legal"
            name="terms"
            type="checkbox"
            required
            disabled={busy}
            aria-invalid={Boolean(errors.terms)}
            aria-describedby={errors.terms ? 'terms-feedback' : undefined}
          />
          <label htmlFor="onboarding-legal">
            I agree to the{' '}
            <Link
              href="/terms-of-service"
              target="_blank"
              rel="noopener noreferrer"
            >
              Terms of Service
            </Link>{' '}
            and{' '}
            <Link
              href="/privacy-policy"
              target="_blank"
              rel="noopener noreferrer"
            >
              Privacy Policy
            </Link>
            .
          </label>
        </div>
        <Feedback name="terms" error={errors.terms} />
      </div>
    </>
  );
}
