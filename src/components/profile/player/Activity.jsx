import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { formatUtcDate } from '@/utils/formatters';
import { ResourceState } from './Shared';
import styles from './Player.module.css';

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const day = 86400000;

function Calendar({ records, createdAt }) {
  const [chosen, setChosen] = useState(null);
  const [inspect, setInspect] = useState('');
  const today = new Date().toISOString().slice(0, 10);
  const currentYear = Number(today.slice(0, 4));
  const joined = Number(createdAt?.slice(0, 4));
  const firstYear = Math.min(currentYear, Math.max(2024, joined || 2024));
  const years = Array.from({ length: currentYear - firstYear + 1 }, (_, i) => currentYear - i);

  // Activity.level is capped at four. Count active dates, not events, and
  // collapse the API's duplicate year-boundary records without losing data.
  const values = new Map();
  let latest;
  for (const { date, level, count } of records) {
    if (!date || date > today || (!level && !count)) continue;
    values.set(date, Math.min(4, Math.max(values.get(date) || 0, level || count || 0)));
    if (!latest || date > latest) latest = date;
  }
  const latestYear = Number(latest?.slice(0, 4));
  const year = chosen ?? (years.includes(latestYear) ? latestYear : currentYear);
  const days = [];
  let run = 0;
  let longest = 0;
  let active = 0;
  const start = Date.UTC(year, 0, 1);
  const offset = new Date(start).getUTCDay();
  for (let ts = start; ts < Date.UTC(year + 1, 0, 1); ts += day) {
    const date = new Date(ts);
    const key = date.toISOString().slice(0, 10);
    const level = values.get(key) || 0;
    if (level) active++;
    run = level ? run + 1 : 0;
    longest = Math.max(longest, run);
    const column = 1 + Math.floor((days.length + offset) / 7);
    days.push({
      key,
      column,
      row: date.getUTCDay() + 2,
      level,
      first: date.getUTCDate() === 1 ? months[date.getUTCMonth()] : '',
    });
  }
  const columns = days.at(-1).column;
  const detail =
    inspect && formatUtcDate(inspect) + (values.has(inspect) ? ' · Active' : ' · No activity');
  const lastDay = days.findLastIndex(({ key }) => key <= today);
  const selected = inspect ? days.findIndex(({ key }) => key === inspect) : lastDay;
  function browse(event) {
    const steps = { ArrowLeft: -7, ArrowRight: 7, ArrowUp: -1, ArrowDown: 1, Home: -366, End: 366 };
    if (!Object.hasOwn(steps, event.key)) return;
    event.preventDefault();
    setInspect(days[Math.max(0, Math.min(lastDay, selected + steps[event.key]))].key);
  }
  return (
    <>
      <div className={styles.row}>
        <div>
          <h2 className={styles.heading}>Activity</h2>
          <p className={styles.hint}>
            {active ? (
              <>
                <strong>{active}</strong> active {active === 1 ? 'day' : 'days'} · Longest run{' '}
                <strong>
                  {longest} {longest === 1 ? 'day' : 'days'}
                </strong>
              </>
            ) : (
              'No activity recorded this year.'
            )}
          </p>
        </div>
        <label className={styles.year}>
          <span className="sr-only">Activity year</span>
          <select
            value={year}
            onChange={(event) => {
              setChosen(Number(event.target.value));
              setInspect('');
            }}
          >
            {years.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          <ChevronDown size={15} aria-hidden />
        </label>
      </div>
      <div className={styles.calendar}>
        <div className={styles.weekdays} aria-hidden>
          <span>Mon</span>
          <span>Wed</span>
          <span>Fri</span>
        </div>
        <div
          className={styles.days}
          style={{ '--weeks': columns }}
          tabIndex={0}
          role="slider"
          aria-label="Inspect activity by date. Up and down move one day, left and right move one week."
          aria-valuemin={1}
          aria-valuemax={lastDay + 1}
          aria-valuenow={selected + 1}
          aria-valuetext={detail || formatUtcDate(days[lastDay].key)}
          onFocus={() => setInspect(days[lastDay].key)}
          onKeyDown={browse}
          onBlur={() => setInspect('')}
          onMouseLeave={() => setInspect('')}
          onPointerOver={(e) => setInspect(e.target.dataset.date || '')}
          onClick={(e) => setInspect(e.target.dataset.date || '')}
        >
          {days
            .filter((date) => date.first)
            .map(({ first, column }) => (
              <span key={first} style={{ gridColumn: column + ' / span 3', gridRow: 1 }}>
                {first}
              </span>
            ))}
          {days.map(({ key, row, column, level }) => (
            <i
              key={key}
              style={{ gridColumn: column, gridRow: row }}
              data-level={level}
              data-selected={key === inspect}
              data-future={key > today}
              data-date={key <= today ? key : ''}
            />
          ))}
        </div>
      </div>
      <div className={styles.caption}>
        <span>
          {detail ||
            (latest && latest.startsWith(String(year))
              ? 'Last active ' + formatUtcDate(latest)
              : String(year))}
        </span>
        <span className={styles.scale}>
          Less{' '}
          {[0, 1, 2, 3, 4].map((n) => (
            <i key={n} data-level={n} />
          ))}{' '}
          More
        </span>
      </div>
    </>
  );
}

export function Activity({ activity, createdAt }) {
  return (
    <section className={styles.activity} aria-label="Activity calendar">
      {Array.isArray(activity.data?.body) ? (
        <Calendar records={activity.data.body} createdAt={createdAt} />
      ) : (
        <ResourceState resource={activity} name="activity" />
      )}
    </section>
  );
}
