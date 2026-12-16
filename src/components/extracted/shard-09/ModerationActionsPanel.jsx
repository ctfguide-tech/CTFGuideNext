import { useState } from 'react';
import { Dialog } from '@headlessui/react';
import {
  BadgeCheck, Ban, CircleUserRound, FileText, Image as ImageIcon,
  ListOrdered, Puzzle, RefreshCw, ShieldAlert, Trash2, Undo2, UserRoundCog,
} from 'lucide-react';
import styles from './ModerationControls.module.css';

const USER_ACTIONS = [
  { key: 'warnUser', label: 'Warn user', icon: ShieldAlert, detail: 'The user will receive a warning.' },
  { key: 'enableAccount', label: 'Enable account', icon: BadgeCheck, detail: 'This sets the account role to User.' },
  { key: 'disableAccount', label: 'Disable account', icon: Ban, danger: true, detail: 'The user will lose access to their account.' },
  { key: 'resetPFP', label: 'Reset photo', icon: CircleUserRound, detail: 'This removes the current profile photo.' },
  { key: 'resetBanner', label: 'Reset banner', icon: ImageIcon, detail: 'This removes the current profile banner.' },
  { key: 'resetBio', label: 'Reset bio', icon: FileText, detail: 'This clears the profile bio.' },
];

const CHALLENGE_ACTIONS = [
  { key: 'unapproveChallenge', label: 'Unapprove challenge', icon: Undo2, detail: 'The challenge will return to the approval queue.' },
  { key: 'deleteChallenge', label: 'Delete challenge', icon: Trash2, danger: true, detail: 'This permanently deletes the challenge and its associated scores, write-ups and comments.' },
];

function ActionGroup({
  heading, icon: Icon, target, setTarget, inputId, label, placeholder,
  reason, setReason, reasonId, recipient, actions, onChoose,
}) {
  return (
    <section className={styles.panel}>
      <h2 className={styles.heading}><Icon aria-hidden="true" size={19} />{heading}</h2>
      <div className={styles.fields}>
        <label htmlFor={inputId}>{label}</label>
        <input
          id={inputId}
          autoComplete="off"
          spellCheck={false}
          value={target}
          onChange={(event) => setTarget(event.target.value)}
          placeholder={placeholder}
        />
        <label htmlFor={reasonId}>Reason</label>
        <textarea
          id={reasonId}
          rows={3}
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          placeholder={`Explain the action to the ${recipient}`}
        />
      </div>
      <div className={styles.buttons}>
        {actions.map(({ key, icon: ActionIcon, label: actionLabel, danger, detail }) => (
          <button
            type="button"
            key={key}
            className={danger ? styles.danger : styles.button}
            disabled={!target.trim()}
            onClick={() => onChoose({ key, label: actionLabel, detail, danger })}
          >
            <ActionIcon aria-hidden="true" size={16} />
            {actionLabel}
          </button>
        ))}
      </div>
    </section>
  );
}

export function ModerationActionsPanel({
  targetUsername,
  setTargetUsername,
  userReason,
  setUserReason,
  onUserAction,
  challengeId,
  setChallengeId,
  challengeReason,
  setChallengeReason,
  onChallengeAction,
  onResyncLeaderboard,
}) {
  const [confirmation, setConfirmation] = useState(null);
  const [busy, setBusy] = useState(false);

  function closeDialog() {
    if (!busy) setConfirmation(null);
  }

  async function apply() {
    if (!confirmation || busy) return;
    setBusy(true);
    try {
      await confirmation.run();
    } finally {
      setBusy(false);
      setConfirmation(null);
    }
  }

  return (
    <div className={styles.grid}>
      <ActionGroup
        heading="User actions"
        icon={UserRoundCog}
        label="Username"
        inputId="usernameInput"
        placeholder="Enter a username"
        target={targetUsername}
        setTarget={setTargetUsername}
        reason={userReason}
        setReason={setUserReason}
        reasonId="reasonInput"
        recipient="user"
        actions={USER_ACTIONS}
        onChoose={(action) => setConfirmation({
          ...action, target: targetUsername, reason: userReason, run: () => onUserAction(action.key),
        })}
      />
      <ActionGroup
        heading="Challenge actions"
        icon={Puzzle}
        label="Challenge ID"
        inputId="challengeIdInput"
        placeholder="Enter a challenge ID"
        target={challengeId}
        setTarget={setChallengeId}
        reason={challengeReason}
        setReason={setChallengeReason}
        reasonId="challengeReasonInput"
        recipient="creator"
        actions={CHALLENGE_ACTIONS}
        onChoose={(action) => setConfirmation({
          ...action, target: challengeId, reason: challengeReason, run: () => onChallengeAction(action.key),
        })}
      />
      <section className={styles.maintenance}>
        <div>
          <h2 className={styles.heading}><ListOrdered size={19} aria-hidden="true" />Leaderboard</h2>
          <p>Recalculate global rankings from current scores.</p>
        </div>
        <button
          type="button"
          className={styles.button}
          onClick={() => setConfirmation({
            label: 'Resync leaderboard',
            detail: 'Global rankings will update for all players.',
            run: onResyncLeaderboard,
          })}
        >
          <RefreshCw size={16} aria-hidden="true" />
          Resync leaderboard
        </button>
      </section>
      <Dialog open={Boolean(confirmation)} onClose={closeDialog} className={styles.dialog}>
        <div className={styles.overlay} aria-hidden="true" />
        <div className={styles.dialogWrapper}>
          <Dialog.Panel className={styles.dialogPanel}>
            <Dialog.Title className={styles.heading}>{confirmation?.label}?</Dialog.Title>
            {confirmation?.target && <p className={styles.target}>{confirmation.target}</p>}
            <Dialog.Description>{confirmation?.detail}</Dialog.Description>
            {confirmation?.reason?.trim() && <blockquote>{confirmation.reason}</blockquote>}
            <div className={styles.confirm}>
              <button type="button" disabled={busy} className={styles.button} onClick={closeDialog}>Cancel</button>
              <button
                type="button"
                disabled={busy}
                className={confirmation?.danger ? styles.danger : styles.primary}
                onClick={apply}
              >
                {busy ? 'Applying…' : confirmation?.label}
              </button>
            </div>
          </Dialog.Panel>
        </div>
      </Dialog>
    </div>
  );
}
