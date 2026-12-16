import { ChevronDown, Github, MapPin } from 'lucide-react';
import { COUNTRIES } from '@/components/extracted/shard-12/countries';
import styles from '@/components/settingComponents/Settings.module.css';
import { BioEditorField } from './BioEditorField';

function githubHandle(value) {
  const link = value.trim().match(/^(?:https?:\/\/)?(?:www\.)?github\.com\/([^/?#]*)/i);
  return link ? link[1] : value.trim().replace(/^@/, '');
}

export function GeneralProfileFields({ values, change }) {
  return (
    <div className={styles.fields}>
      <div className={styles.pair}>
        <div>
          <label className={styles.label} htmlFor="first-name">First name</label>
          <div className={styles.control}>
            <input
              id="first-name"
              name="first-name"
              autoComplete="given-name"
              value={values.firstName}
              onChange={(e) => change('firstName', e.target.value)}
            />
          </div>
        </div>
        <div>
          <label className={styles.label} htmlFor="last-name">Last name</label>
          <div className={styles.control}>
            <input
              id="last-name"
              name="last-name"
              autoComplete="family-name"
              value={values.lastName}
              onChange={(e) => change('lastName', e.target.value)}
            />
          </div>
        </div>
      </div>

      <BioEditorField value={values.bio} onChange={(value) => change('bio', value)} />

      <div className={styles.pair}>
        <div>
          <label className={styles.label} htmlFor="url">GitHub username</label>
          <div className={styles.control}>
            <Github size={17} aria-hidden="true" />
            <span aria-hidden="true" className="-mr-2">github.com/</span>
            <input
              id="url"
              name="githubUrl"
              autoCapitalize="none"
              spellCheck={false}
              placeholder="username"
              value={values.githubUrl}
              onChange={(e) => change('githubUrl', githubHandle(e.target.value))}
            />
          </div>
        </div>
        <div>
          <label className={styles.label} htmlFor="country">Location</label>
          <div className={styles.control}>
            <MapPin size={17} aria-hidden="true" />
            <select
              id="country"
              name="country"
              autoComplete="country-name"
              value={values.location}
              onChange={(e) => change('location', e.target.value)}
            >
              <option value="">No location</option>
              {values.location && !COUNTRIES.includes(values.location) && <option>{values.location}</option>}
              {COUNTRIES.map((country) => <option key={country}>{country}</option>)}
            </select>
            <ChevronDown size={16} aria-hidden="true" />
          </div>
        </div>
      </div>
    </div>
  );
}
