import Image from 'next/image';
import Link from 'next/link';
import { Crown, Trophy } from 'lucide-react';
import { useState } from 'react';
import styles from './PlayerPodium.module.css';

function PlayerAvatar({ username, profileImage }) {
  const [failed, setFailed] = useState(false);
  const robot = `https://robohash.org/${encodeURIComponent(username)}.png?set=set1&size=150x150`;
  return (
    <span className={styles.avatar} aria-hidden="true">
      {failed ? (
        username.slice(0, 2).toUpperCase()
      ) : (
        <Image
          src={profileImage || robot}
          alt=""
          width={80}
          height={80}
          className={profileImage ? undefined : styles.robot}
          referrerPolicy="no-referrer"
          unoptimized
          onError={() => setFailed(true)}
        />
      )}
    </span>
  );
}

function Pedestal({ rank }) {
  const height = { 1: 150, 2: 97, 3: 68 }[rank] ?? 62;
  const id = `podium-${rank}`;
  return (
    <svg
      className={styles.pedestal}
      viewBox={`0 0 180 ${height + 29}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`${id}-top`} x2="1" y2="0.4">
          <stop stopColor="var(--shine)" />
          <stop offset=".6" stopColor="var(--metal)" />
          <stop offset="1" stopColor="var(--shine)" />
        </linearGradient>
        <linearGradient id={`${id}-face`} x1="0" y1="0" x2=".32" y2="1">
          <stop stopColor="var(--metal)" />
          <stop offset=".5" stopColor="var(--middle)" />
          <stop offset="1" stopColor="var(--base)" />
        </linearGradient>
        <linearGradient id={`${id}-side`} x2="0" y2="1">
          <stop stopColor="var(--middle)" />
          <stop offset="1" stopColor="var(--shadow)" />
        </linearGradient>
      </defs>
      <g strokeLinejoin="round" strokeWidth="1.5">
        <path
          d={`M155 25 178 7v${height}l-23 18Z`}
          fill={`url(#${id}-side)`}
          stroke="var(--middle)"
        />
        <path
          d={`M2 19 155 25v${height}L2 ${19 + height}Z`}
          fill={`url(#${id}-face)`}
          stroke="var(--metal)"
        />
        <path
          d="M2 19 25 1.5 178 7 155 25Z"
          fill={`url(#${id}-top)`}
          stroke="var(--shine)"
        />
      </g>
      <g transform="translate(2 19) skewY(2.25)">
        <path
          d={`M0 0H64L14 ${height}H0ZM70 0H80L30 ${height}H20Z`}
          fill="white"
          opacity=".09"
        />
        <path d="M0 0H153" stroke="#fff" strokeOpacity=".8" strokeWidth="2" />
        <path
          d={`M0 ${height - 5}h153`}
          stroke="var(--shine)"
          strokeOpacity=".36"
        />
        <text
          x="76.5"
          y={height / 2}
          dy=".35em"
          textAnchor="middle"
          fill="var(--shadow)"
          fontSize="44"
          fontWeight="750"
        >
          {rank}
        </text>
      </g>
    </svg>
  );
}

export function PlayerPodium({ leaders, profiles = false, period = 'All time' }) {
  return (
    <div className={styles.board}>
      <div className={styles.heading}>
        <Trophy size={19} aria-hidden="true" />
        <h3>Top players</h3>
        <span>{period}</span>
      </div>
      <ol className={styles.podium} aria-label="Top players by points">
        {leaders.map(({ rank, username, points, profileImage }) => (
          <li key={rank} data-rank={rank}>
            <span className="sr-only">Rank {rank}</span>
            {rank === 1 && (
              <Crown className={styles.crown} aria-hidden="true" />
            )}
            <PlayerAvatar
              key={profileImage || username}
              username={username}
              profileImage={profileImage}
            />
            {profiles ? (
              <Link className={styles.name} href={`/users/${encodeURIComponent(username)}`} title={username}>
                {username}
              </Link>
            ) : (
              <span className={styles.name} title={username}>{username}</span>
            )}
            <span className={styles.points}>
              {points.toLocaleString('en-US')} pts
            </span>
            <Pedestal rank={rank} />
          </li>
        ))}
      </ol>
    </div>
  );
}
