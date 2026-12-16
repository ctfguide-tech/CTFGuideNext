import { useId } from 'react';
import s from './Arena.module.css';

// Original server-room pieces on a 100 × 100 grid. All shapes share the
// same coordinates at game size, in the library and on the result screen.
export function Piece({ blue = false }) {
  const coat = blue ? '#418cf9' : '#f14c60';
  const edge = blue ? '#20459c' : '#94233a';
  const gleam = blue ? '#93ddff' : '#ffa299';
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" className={s.piece}>
      <ellipse cx="50" cy="83" rx="35" ry="9" fill="#000" opacity=".45" />
      <path
        d="M33 62 31 79h-6v7h18l7-14 7 14h18v-7h-6l-2-17"
        fill="#111421"
        stroke="#080c17"
        strokeWidth="5"
        strokeLinejoin="round"
      />
      <path
        d="m34 53-11 7-5 12 10 5 6-8 2 7h28l2-7 6 8 10-5-5-12-11-7"
        fill={edge}
        stroke="#090f1d"
        strokeWidth="5"
        strokeLinejoin="round"
      />
      <path
        d="m34 55-9 7-3 7 8 3 6-11 2 8h24l2-8 6 11 8-3-3-7-9-7"
        fill={coat}
      />
      <path d="M43 67h14v8H43z" fill="#222e45" />
      <path d="M46 68h8v5h-8z" fill="#b1c2d6" />
      {blue ? (
        <>
          <path
            d="M17 37 21 22 34 12h32l13 10 4 15v19l-12 8H29l-12-8Z"
            stroke="#0a1222"
            strokeWidth="5"
            fill={edge}
            strokeLinejoin="round"
          />
          <path d="m20 35 4-12 12-8h28l12 8 4 12Z" fill={coat} />
          <path d="M24 28 36 17h20L36 22z" fill={gleam} />
          <path d="M21 37h58v16l-9 6H30l-9-6Z" fill="#081830" />
          <path d="M26 41h48v8H26z" fill="#1e689e" />
          <path d="M27 41h46v3H27zM31 51l9-10h7l-9 10z" fill="#a0eeff" />
          <path
            d="m50 20 8 3-1 7-7 5-7-5-1-7Z"
            fill="#ffd270"
            stroke="#a36124"
            strokeWidth="2"
          />
          <path d="M15 39h7v15h-7zM78 39h7v15h-7z" fill="#62b0ff" />
        </>
      ) : (
        <>
          <path
            d="M49 7 68 15 79 31 84 51 68 63H30L16 51l5-20 11-16Z"
            fill={edge}
            stroke="#170f1b"
            strokeWidth="6"
            strokeLinejoin="round"
          />
          <path
            d="M18 48 25 29 35 16 49 10 66 17 76 30 81 48 66 37 48 32 29 39Z"
            fill={coat}
          />
          <path d="M25 32 35 17l15-6 8 4-12 1-11 8Z" fill={gleam} />
          <path
            d="M25 46 32 36 50 31l18 5 7 10-4 9-10 5H39l-10-5Z"
            fill="#100f1d"
          />
          <path d="M34 43 46 47v5l-12-3Zm32 0L54 47v5l12-3Z" fill="#fff3dc" />
          <path d="m32 58 16 3 20-4-6 8H38Z" fill={coat} />
        </>
      )}
    </svg>
  );
}

export function Banner() {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <ellipse cx="48" cy="80" rx="28" ry="7" fill="#fbb84e" opacity=".2" />
      <path
        d="M30 79h34l-7-8H37Z"
        fill="#99602d"
        stroke="#39291b"
        strokeWidth="3"
      />
      <path
        d="M41 72V20"
        stroke="#ffedba"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path
        d="M42 21c13-9 22 10 39 1l-6 14 6 12c-17 9-23-8-39-1z"
        fill="#ffbe45"
        stroke="#734217"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M44 23c13-8 18 9 34 2-13 14-21-1-34 4Z" fill="#fff1ad" />
      <path d="m58 29 3 6 6 3-6 2-3 5-3-6-5-3 5-1Z" fill="#fff5c9" />
      <circle cx="41" cy="17" r="4" fill="#ffe2a3" />
    </svg>
  );
}

function Rack() {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <path
        d="m10 24 10-13h60l10 13v57l-7 6H17l-7-6Z"
        fill="#0e1727"
        stroke="#070e1d"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <path d="m12 24 9-12h58l9 12Z" fill="#45556c" />
      <path d="M12 25h76v55H12Z" rx="4" fill="#243147" />
      <path d="M13 25h74" stroke="#697b95" strokeWidth="2" />
      {[30, 46, 62].map((y, i) => (
        <g key={y}>
          <rect x="18" y={y} width="64" height="13" rx="2" fill="#10192b" />
          <path
            d={'M24 ' + (y + 6.5) + 'h29'}
            stroke="#33415a"
            strokeWidth="5"
            strokeDasharray="2 2"
          />
          <circle
            cx="68"
            cy={y + 6.5}
            r="2"
            fill={i === 1 ? '#ffc364' : '#61e2d0'}
          />
          <circle cx="75" cy={y + 6.5} r="2" fill="#556784" />
        </g>
      ))}
    </svg>
  );
}

export const demo = {
  columns: 7,
  rows: 5,
  walls: [8, 10, 12, 22, 24, 26],
  flags: [2, 18, 30],
  red: 14,
  blue: 20,
  goal: 2,
  beats: 20,
  beatMs: 3000,
};
export const tile = (cell) =>
  String.fromCharCode(65 + (cell % 7)) + (1 + Math.floor(cell / 7));
const place = (cell) => ({ '--x': cell % 7, '--y': Math.floor(cell / 7) });

export default function Board({ board = demo, match, move, choice }) {
  const id = useId().replaceAll(':', '');
  const positions = match || board;
  const active = match?.phase === 'playing';
  const own = match?.[match.side];
  return (
    <div className={s.board} role="group" aria-label="Server room game board">
      <svg className={s.traces} viewBox="0 0 700 500" aria-hidden="true">
        <defs>
          <pattern
            id={id}
            width="100"
            height="100"
            patternUnits="userSpaceOnUse"
          >
            <rect x="3" y="4" width="94" height="94" rx="10" fill="#0d1421" />
            <rect
              x="3"
              y="1"
              width="94"
              height="93"
              rx="10"
              stroke="#34425a"
              strokeWidth="1.4"
              fill="#202b40"
            />
            <path
              d="M15 11h7m55 0h7M15 84h7m55 0h7"
              stroke="#35435b"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </pattern>
        </defs>
        <rect width="700" height="500" fill={'url(#' + id + ')'} />
        <path
          d="M50 50H650V450H50ZM50 250H650M250 50V450M450 50V450"
          fill="none"
          stroke="#7394b8"
          strokeWidth="2.4"
          opacity=".24"
          strokeDasharray="6 9"
        />
      </svg>
      {board.walls.map((cell) => (
        <div key={cell} style={place(cell)} className={s.rack}>
          <Rack />
        </div>
      ))}
      {board.flags
        .filter((cell) => !match?.taken.includes(cell))
        .map((cell) => (
          <div key={cell} style={place(cell)} className={s.flag}>
            <Banner />
          </div>
        ))}
      {['red', 'blue'].map((side) => (
        <div
          key={side}
          style={place(positions[side])}
          className={s.pawn}
          data-team={side}
          data-local={active && match.side === side}
        >
          <Piece blue={side === 'blue'} />
        </div>
      ))}
      {active &&
        [...match.options, own].map((cell) => {
          const desc = cell === own ? 'Stay on ' : 'Move to ';
          return (
            <button
              type="button"
              key={cell}
              className={s.tile}
              data-cell={cell}
              style={place(cell)}
              aria-pressed={choice === cell}
              data-here={cell === own}
              aria-label={
                desc +
                tile(cell) +
                (board.flags.includes(cell) && !match.taken.includes(cell)
                  ? ' · flag'
                  : '')
              }
              onClick={() => move(cell)}
            />
          );
        })}
    </div>
  );
}
