import dynamic from 'next/dynamic';

const DynamicRadar = dynamic(
  async () => {
    const [{ Radar }, chartJs] = await Promise.all([
      import('react-chartjs-2'),
      import('chart.js'),
    ]);
    chartJs.Chart.register(
      chartJs.RadialLinearScale,
      chartJs.PointElement,
      chartJs.LineElement,
      chartJs.Filler,
      chartJs.Tooltip,
      chartJs.Legend,
      chartJs.ArcElement
    );
    return Radar;
  },
  { ssr: false }
);

const RADAR_OPTIONS = {
  scales: {
    r: {
      angleLines: {
        display: true,
        color: '#444',
      },
      grid: {
        color: '#444',
      },
      pointLabels: {
        color: '#fff',
        font: {
          size: 14,
        },
      },
      ticks: {
        beginAtZero: true,
        min: 0,
        max: 10,
        stepSize: 2,
        showLabelBackdrop: false,
        color: '#fff',
      },
    },
  },
  plugins: {
    legend: {
      display: false,
    },
    tooltip: {
      callbacks: {
        label(context) {
          return `${context.label}: ${context.raw} challenges`;
        },
      },
    },
  },
};

export function SkillRadarChart({ categoryChallenges, username }) {
  const hasSolvedAny =
    categoryChallenges.length > 0 &&
    categoryChallenges.some((category) => category.completed > 0);

  if (!hasSolvedAny) {
    return (
      <p className="mx-auto my-auto text-neutral-400">
        It seems that {username} hasn&apos;t solved any challenges yet.
      </p>
    );
  }

  const radarData = {
    labels: categoryChallenges.map((category) => category.name),
    datasets: [
      {
        label: 'Completed Challenges',
        data: categoryChallenges.map((category) => category.completed),
        backgroundColor: 'rgba(34, 202, 236, 0.2)',
        borderColor: 'rgba(34, 202, 236, 1)',
        pointBackgroundColor: 'rgba(34, 202, 236, 1)',
        pointBorderColor: '#fff',
        pointHoverBackgroundColor: '#fff',
        pointHoverBorderColor: 'rgba(34, 202, 236, 1)',
        borderWidth: 2,
      },
    ],
  };

  return <DynamicRadar data={radarData} options={RADAR_OPTIONS} />;
}
