import { useRouter } from 'next/router';
import Link from 'next/link';
import { useState } from 'react';
import { StudioDialog } from '@/components/create/StudioLayout';
import { studioApi } from '@/components/create/studioApi';
import s from '@/components/create/Studio.module.css';

export default function Menu({
  open,
  setOpen,
  solvedChallenges = [],
  loading,
  failed,
  retry,
}) {
  const router = useRouter();
  const [id, setId] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  if (!open) return null;
  const choices = solvedChallenges
    .map((entry) => entry?.challenge)
    .filter((item) => item?.id);
  const active = choices.find((item) => item.id === id) || choices[0];
  const close = () => setOpen(false);
  const create = async (e) => {
    e.preventDefault();
    if (!active || busy) return;
    setBusy(true);
    setError('');
    try {
      const result = await studioApi('/writeups/create', {
        method: 'POST',
        data: {
          challengeId: active.id,
          title: active.title || '',
          content: '',
        },
      });
      if (!result?.writeUp?.id) throw new Error('Could not create a draft.');
      await router.push(
        '/create/editor?cid=' + encodeURIComponent(result.writeUp.id),
      );
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };
  return (
    <StudioDialog title="New writeup" close={close} busy={busy}>
      {loading ? (
        <p>Loading solved challenges…</p>
      ) : failed ? (
        <>
          <p role="alert">Couldn’t load solved challenges.</p>
          <button
            onClick={retry || (() => window.location.reload())}
            className={s.link}
          >
            Try again
          </button>
        </>
      ) : !active ? (
        <>
          <p>Solve a public challenge to write about your approach.</p>
          <div className={s.actions}>
            <Link className={s.primary} href="/practice">
              Browse challenges
            </Link>
          </div>
        </>
      ) : (
        <form onSubmit={create}>
          <label>
            Choose a solved challenge
            <select
              id="writeup-challenge-select"
              value={active.id}
              onChange={(e) => setId(e.target.value)}
            >
              {choices.map((choice) => (
                <option key={choice.id} value={choice.id}>
                  {choice.title}
                </option>
              ))}
            </select>
          </label>
          {error && (
            <p className={s.error} role="alert">
              {error}
            </p>
          )}
          <div className={s.actions}>
            <button
              type="button"
              disabled={busy}
              className={s.button}
              onClick={close}
            >
              Cancel
            </button>
            <button className={s.primary} disabled={busy}>
              {busy ? 'Creating…' : 'Create draft'}
            </button>
          </div>
        </form>
      )}
    </StudioDialog>
  );
}
