import { useEffect, useState } from 'react';

export default function EarningsChart({ data }) {
  const [recharts, setRecharts] = useState(null);

  useEffect(() => {
    let cancelled = false;

    async function loadRecharts() {
      try {
        const mod = await import('recharts');
        if (cancelled) return;
        setRecharts(mod);
      } catch (err) {
        console.error('Failed to load chart library:', err);
      }
    }

    loadRecharts();
    return () => {
      cancelled = true;
    };
  }, []);

  if (!recharts) {
    return (
      <div className="flex items-center justify-center h-full text-neutral-400">
        Loading chart...
      </div>
    );
  }

  const {
    ResponsiveContainer,
    LineChart,
    CartesianGrid,
    XAxis,
    YAxis,
    Tooltip,
    Line,
  } = recharts;

  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="#333333" />
        <XAxis
          dataKey="date"
          stroke="#666666"
          style={{ fontSize: '12px' }}
          tick={{ fill: '#999999' }}
        />
        <YAxis
          stroke="#666666"
          style={{ fontSize: '12px' }}
          tick={{ fill: '#999999' }}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: '#1c1c1c',
            border: '1px solid #2a2a2a',
            borderRadius: '0.5rem',
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
          }}
          labelStyle={{ color: '#999999' }}
        />
        <Line
          type="monotone"
          dataKey="amount"
          stroke="#3b82f6"
          strokeWidth={2}
          dot={{ fill: '#3b82f6', strokeWidth: 2 }}
          activeDot={{ r: 6, fill: '#3b82f6', stroke: '#fff' }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
