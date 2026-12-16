// Each subject sits on the same isometric grid. Colours are set by the path.
const accents = {
  foundations: ['#69b3ff', '#235dc6'],
  'ai-cyber-master': ['#b1a1ff', '#7045d9'],
  'digital-forensics': ['#ffbd75', '#b55a1e'],
  'security-analyst': ['#59e1c4', '#0c867e'],
  'secure-development': ['#86c5ff', '#3061c5'],
};

export function palette(id) {
  const [light, dark] = accents[id] || accents.foundations;
  return { '--light': light, '--deep': dark };
}

function Platform({ y, size = 1, bright = false }) {
  return (
    <g
      transform={'translate(0 ' + y + ') scale(' + size + ')'}
      strokeLinejoin="round"
    >
      <path
        d="M-90 0 0 47 90 0v12L0 60l-90-48Z"
        fill="var(--deep)"
        fillOpacity={bright ? 1 : 0.48}
      />
      <path d="M0 47v13l90-48V0Z" stroke="none" fill="#050927" opacity=".44" />
      <path d="m0-47 90 47L0 47-90 0Z" fill="#11162b" />
      <path
        d="m0-47 90 47L0 47-90 0Z"
        fill="var(--deep)"
        fillOpacity={bright ? 0.72 : 0.27}
      />
      <path
        d="m0-41 78 41L0 41-78 0Z"
        fill="none"
        strokeOpacity=".45"
        strokeDasharray="3 4"
      />
      <path d="M0 47v13" />
    </g>
  );
}

function Processor() {
  return (
    <>
      {[-1, 1].map((direction) => (
        <g key={direction} transform={'scale(' + direction + ' 1)'} fill="none">
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const y = i * 18 - 53;
            const x = 150 + 18 * (i % 3);
            return (
              <g key={i}>
                <path
                  d={
                    'M25 ' +
                    y / 2 +
                    ' H' +
                    (75 + i * 6) +
                    'l34 ' +
                    y * 0.7 +
                    'H' +
                    x
                  }
                  opacity=".42"
                />
                <circle
                  cx={x}
                  cy={1.2 * y}
                  r={i % 2 ? 2.7 : 2}
                  fill="var(--light)"
                  stroke="none"
                  opacity=".85"
                />
              </g>
            );
          })}
        </g>
      ))}
      <Platform y={30} />
      <Platform y={9} bright />
      {[-1, 1].map((direction) => (
        <g key={direction} transform={'scale(' + direction + ' 1)'}>
          {Array.from({ length: 9 }, (_, i) => (
            <path
              key={i}
              d={'M' + (10 + i * 8) + ' ' + (46 - i * 4.2) + 'v8l8 4'}
              strokeWidth={3}
              strokeLinecap="round"
              stroke="#e1dbff"
            />
          ))}
        </g>
      ))}
      <Platform y={-12} />
      <Platform y={-39} size={0.8} bright />
      <path
        d="M-52-39 0-66 52-39 0-12Z"
        fill="#171536"
        stroke="#efeaff"
        strokeWidth="1.5"
      />
      <g
        transform="matrix(1 .52 -1 .52 -2 -40)"
        stroke="white"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={4.4}
        fill="none"
      >
        <path d="m-15 11 9-23 9 23m-14-8h11m10-15h8m-4 0v23m-4 0h8" />
      </g>
      <path d="M-72-38v33M72-38v33M0-1v27" strokeDasharray="3 4" opacity=".7" />
    </>
  );
}

function Emblem({ id }) {
  if (id === 'foundations')
    return (
      <>
        <Platform y={-8} size={0.62} bright />
        <Platform y={-30} size={0.38} />
        <path
          d="M-9-29V-105"
          stroke="#eaf5ff"
          strokeWidth={5}
          strokeLinecap="round"
        />
        <path
          d="M-6-101C17-113 24-86 54-99L42-76 54-64C29-52 15-79-6-67Z"
          fill="var(--deep)"
          strokeWidth="2.5"
        />
        <path
          d="M-6-97C17-109 24-82 51-95L46-84C15-73 16-98-6-86Z"
          fill="var(--light)"
          stroke="none"
        />
      </>
    );
  if (id === 'security-analyst')
    return (
      <>
        <path
          d="M-50-76Q-19-79 0-98Q20-79 50-76V-42Q48-5 0 18Q-48-5-50-42Z"
          fill="#092a2d"
          strokeWidth={3}
        />
        <path
          d="M-40-67Q-20-70 0-86Q20-70 40-67V-42Q38-9 0 7Q-38-9-40-42Z"
          fill="var(--deep)"
        />
        <path
          d="M0-85V6Q39-11 40-42V-67Q21-69 0-85Z"
          fill="#072329"
          opacity=".55"
        />
        <path
          d="m-20-42 14 14 26-28"
          fill="none"
          stroke="#edfffa"
          strokeWidth="7"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      </>
    );
  if (id === 'digital-forensics')
    return (
      <>
        <path d="M-60-39 0-70 65-35 1 0Z" fill="var(--deep)" />
        <path d="M-60-48 0-79 65-44 1-9Z" fill="#412714" strokeWidth="2" />
        <path
          d="m-35-48 35-18m-26 24 35-18m-22 26 35-18m-25 24 20-10"
          strokeWidth="3"
        />
        <path
          d="m32-30 33 43"
          stroke="var(--light)"
          strokeWidth="16"
          strokeLinecap="round"
        />
        <path
          d="m32-30 33 43"
          stroke="var(--deep)"
          strokeWidth="10"
          strokeLinecap="round"
        />
        <circle
          cx="13"
          cy="-57"
          r="36"
          strokeWidth="7"
          fill="#442e1d"
          fillOpacity=".85"
        />
        <path
          d="M-11-60q5-19 23-20"
          fill="none"
          strokeWidth="4"
          strokeLinecap="round"
          stroke="#fff6e9"
        />
        <path d="m-4-49 23-12m-14 18 23-12" strokeWidth="3" />
      </>
    );
  return (
    <g transform="skewY(-12)">
      <rect
        x="-59"
        y="-80"
        width="123"
        height="89"
        rx="7"
        fill="var(--deep)"
        strokeWidth={2}
      />
      <rect
        x="-64"
        y="-84"
        width="122"
        height="88"
        rx="6"
        fill="#101e39"
        strokeWidth={2}
      />
      <path d="M-63-65H57" />
      <path d="M-51-74h1m8 0h1m8 0h1" strokeWidth="4" strokeLinecap="round" />
      <path
        d="m-22-46-16 14 16 14m39-28 16 14-16 14m-14-34-13 40"
        fill="none"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
  );
}

export default function PathArt({ id }) {
  const chip = id === 'ai-cyber-master';
  return (
    <svg
      aria-hidden="true"
      viewBox={chip ? '-210 -114 420 226' : '-122 -127 244 237'}
      fill="none"
      stroke="var(--light)"
      strokeWidth="1.4"
      style={palette(id)}
    >
      {[-1, 1].map((side) => (
        <g key={side} transform={'scale(' + side + ' 1)'} opacity=".28">
          <path d="m0 98 117-61L0-23" strokeDasharray="4 5" />
          <path d="M93-63h12m-6-6v12M69 83h8m-4-4v8" strokeWidth={2} />
          <circle cx="0" cy="98" r="2.5" fill="currentColor" />
        </g>
      ))}
      {chip ? (
        <Processor />
      ) : (
        <>
          <Platform y={34} />
          <Platform y={14} bright />
          <Emblem id={id} />
        </>
      )}
    </svg>
  );
}
