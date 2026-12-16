const USER_ACTION_BUTTONS = [
  { key: 'disableAccount', label: 'Disable Account', icon: 'fa-ban', colors: 'bg-red-600 hover:bg-red-500' },
  { key: 'enableAccount', label: 'Enable Account', icon: 'fa-check', colors: 'bg-green-600 hover:bg-green-500' },
  { key: 'warnUser', label: 'Warn User', icon: 'fa-exclamation-triangle', colors: 'bg-yellow-600 hover:bg-yellow-500' },
  { key: 'resetPFP', label: 'Reset PFP', icon: 'fa-user-circle', colors: 'bg-blue-600 hover:bg-blue-500' },
  { key: 'resetBanner', label: 'Reset Banner', icon: 'fa-image', colors: 'bg-blue-600 hover:bg-blue-500' },
  { key: 'resetBio', label: 'Reset Bio', icon: 'fa-info-circle', colors: 'bg-blue-600 hover:bg-blue-500' },
];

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
  return (
    <div className="grid grid-cols-2 gap-x-5 border border-neutral-700 px-4 py-4">
      <div>
        <h2 className="text-xl text-white mb-2">USER ACTIONS</h2>
        <label htmlFor="usernameInput" className="sr-only">
          Username
        </label>
        <input
          type="text"
          id="usernameInput"
          value={targetUsername}
          onChange={(e) => setTargetUsername(e.target.value)}
          placeholder="Enter USERNAME"
          className="mb-2 text-white bg-neutral-800 border-none w-full"
        />
        <label htmlFor="reasonInput" className="sr-only">
          User action reason
        </label>
        <textarea
          id="reasonInput"
          value={userReason}
          onChange={(e) => setUserReason(e.target.value)}
          placeholder="Reason"
          className="mb-2 text-white bg-neutral-800 border-none w-full"
        />
        <div className="grid grid-cols-3 gap-x-2">
          {USER_ACTION_BUTTONS.map((btn) => (
            <button
              key={btn.key}
              type="button"
              className={`px-2 py-1 ${btn.colors} transition-colors duration-300 text-white mt-2`}
              onClick={() => onUserAction(btn.key)}
            >
              <i className={`fa ${btn.icon} mr-2`} aria-hidden="true" />
              {btn.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <h2 className="text-xl text-white mb-2">CHALLENGE ACTIONS</h2>
        <label htmlFor="challengeIdInput" className="sr-only">
          Challenge ID
        </label>
        <input
          type="text"
          id="challengeIdInput"
          value={challengeId}
          onChange={(e) => setChallengeId(e.target.value)}
          placeholder="Enter CHALLENGE ID"
          className="mb-2 text-white bg-neutral-800 border-none w-full"
        />
        <label htmlFor="challengeReasonInput" className="sr-only">
          Challenge action reason
        </label>
        <textarea
          id="challengeReasonInput"
          value={challengeReason}
          onChange={(e) => setChallengeReason(e.target.value)}
          placeholder="Reason"
          className="mb-2 text-white bg-neutral-800 border-none w-full"
        />
        <button
          type="button"
          className="ml-auto px-2 py-1 bg-red-600 text-white mt-2"
          onClick={() => onChallengeAction('deleteChallenge')}
        >
          Delete Challenge
        </button>
        <button
          type="button"
          className="ml-2 px-2 py-1 bg-yellow-600 text-white mt-2"
          onClick={() => onChallengeAction('unapproveChallenge')}
        >
          Unapprove Challenge
        </button>
        <button
          type="button"
          className="ml-2 px-2 py-1 bg-red-600 text-white mt-2"
          onClick={onResyncLeaderboard}
        >
          Resync Leaderboard
        </button>
      </div>
    </div>
  );
}
