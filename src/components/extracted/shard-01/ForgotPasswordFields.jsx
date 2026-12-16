export function ResetPasswordFields({ onPasswordChange, onConfirmPasswordChange }) {
  return (
    <div>
      <h1 className="text-white text-xl">Update your credentials</h1>

      <div className="mt-3">
        <label htmlFor="password" className="block text-sm font-medium text-gray-200">
          New Password
        </label>
        <div className="mt-1">
          <input
            id="password"
            name="password"
            style={{ backgroundColor: '#161716', borderWidth: '0px' }}
            type="password"
            onChange={(e) => onPasswordChange(e.target.value)}
            required
            className="block w-full appearance-none border border-gray-300 px-3 py-2 text-white placeholder-gray-400 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500 sm:text-sm"
          />
        </div>
      </div>
      <div>
        <label
          htmlFor="confirm-password"
          className="mt-4 block text-sm font-medium text-gray-200"
        >
          Confirm Password
        </label>
        <div className="mt-1">
          <input
            id="confirm-password"
            name="confirmPassword"
            style={{ backgroundColor: '#161716', borderWidth: '0px' }}
            type="password"
            onChange={(e) => onConfirmPasswordChange(e.target.value)}
            required
            className="block w-full appearance-none border border-gray-300 px-3 py-2 text-white placeholder-gray-400 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500 sm:text-sm"
          />
        </div>
      </div>
    </div>
  );
}

export function RecoveryEmailFields({ onEmailChange }) {
  return (
    <div>
      <div>
        <h1 className="text-white text-xl">Account Recovery</h1>
        <p className="text-white tracking-tight text-xs">
          No worries - we&apos;ll get you back to your account in no time.
        </p>
      </div>
      <label htmlFor="email" className="mt-4 block text-sm font-medium text-gray-200">
        Email
      </label>
      <div className="mt-1">
        <input
          style={{ backgroundColor: '#161716', borderWidth: '0px' }}
          id="email"
          name="email"
          type="text"
          onChange={(e) => onEmailChange(e.target.value)}
          autoComplete="email"
          required
          className="block w-full appearance-none border border-gray-300 px-3 py-2 text-white placeholder-gray-400 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500 sm:text-sm"
        />
      </div>
    </div>
  );
}
