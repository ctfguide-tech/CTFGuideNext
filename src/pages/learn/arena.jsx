import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { learningDestination, matchInvite } from '@/utils/lessonReturn';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowDown,
  Flag,
  Timer,
  Users,
  Bot,
  Pause,
  RotateCcw,
  ShieldCheck,
  Trophy,
  Siren,
  Copy,
  Check,
  LogOut,
  LockKeyhole,
} from 'lucide-react';
import { Shell, Status, Access } from '@/components/learn/academy/Shared';
import { useCatalog } from '@/components/learn/academy/learning';
import Board, { Piece, demo, tile } from '@/components/learn/arena/Board';
import useArena from '@/components/learn/arena/useArena';
import s from '@/components/learn/arena/Arena.module.css';

const time = (ms) => {
  const seconds = Math.max(0, Math.ceil(ms / 1000));
  return Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
};

function Team({ blue, label, active }) {
  return (
    <span className={s.team} data-blue={blue} data-active={active}>
      <Piece blue={blue} />
      <span>
        {label}
        <small>{blue ? 'Blue team' : 'Red team'}</small>
      </span>
    </span>
  );
}

function Waiting({ id, remaining, cancel, disabled }) {
  const [copied, setCopied] = useState(false);
  const input = useRef(null);
  const url = window.location.origin + '/learn/arena?invite=' + id;
  useEffect(() => {
    if (copied) {
      const t = setTimeout(() => setCopied(false), 2500);
      return () => clearTimeout(t);
    }
  }, [copied]);
  return (
    <>
      <div className={s.tag}>
        <Users size={15} /> Private match
      </div>
      <h2>Waiting for Blue</h2>
      <p>
        Share this link with a friend who has Pro. The match starts as soon as
        they join.
      </p>
      <input
        className={s.invite}
        ref={input}
        aria-label="Match invite link"
        readOnly
        value={url}
        onFocus={(e) => e.target.select()}
      />
      <button
        type="button"
        className={s.primary}
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(url);
            setCopied(true);
          } catch {
            input.current?.select();
          }
        }}
      >
        {copied ? <Check size={17} /> : <Copy size={17} />}
        {copied ? 'Copied' : 'Copy invite link'}
      </button>
      <div className={s.space}>
        <span>Expires in {time(remaining)}</span>
        <button disabled={disabled} onClick={cancel}>
          Cancel
        </button>
      </div>
    </>
  );
}

function Controls({ game }) {
  const { match: m, board, choice, move, now } = game;
  const pos = m[m.side];
  const selected = choice ?? pos;
  const [confirm, setConfirm] = useState(false);
  const red = m.side === 'red';
  const left = Math.max(0, m.nextAt - now);
  return (
    <>
      <div className={s.space}>
        <strong>
          Move {m.turn + 1} of {board.beats}
        </strong>
        <span className={s.clock}>{(left / 1000).toFixed(1)}s</span>
      </div>
      <div className={s.meter}>
        <span style={{ width: (left / board.beatMs) * 100 + '%' }} />
      </div>
      <h2>{red ? 'Collect two flags' : 'Catch the runner'}</h2>
      <p>
        {red
          ? 'Land on a flag tile to take it. Blue catches you if you meet or swap tiles.'
          : 'Move onto Red’s tile or swap places to catch them. Keep two flags out of reach until time runs out.'}
      </p>
      <div className={s.dpad} role="group" aria-label="Move controls">
        {[
          [-7, ArrowUp, 'Up', 2],
          [-1, ArrowLeft, 'Left', 4],
          [0, Pause, 'Stay', 5],
          [1, ArrowRight, 'Right', 6],
          [7, ArrowDown, 'Down', 8],
        ].map(([delta, Icon, name, order]) => (
          <button
            key={name}
            type="button"
            title={name}
            aria-label={name}
            style={{
              gridArea: Math.ceil(order / 3) + ' / ' + (((order - 1) % 3) + 1),
            }}
            aria-pressed={selected === pos + delta}
            disabled={delta !== 0 && !m.options.includes(pos + delta)}
            onClick={() => move(pos + delta)}
          >
            <Icon size={delta === 0 ? 16 : 22} strokeWidth={2.3} />
          </button>
        ))}
      </div>
      <div className={s.picked} aria-live="polite">
        {selected === pos
          ? 'Staying on ' + tile(pos)
          : 'Queued ' + tile(pos) + ' → ' + tile(selected)}
      </div>
      <p className={s.fine}>
        Tap a lit tile or use the arrow keys. Both players move every 3 seconds.
      </p>
      {confirm ? (
        <div className={s.space}>
          <span>Forfeit?</span>
          <button onClick={() => setConfirm(false)}>Stay</button>
          <button onClick={() => game.request('leave', { id: m.id })}>
            Leave now
          </button>
        </div>
      ) : (
        <button
          type="button"
          className={s.leave}
          onClick={() => setConfirm(true)}
        >
          <LogOut size={13} /> Leave match
        </button>
      )}
    </>
  );
}

function Brief({ game, invite, guest, locked, join, clearInvite }) {
  const ready = game.loaded && !game.busy;
  return (
    <>
      <div className={s.tag}>
        {invite ? 'Private invite' : 'Server room'} <span>/</span> 60 seconds
      </div>
      <h2>{invite ? 'Join the Blue Team' : 'Two flags. One minute.'}</h2>
      <p>
        {invite
          ? 'You defend the server room. Catch Red before they claim two flags. Joining starts the match for both of you.'
          : 'Play as Red on a simulated server floor. Take any two gold flags before Blue catches you.'}
      </p>
      <ol className={s.rules}>
        <li>
          <Timer />
          Pick a neighboring tile each beat. Both players move every 3 seconds.
        </li>
        <li>
          <ShieldCheck />
          Blue wins if you land together, swap tiles or run out of time.
        </li>
      </ol>
      {guest || locked ? (
        <>
          <Link
            className={s.primary}
            href={
              guest
                ? learningDestination({ arena: '1', invite }, '/login')
                : '/settings/billing'
            }
          >
            <LockKeyhole size={16} />
            {guest ? 'Sign in to play' : 'Unlock with Pro'}
          </Link>
          <p className={s.fine}>Solo and private matches require Pro.</p>
        </>
      ) : invite ? (
        <>
          <button className={s.primary} disabled={!ready} onClick={join}>
            <Users size={17} /> Join as Blue
          </button>
          <button className={s.secondary} onClick={clearInvite}>
            Back to lobby
          </button>
        </>
      ) : (
        <>
          <button
            className={s.primary}
            onClick={() => game.request('start', { mode: 'solo' })}
            disabled={!ready}
          >
            <Bot size={18} />
            Play solo
          </button>
          <button
            className={s.secondary}
            onClick={() => game.request('start', { mode: 'duel' })}
            disabled={!ready}
          >
            <Users size={17} /> Invite a friend
          </button>
          <p className={s.fine}>
            Play against a bot or share a private link with another Pro member.
          </p>
        </>
      )}
    </>
  );
}

function Outcome({ game, leave }) {
  const m = game.match;
  const won = m.result.winner === m.side;
  const expired = m.result.reason === 'expired';
  const caught = !won && m.result.reason === 'caught';
  const title = {
    caught: won ? 'Runner caught!' : 'You got caught!',
    flags: won ? 'Flags secured!' : 'Red got the flags!',
    time: won ? 'You held the floor!' : 'Time’s up!',
    expired: 'Invite expired',
    left: 'Opponent left',
  }[m.result.reason];
  const explanation = {
    caught:
      m.red === m.blue
        ? 'Both teams landed on ' + tile(m.blue) + '.'
        : 'Red and Blue swapped tiles on the same beat.',
    flags: 'Red collected two flags before the clock ran out.',
    time: 'Blue protected the room for a full minute.',
    expired: 'Start a new private match to get a fresh link.',
    left: 'Your opponent forfeited the match.',
  }[m.result.reason];
  return (
    <div className={s.outcome} data-win={won} role="status">
      <div className={s.emblem}>
        {caught ? <Siren /> : won ? <Trophy /> : <Timer />}
      </div>
      <strong>{title}</strong>
      <span>{explanation}</span>
      {!expired && (
        <b>
          {m.taken.length} / 2 flags · {m.turn} moves · {m.turn * 3}s
        </b>
      )}
      <div>
        <button
          className={s.primary}
          disabled={game.busy}
          onClick={() => game.request('start', { mode: m.mode })}
        >
          <RotateCcw size={16} />
          {m.mode === 'solo' ? 'Play again' : 'New invite'}
        </button>
        <button className={s.secondary} disabled={game.busy} onClick={leave}>
          Lobby
        </button>
      </div>
    </div>
  );
}

function Arena({ state }) {
  const router = useRouter();
  const { data, guest } = state;
  const eligible = !!data?.isPremium && !guest;
  const game = useArena(eligible);
  const { match, board = demo, now } = game;
  const invite = matchInvite(router.query.invite);
  const m =
    invite && match?.phase === 'ended' && match.id !== invite ? null : match;
  const clearInvite = () =>
    router.replace('/learn/arena', undefined, { shallow: true, scroll: false });
  const playing = m?.phase === 'playing';
  const waiting = m?.phase === 'waiting';
  const ended = m?.phase === 'ended';
  const join = async () => {
    if (await game.request('join', { id: invite })) clearInvite();
  };
  const leave = () => game.request('leave', { id: m.id });
  const side = m?.side || (invite ? 'blue' : 'red');
  return (
    <div className={s.arena}>
      <Head>
        <meta name="robots" content="noindex" />
        <meta name="referrer" content="no-referrer" />
      </Head>
      <Link href="/learn/modules?view=labs" className={s.back}>
        <ArrowLeft size={15} /> Labs
      </Link>
      <div className={s.title}>
        <h1>Flag Run</h1>
        <Access premium locked={!eligible} />
        <span>Red vs. Blue</span>
      </div>
      {game.error && (
        <p className={s.error} role="alert">
          {game.error}
        </p>
      )}
      {m && invite && m.id !== invite && (
        <p className={s.error}>
          Finish or leave this match to join the invitation.
        </p>
      )}
      <div className={s.frame}>
        <section className={s.field} aria-label="Match">
          <div className={s.score}>
            <Team
              active={side === 'red'}
              label={side === 'red' ? 'You' : 'Runner'}
            />
            <div className={s.totals}>
              <span>
                <Flag size={15} fill="currentColor" />
                {m?.taken.length || 0} / {board.goal}
              </span>
              <span>
                <Timer size={16} />
                {time(
                  playing
                    ? m.endsAt - now
                    : ended && m.endsAt
                      ? m.endsAt - m.result.at
                      : 60000,
                )}
              </span>
            </div>
            <Team
              blue
              active={side === 'blue'}
              label={
                side === 'blue'
                  ? 'You'
                  : m?.mode === 'solo'
                    ? 'Bot'
                    : waiting
                      ? 'Waiting'
                      : 'Defender'
              }
            />
          </div>
          <div className={s.stage}>
            <Board
              board={board}
              match={m}
              move={game.move}
              choice={game.choice}
            />
            {ended && <Outcome game={game} leave={leave} />}
          </div>
        </section>
        <aside className={s.sidebar}>
          {playing ? (
            <Controls game={game} />
          ) : waiting ? (
            <Waiting
              id={m.id}
              remaining={m.inviteUntil - now}
              disabled={game.busy}
              cancel={leave}
            />
          ) : ended ? (
            <>
              <div className={s.tag}>Match review</div>
              <h2>{m.mode === 'solo' ? 'Solo run' : 'Private match'}</h2>
              <p>
                {m.result.reason === 'caught'
                  ? 'Blue catches Red on contact, even when the two players trade places.'
                  : 'Play again to try another route through the server room.'}
              </p>
              <div className={s.report}>
                {board.flags.map((cell) => (
                  <p key={cell}>
                    <Flag size={15} />
                    Flag {tile(cell)}
                    <b>{m.taken.includes(cell) ? 'Collected' : 'On board'}</b>
                  </p>
                ))}
              </div>
            </>
          ) : (
            <Brief
              game={game}
              guest={guest}
              locked={!eligible || game.denied}
              invite={invite}
              join={join}
              clearInvite={clearInvite}
            />
          )}
        </aside>
      </div>
    </div>
  );
}
export default function ArenaPage() {
  const state = useCatalog();
  return (
    <Shell title="Flag Run">
      <Status state={state}>
        <Arena state={state} />
      </Status>
    </Shell>
  );
}
