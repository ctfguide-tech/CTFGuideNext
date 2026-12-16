import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { ArrowDownRight, ArrowUpRight, Eye, Flag, LogIn, UserPlus } from 'lucide-react';
import { PageHeatmap } from './PageHeatmap';
import styles from './Moderation.module.css';

const metrics = [
  { key: 'logins', label: 'Logins', title: 'Login activity', color: '#67a6ff', icon: LogIn },
  { key: 'signups', label: 'Sign-ups', title: 'New accounts', color: '#af98ff', icon: UserPlus },
  { key: 'solves', label: 'Challenge solves', title: 'Challenge solves', color: '#45d4b0', icon: Flag },
  { key: 'views', label: 'Page views', title: 'Page views', color: '#ffba72', icon: Eye },
];
const periods = { '24h': '24 hours', '7d': '7 days', '30d': '30 days' };
const number = new Intl.NumberFormat('en-US');
const compact = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 });
export const formatNumber = (value) => number.format(value);
const day = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
const clock = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'UTC' });

function compare(current, previous) {
  if (!previous) return current ? 'New' : 'No change';
  const delta = (current - previous) * 100 / previous;
  if (delta === 0) return 'No change';
  return (Math.abs(delta) < 0.1 ? '<0.1' : number.format(Math.round(Math.abs(delta) * 10) / 10)) + '%';
}

function Stat({ metric, overview, active, select }) {
  const { key, color, icon: Icon, label } = metric;
  const { current, previous } = overview.metrics[key];
  const isTraffic = key === 'views';
  const tracking = overview.trackingSince;
  const comparisonStart = Date.parse(overview.start) - overview.series.length * (overview.range === '24h' ? 3600000 : 86400000);
  const comparable = !isTraffic || (tracking && Date.parse(tracking) <= comparisonStart);
  const change = current - previous;
  const Arrow = change < 0 ? ArrowDownRight : ArrowUpRight;
  const caption = comparable ? 'vs previous ' + periods[overview.range] : tracking ? 'Since ' + day.format(new Date(tracking)) : 'Awaiting visits';

  return (
    <button type="button" style={{ '--accent': color }} aria-label={label} aria-pressed={active}
      onClick={select} className={styles.stat} aria-controls="activity-chart" aria-describedby={key + '-count'}>
      <span className={styles.statLabel}><Icon size={17} aria-hidden="true" />{label}</span>
      <strong id={key + '-count'}>{isTraffic && !tracking ? '—' : formatNumber(current)}</strong>
      <span className={styles.caption}>
        {comparable && (
          <span data-direction={change === 0 ? 'same' : change > 0 ? 'up' : 'down'}
            title={formatNumber(previous) + ' in the previous period'}>
            {change !== 0 && <Arrow size={14} aria-hidden="true" />}
            {compare(current, previous)}
          </span>
        )}
        {caption}
      </span>
    </button>
  );
}

function chartLabel(value, hourly) {
  const date = new Date(value);
  return hourly ? clock.format(date) : day.format(date);
}

function ChartTooltip({ active, payload, label, metric, hourly }) {
  if (!active || !payload?.length) return null;
  return (
    <div className={styles.tooltip}>
      <span>{day.format(new Date(label))}{hourly ? ' · ' + chartLabel(label, true) : ''} UTC</span>
      <strong>{metric.label} · {formatNumber(payload[0].value)}</strong>
    </div>
  );
}

function ActivityChart({ overview, metric }) {
  const { range, series, metrics, trackingSince } = overview;
  const hourly = range === '24h';
  const descriptions = {
    logins: `${formatNumber(metrics.uniqueUsers.current)} unique users · Includes first sign-ins`,
    signups: 'Accounts created with email or Google',
    solves: 'First solve per user and challenge, including zero-point solves',
    views: 'Signed-in page loads and navigations',
  };
  const data = metric.key !== 'views' ? series : series.map((item) => ({
    ...item,
    views: !trackingSince || Date.parse(item.at) + (hourly ? 3600000 : 86400000) <= Date.parse(trackingSince) ? null : item.views,
  }));
  return (
    <section id="activity-chart" className={styles.panel} aria-labelledby="activity-heading">
      <div className={styles.panelHead}>
        <div>
          <h2 id="activity-heading">{metric.title}</h2>
          <p>{descriptions[metric.key]}</p>
        </div>
        <span className={styles.unit}>{hourly ? 'Hourly' : 'Daily'} · UTC</span>
      </div>
      <div className={styles.chart}>
        {metric.key === 'views' && !trackingSince ? (
          <div className={styles.empty}>The chart will appear after the first tracked visit.</div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} accessibilityLayer margin={{ left: 0, top: 9, right: 17, bottom: 0 }}>
              <defs>
                <linearGradient id="activity-fill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={metric.color} stopOpacity={0.32} />
                  <stop offset="100%" stopColor={metric.color} stopOpacity={0.015} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} stroke="#30353e" strokeDasharray="3 4" />
              <XAxis dataKey="at" tickFormatter={(value) => chartLabel(value, hourly)}
                tickMargin={12} axisLine={false} tickLine={false} minTickGap={19}
                tick={{ fill: '#a4aebe', fontSize: 11 }} interval="preserveStartEnd" />
              <YAxis width={40} allowDecimals={false} tickFormatter={(n) => compact.format(n)}
                axisLine={false} tickLine={false} tickMargin={8} tick={{ fill: '#a4aebe', fontSize: 11 }} />
              <Tooltip cursor={{ stroke: '#6e7886', strokeDasharray: '3 3' }}
                content={<ChartTooltip metric={metric} hourly={hourly} />} isAnimationActive={false} />
              <Area type="monotone" dataKey={metric.key} fill="url(#activity-fill)" stroke={metric.color}
                strokeWidth={2.5} activeDot={{ r: 5, stroke: '#17191e', strokeWidth: 2 }}
                dot={range === '7d' || (metric.key === 'views' && data.filter((d) => d.views !== null).length === 1)
                  ? { r: 3.5, fill: metric.color, stroke: '#17191e', strokeWidth: 1.5 } : false}
                isAnimationActive={false} />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
      <p className={styles.footnote}>{hourly ? 'The current hour' : 'Today'} is still in progress.</p>
    </section>
  );
}

function timeAgo(at, now) {
  const minutes = Math.floor((Date.parse(now) - Date.parse(at)) / 60000);
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return minutes + 'm ago';
  if (minutes < 1440) return Math.floor(minutes / 60) + 'h ago';
  return day.format(new Date(at));
}

function Avatar({ username, src }) {
  const [broken, setBroken] = useState(false);
  return src && !broken ? (
    <Image unoptimized src={src} loading="lazy" referrerPolicy="no-referrer" onError={() => setBroken(true)}
      className={styles.avatar} alt="" width="31" height="31" />
  ) : (
    <span aria-hidden="true" className={styles.avatar}>{username?.[0]?.toUpperCase() || '?'}</span>
  );
}

function RecentActivity({ overview }) {
  const [type, setType] = useState('logins');
  const logins = type === 'logins';
  const list = logins ? overview.recentLogins : overview.recentSignups;
  const title = logins ? 'Recent logins' : 'Recent sign-ups';
  return (
    <section className={styles.panel} aria-label={title}>
      <div className={styles.panelHead}>
        <h2>{title}</h2>
        <button type="button" className={styles.switchFeed} onClick={() => setType(logins ? 'signups' : 'logins')}>
          {logins ? 'View sign-ups' : 'View logins'}
        </button>
      </div>
      {list.length ? (
        <ol key={type} className={styles.feed} aria-label={title}>
          {list.map(({ id, username, profileImage, at }) => (
            <li key={id}>
              <Avatar username={username} src={profileImage} />
              {username ? (
                <Link href={'/users/' + encodeURIComponent(username)} prefetch={false}>{username}</Link>
              ) : <span>Unknown account</span>}
              <time dateTime={at} title={day.format(new Date(at)) + ', ' + clock.format(new Date(at)) + ' UTC'}>
                {timeAgo(at, overview.generatedAt)}
              </time>
            </li>
          ))}
        </ol>
      ) : <div className={styles.empty}>No {logins ? 'logins' : 'sign-ups'} in this period.</div>}
      {list.length > 0 && <p className={styles.footnote}>Latest {list.length} {logins ? 'sign-in events' : 'accounts'} · UTC</p>}
    </section>
  );
}

export function ModerationOverview({ overview }) {
  const [selected, setSelected] = useState('logins');
  return (
    <div className={styles.overview}>
      <div className={styles.stats} role="group" aria-label="Activity metric">
        {metrics.map((metric) => (
          <Stat key={metric.key} metric={metric} overview={overview}
            active={selected === metric.key} select={() => setSelected(metric.key)} />
        ))}
      </div>
      <div className={styles.charts}>
        <ActivityChart overview={overview} metric={metrics.find((metric) => metric.key === selected)} />
        <RecentActivity overview={overview} />
      </div>
      <PageHeatmap overview={overview} />
    </div>
  );
}
