import { useState } from 'react';
import { ChevronRight, Grid3X3 } from 'lucide-react';
import styles from './Moderation.module.css';

const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const levels = ['#282e37', '#203e66', '#255995', '#307bce', '#529ff0', '#95cdff'];
const time = (hour) => String(hour).padStart(2, '0') + ':00';
const date = (value) => new Date(value).toLocaleDateString('en-US', { timeZone: 'UTC', month: 'short', day: 'numeric' });
const hourLabels = Array.from({ length: 24 }, (_, i) => time(i));
const pageLabel = (slug) => slug.charAt(0).toUpperCase() + slug.slice(1);
const fmt = (value) => value.toLocaleString('en-US');
const measures = { views: 'All page views', logins: 'Logins', signups: 'Sign-ups', solves: 'Challenge solves' };

// Null represents time outside the window or before collection began, distinct from zero visits.
function hourRows(overview, source) {
  const rows = weekdays.map((label) => ({ label, cells: Array(24).fill(null) }));
  const group = overview.pages.find(({ page }) => page === source);
  overview.hourly.forEach((sample, index) => {
    const at = new Date(sample.at);
    if ((source === 'views' || group) && (!overview.trackingSince || at < new Date(overview.trackingSince))) return;
    const row = rows[(at.getUTCDay() + 6) % 7];
    const column = at.getUTCHours();
    row.cells[column] = (row.cells[column] ?? 0) + (group ? group.hourly[index] : sample[source]);
  });
  return rows.filter((row) => row.cells.some((count) => count !== null));
}

function pageRows(overview) {
  const start = Date.parse(overview.trackingSince);
  const interval = overview.range === '24h' ? 3600000 : 86400000;
  return overview.pages.map(({ page, counts }) => ({
    label: pageLabel(page),
    page,
    cells: counts.map((count, index) => Date.parse(overview.series[index].at) + interval <= start ? null : count),
  }));
}

function intensity(count, peak) {
  return count ? Math.max(1, Math.ceil(Math.sqrt(count / peak) * (levels.length - 1))) : 0;
}

function HeatGrid({ rows, columns, unit, onSelect }) {
  const [focus, setFocus] = useState([0, 0]);
  const [detail, setDetail] = useState('');
  const peak = Math.max(...rows.flatMap(({ cells }) => cells));
  const compact = columns.length > 7;
  function move(event, row, column) {
    const step = { ArrowRight: [0, 1], ArrowLeft: [0, -1], ArrowDown: [1, 0], ArrowUp: [-1, 0] }[event.key];
    if (!step) return;
    event.preventDefault();
    const next = event.currentTarget.closest('table').querySelector(`[data-cell="${row + step[0]}-${column + step[1]}"]`);
    next?.focus();
  }

  return (
    <>
      <div className={styles.heatScroll}>
        <table className={styles.heat} style={{ minWidth: compact ? columns.length * 26 + 202 : 506 }}
          aria-label={onSelect ? 'Page views by date' : unit + ' by weekday and hour'}>
          <thead>
            <tr>
              <th scope="col">{onSelect ? 'Page' : 'Day'}</th>
              {columns.map(({ label, full }, i) => (
                <th scope="col" key={i} aria-label={full}>{label}</th>
              ))}
              <th scope="col">Total</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ label, page, cells }, r) => (
              <tr key={label}>
                <th scope="row">
                  {onSelect ? (
                    <button type="button" onClick={() => onSelect(page)} title={'Explore ' + label + ' by hour'}>
                      {label}<ChevronRight size={14} aria-hidden="true" />
                    </button>
                  ) : label}
                </th>
                {cells.map((count, c) => {
                  const description = [label, columns[c].full + ' UTC', count === null ? 'No coverage' : fmt(count) + ' ' + unit].join(' · ');
                  const level = intensity(count, peak);
                  return (
                    <td key={c}>
                      <button
                        type="button"
                        data-cell={r + '-' + c}
                        className={count === null ? styles.unavailable : styles.cell}
                        style={{ backgroundColor: levels[level], color: level > 3 ? '#071829' : '#e6edfb' }}
                        tabIndex={focus[0] === r && focus[1] === c ? 0 : -1}
                        aria-label={description}
                        onFocus={() => { setFocus([r, c]); setDetail(description); }}
                        onKeyDown={(event) => move(event, r, c)}
                        onClick={() => setDetail(description)}
                        onMouseEnter={() => setDetail(description)}
                      >
                        {!compact && (count === null ? '–' : fmt(count))}
                      </button>
                    </td>
                  );
                })}
                <td>{fmt(cells.reduce((sum, n) => sum + n, 0))}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className={styles.legend}>
        <span aria-live="polite">{detail || 'Select a cell for the exact count.'}</span>
        <div>
          <i className={styles.unavailable} />No coverage
          <span>0</span>
          {levels.map((color) => <i key={color} style={{ backgroundColor: color }} />)}
          {fmt(peak)}
        </div>
      </div>
    </>
  );
}

export function PageHeatmap({ overview }) {
  const [byHour, setByHour] = useState(false);
  const [metric, setMetric] = useState('views');
  const [expanded, setExpanded] = useState(false);
  const source = measures[metric] || overview.pages.some((item) => item.page === metric) ? metric : 'views';
  const hourly = overview.range === '24h';
  const rows = byHour ? hourRows(overview, source) : pageRows(overview);
  const columns = byHour
    ? hourLabels.map((full, i) => ({ full, label: i % 3 === 0 ? full.slice(0, 2) : '' }))
    : overview.series.map(({ at }, i) => {
      const stamp = date(at);
      const hour = time(new Date(at).getUTCHours());
      const short = hourly ? hour.slice(0, 2) : stamp.split(' ')[1];
      return {
        full: hourly ? stamp + ' ' + hour : stamp,
        label: overview.range === '7d' ? stamp : i % 3 === 0 ? short : '',
      };
    });
  const pageMetric = !byHour || source === 'views' || !measures[source];
  const label = pageMetric ? 'views' : measures[source].toLowerCase();

  function showHour(page) {
    setMetric(page);
    setByHour(true);
  }

  return (
    <section className={styles.panel} aria-labelledby="heatmap-title">
      <div className={styles.panelHead}>
        <div>
          <h2 id="heatmap-title">{byHour ? 'Hourly activity' : 'Page heatmap'}</h2>
          <p>{byHour ? 'Totals by weekday and hour' : 'Signed-in page views by ' + (hourly ? 'hour' : 'date')} · UTC</p>
        </div>
        <div className={styles.heatControls}>
          {byHour && (
            <select aria-label="Activity to display" value={source} onChange={(event) => setMetric(event.target.value)}>
              {Object.entries(measures).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
              {overview.pages.length > 0 && (
                <optgroup label="Page views">
                  {overview.pages.map(({ page }) => <option key={page} value={page}>{pageLabel(page)}</option>)}
                </optgroup>
              )}
            </select>
          )}
          <div className={styles.segment} role="group" aria-label="Heatmap layout">
            <button type="button" aria-pressed={!byHour} onClick={() => setByHour(false)}>By page</button>
            <button type="button" aria-pressed={byHour} onClick={() => showHour(overview.trackingSince ? 'views' : 'logins')}>By hour</button>
          </div>
        </div>
      </div>
      {rows.length ? (
        <>
          <HeatGrid key={byHour ? source : 'pages'}
            rows={expanded || byHour ? rows : rows.slice(0, 8)}
            columns={columns} unit={label} onSelect={byHour ? undefined : showHour} />
          {!byHour && rows.length > 8 && (
            <button type="button" className={styles.switchFeed} onClick={() => setExpanded(!expanded)}>
              {expanded ? 'Show fewer pages' : 'Show all ' + rows.length + ' pages'}
            </button>
          )}
        </>
      ) : (
        <div className={styles.empty}>
          <Grid3X3 size={24} aria-hidden="true" />
          <strong>No page views in this period</strong>
          <span>Views appear as signed-in members visit tracked pages.</span>
          <button type="button" onClick={() => showHour('logins')}>See logins by hour</button>
        </div>
      )}
      {pageMetric && overview.trackingSince && (
        <p className={styles.footnote}>Grouped views since {date(overview.trackingSince)}. Visits with privacy signals enabled are excluded.</p>
      )}
    </section>
  );
}
