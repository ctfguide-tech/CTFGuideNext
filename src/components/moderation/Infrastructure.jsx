import { useEffect, useState } from 'react';
import { Cpu, MemoryStick, Monitor, Server, Terminal } from 'lucide-react';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { hydrateAuthSession } from '@/utils/request';
import { getInfrastructure } from '@/utils/terminal-api';
import styles from './Moderation.module.css';
import s from './Infrastructure.module.css';

const currentTime = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'UTC', hour: '2-digit', minute: '2-digit', second: '2-digit',
});
const ticks = new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', hour: '2-digit', minute: '2-digit' });
const count = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });
const decimal = value => value > 0 && value < 0.01 ? '<0.01' : count.format(value);
const valid = value => Number.isFinite(value) && value >= 0;
const cores = value => valid(value) ? decimal(value) + (value === 1 ? ' core' : ' cores') : '—';

function bytes(value) {
  if (!valid(value)) return '—';
  const power = Math.min(4, Math.max(0, Math.floor(Math.log2(value) / 10)));
  return decimal(value / 1024 ** power) + ' ' + ['B', 'KiB', 'MiB', 'GiB', 'TiB'][power];
}

function elapsed(ms) {
  const minutes = Math.floor(ms / 60000);
  if (minutes < 1) return '<1m';
  if (minutes < 60) return minutes + 'm';
  if (minutes < 1440) return Math.floor(minutes / 60) + 'h ' + minutes % 60 + 'm';
  return Math.floor(minutes / 1440) + 'd ' + Math.floor(minutes / 60) % 24 + 'h';
}

// Never poll off the Infrastructure tab. Leaving the browser tab also cancels
// a pending sample, and returning takes a fresh one immediately.
export function useInfrastructure(enabled) {
  const [snapshot, setSnapshot] = useState(null);
  const [error, setError] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    if (!enabled) {
      setSnapshot(null);
      setError('');
      setRefreshing(false);
      return;
    }
    let current;
    let timer;

    async function load() {
      if (document.hidden || current) return;
      const request = new AbortController();
      current = request;
      setRefreshing(true);
      const timeout = setTimeout(() => request.abort(), 18000);
      try {
        // The shared session lookup can stall before the gateway request starts.
        const token = await Promise.race([
          hydrateAuthSession(),
          new Promise((_, reject) => request.signal.addEventListener('abort', () => reject(request.signal.reason), { once: true })),
        ]);
        if (!token) throw Object.assign(new Error(), { status: 401 });
        const data = await getInfrastructure(token, request.signal);
        if (!Number.isFinite(Date.parse(data.sampledAt)) || !data.compute ||
          !Array.isArray(data.workspaces) || !Array.isArray(data.history) ||
          data.history.some(row => !Number.isFinite(Date.parse(row?.at))) ||
          !['active', 'totalConnected', 'learners', 'terminals', 'desktops'].every(key => valid(data.sessions?.[key]))) {
          throw new Error('Missing gateway metrics');
        }
        if (current !== request) return;
        setSnapshot(data);
        setError('');
      } catch (problem) {
        if (current !== request) return;
        if ([401, 403].includes(problem.status)) {
          setSnapshot(null);
          setError('Administrator access is required to view gateway metrics.');
        } else {
          setError('Couldn’t refresh infrastructure metrics.');
        }
      } finally {
        clearTimeout(timeout);
        if (current === request) {
          current = null;
          setRefreshing(false);
          timer = setTimeout(load, 30000);
        }
      }
    }

    function cancel() {
      clearTimeout(timer);
      current?.abort();
      current = null;
    }
    function onVisibilityChange() {
      cancel();
      if (document.hidden) setRefreshing(false);
      else load();
    }
    document.addEventListener('visibilitychange', onVisibilityChange);
    load();
    return () => {
      cancel();
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [enabled, revision]);

  return { snapshot, error, refreshing, refresh: () => setRevision(current => current + 1) };
}

const metrics = [
  { key: 'terminals', kind: 'terminal', icon: Terminal, color: '#67a6ff', name: 'Terminals', title: 'Running terminals' },
  { key: 'desktops', kind: 'desktop', icon: Monitor, color: '#af98ff', name: 'Desktops', title: 'Running desktops' },
  { key: 'cpuCores', icon: Cpu, color: '#45d4b0', name: 'CPU usage', title: 'CPU usage', limit: 'cpuLimitCores', format: cores },
  { key: 'memoryBytes', icon: MemoryStick, color: '#ffba72', name: 'Memory usage', title: 'Memory usage', limit: 'memoryLimitBytes', format: bytes },
];

function Metric({ metric, snapshot, selected, select }) {
  const { sessions, compute, workspaces } = snapshot;
  const { key, icon: Icon, color, name, kind, limit, format } = metric;
  const connected = workspaces.filter(item => item.kind === kind && item.connected).length;
  let caption = connected + ' connected';
  if (limit) {
    if (!valid(compute[key])) caption = 'No reading';
    else if (valid(compute[limit])) caption = format(compute[limit]) + ' allocated';
    else caption = 'Limit unavailable';
  }
  return (
    <button type="button" className={styles.stat} style={{ '--accent': color }}
      aria-pressed={selected} aria-label={name} aria-describedby={key + '-value'}
      aria-controls="resource-chart" onClick={select}>
      <span className={styles.statLabel}><Icon size={17} aria-hidden />{name}</span>
      <strong id={key + '-value'} className={s.value}>{kind ? sessions[key] : format(compute[key])}</strong>
      <span className={styles.caption}>{caption}</span>
    </button>
  );
}

function History({ metric, history }) {
  const { key, title, kind, color, format = count.format } = metric;
  const samples = history.filter(row => valid(row[key])).length;
  return (
    <section className={styles.panel} id="resource-chart" aria-labelledby="resource-heading">
      <div className={styles.panelHead}>
        <div>
          <h2 id="resource-heading">{title}</h2>
          <p>Last hour · Minute samples · UTC</p>
        </div>
      </div>
      {samples < 2 ? (
        <div className={styles.empty}>
          <strong>Collecting history</strong>
          <span>The chart needs two readings. Current values appear above.</span>
        </div>
      ) : (
        <div className={styles.chart}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={history} accessibilityLayer margin={{ top: 9, right: 15, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="resource-fill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={color} stopOpacity={0.3} />
                  <stop offset="100%" stopColor={color} stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} stroke="#30353e" strokeDasharray="3 4" />
              <XAxis dataKey="at" tickFormatter={at => ticks.format(new Date(at))} minTickGap={22}
                tickMargin={10} axisLine={false} tickLine={false} tick={{ fill: '#a4aebe', fontSize: 11 }} />
              <YAxis allowDecimals={!kind} width={key === 'memoryBytes' ? 81 : 44} axisLine={false}
                tickLine={false} tick={{ fill: '#a4aebe', fontSize: 11 }}
                tickFormatter={key === 'memoryBytes' ? bytes : decimal} />
              <Tooltip isAnimationActive={false} cursor={{ stroke: '#6e7886', strokeDasharray: '3 3' }}
                content={({ active, payload, label }) => active && payload?.length ? (
                  <div className={styles.tooltip}>
                    <span>{currentTime.format(new Date(label))} UTC</span>
                    <strong>{title} · {format(payload[0].value)}</strong>
                  </div>
                ) : null} />
              <Area type={kind ? 'stepAfter' : 'linear'} dataKey={key} stroke={color} strokeWidth={2.25}
                fill="url(#resource-fill)" dot={samples < 8} isAnimationActive={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
      <p className={styles.footnote}>History starts over when the gateway restarts.</p>
    </section>
  );
}

function CapacityBar({ name, value, limit, color }) {
  return (
    <div className={s.bar}>
      <div><span>{name}</span><strong>{value} / {valid(limit) ? limit : '—'}</strong></div>
      <div aria-hidden><span style={{ background: color, width: (limit > 0 ? Math.min(100, 100 * value / limit) : 0) + '%' }} /></div>
    </div>
  );
}

function Capacity({ snapshot: { sessions, sampledAt, startedAt } }) {
  const { active, limit, learners, desktops, desktopLimit, totalConnected } = sessions;
  const uptime = Date.parse(sampledAt) - Date.parse(startedAt);
  return (
    <section className={styles.panel} aria-labelledby="capacity-heading">
      <div className={styles.panelHead}>
        <div>
          <h2 id="capacity-heading">Gateway capacity</h2>
          <p>{learners} {learners === 1 ? 'learner' : 'learners'} · {active - totalConnected} disconnected</p>
        </div>
      </div>
      <div className={s.bars}>
        <CapacityBar name="Running sessions" value={active} limit={limit} color="#67a6ff" />
        <CapacityBar name="Running desktops" value={desktops} limit={desktopLimit} color="#af98ff" />
        <CapacityBar name="Connected sessions" value={totalConnected} limit={active} color="#45d4b0" />
      </div>
      <p className={styles.footnote}>Additional slots may be reserved during startup or cleanup.</p>
      {valid(uptime) && <p className={styles.footnote}>Gateway uptime · {elapsed(uptime)}</p>}
    </section>
  );
}

function Age({ at, now, remaining }) {
  const duration = (Date.parse(now) - Date.parse(at)) * (remaining ? -1 : 1);
  if (!Number.isFinite(duration)) return '—';
  return (
    <time dateTime={at} title={new Date(at).toUTCString()}>
      {duration <= 0 && remaining ? 'Expiring' : elapsed(duration) + (remaining ? '' : ' ago')}
    </time>
  );
}

function Workspaces({ snapshot: { sampledAt, workspaces } }) {
  const [filter, setFilter] = useState('all');
  const [sort, setSort] = useState('memoryBytes');
  const rows = workspaces.filter(item => filter === 'all' || item.kind === filter);
  const score = item => {
    if (sort === 'expiresAt') return -Date.parse(item.expiresAt);
    if (sort === 'lastActivityAt') return Date.parse(item.lastActivityAt);
    return valid(item[sort]) ? item[sort] : -1;
  };
  rows.sort((a, b) => score(b) - score(a));
  return (
    <section className={styles.panel} aria-labelledby="workspaces-heading">
      <div className={styles.panelHead}>
        <div>
          <h2 id="workspaces-heading">Running workspaces</h2>
          <p>Disconnected sessions still occupy a slot until they stop.</p>
        </div>
        <div className={styles.heatControls}>
          <div className={styles.segment} role="group" aria-label="Workspace type">
            {[['all', 'All'], ['terminal', 'Terminals'], ['desktop', 'Desktops']].map(([key, label]) => (
              <button type="button" key={key} aria-pressed={filter === key} onClick={() => setFilter(key)}>{label}</button>
            ))}
          </div>
          <select aria-label="Sort workspaces" value={sort} onChange={e => setSort(e.target.value)}>
            <option value="memoryBytes">Highest memory</option>
            <option value="cpuCores">Highest CPU</option>
            <option value="lastActivityAt">Recently active</option>
            <option value="expiresAt">Expiring soon</option>
          </select>
        </div>
      </div>
      {rows.length ? (
        <table className={s.workspaces} aria-label="Running workspaces">
          <thead>
            <tr><th scope="col">Workspace</th><th scope="col">Viewer</th><th scope="col">CPU</th>
              <th scope="col">Memory</th><th scope="col">Last activity</th><th scope="col">Expires in</th></tr>
          </thead>
          <tbody>
            {rows.map(item => {
              const Icon = item.kind === 'desktop' ? Monitor : Terminal;
              return (
                <tr key={item.id}>
                  <th scope="row">
                    <div className={s.workspace}>
                      <Icon size={17} aria-hidden />
                      <div>
                        <strong title={item.title}>{item.title || 'Workspace'}</strong>
                        <small>{item.kind === 'desktop' ? 'Desktop' : 'Terminal'} · {item.id}</small>
                      </div>
                    </div>
                  </th>
                  <td data-label="Viewer"><span className={s.connection} data-online={item.connected}>
                    {item.connected ? 'Connected' : 'Disconnected'}
                  </span></td>
                  <td data-label="CPU">{cores(item.cpuCores)}</td>
                  <td data-label="Memory">{bytes(item.memoryBytes)}</td>
                  <td data-label="Last activity"><Age at={item.lastActivityAt} now={sampledAt} /></td>
                  <td data-label="Expires in"><Age at={item.expiresAt} now={sampledAt} remaining /></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      ) : (
        <div className={styles.empty}>
          <Server size={22} aria-hidden />
          <strong>No {filter === 'all' ? 'workspaces' : filter + 's'} running</strong>
        </div>
      )}
      <p className={styles.footnote}>
        CPU and memory totals cover all running workspaces on this gateway. Allocations are their combined limits.
        A dash means a reading is missing.
      </p>
    </section>
  );
}

export function Infrastructure({ snapshot }) {
  const [selected, setSelected] = useState('terminals');
  const metric = metrics.find(item => item.key === selected);
  const { sampledAt, history, compute } = snapshot;
  const stale = Date.now() - Date.parse(sampledAt) > 120000;
  return (
    <div className={styles.overview}>
      <div className={s.status}>
        <span data-stale={stale}>Compute sampled at {currentTime.format(new Date(sampledAt))} UTC{stale && ' · Out of date'}</span>
        {compute.failed > 0 && <span role="status">Complete readings for {compute.sampled} of {compute.sampled + compute.failed} workspaces</span>}
      </div>
      <div className={styles.stats} role="group" aria-label="Gateway metric">
        {metrics.map(item => <Metric key={item.key} metric={item} snapshot={snapshot}
          selected={item === metric} select={() => setSelected(item.key)} />)}
      </div>
      <div className={styles.charts}>
        <History history={history} metric={metric} />
        <Capacity snapshot={snapshot} />
      </div>
      <Workspaces snapshot={snapshot} />
    </div>
  );
}
