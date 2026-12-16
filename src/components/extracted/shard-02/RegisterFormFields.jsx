function getPasswordValidationMessage(password) {
  if (!password) return '';
  if (password.length < 8) {
    return 'Password must be at least 8 characters long.';
  }
  if (!/[A-Z]/.test(password)) {
    return 'Password must contain at least one uppercase letter.';
  }
  if (!/[a-z]/.test(password)) {
    return 'Password must contain at least one lowercase letter.';
  }
  if (!/[0-9]/.test(password)) {
    return 'Password must contain at least one number.';
  }
  return 'Looks good!';
}

function getConfirmPasswordMessage(password, cpassword) {
  if (password !== cpassword) {
    return 'Passwords do not match.';
  }
  return cpassword !== '' ? 'Looks good!' : '';
}

export function RegisterCodeField({ code, onCodeChange }) {
  return (
    <>
      <label
        htmlFor="code"
        className="block text-sm font-medium text-gray-200 mt-4"
      >
        Code
      </label>
      <div className="mt-1">
        <input
          style={{ backgroundColor: '#161716', borderWidth: '0px' }}
          id="code"
          onChange={(e) => onCodeChange(e.target.value)}
          name="code"
          type="text"
          value={code}
          required
          className="block w-full appearance-none rounded-sm border border-gray-300 px-3 py-2 text-white placeholder-gray-400 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500 sm:text-sm"
        />
      </div>
    </>
  );
}

export function RegisterEmailFields({
  email,
  password,
  cpassword,
  userHasEdited,
  onEmailChange,
  onPasswordChange,
  onCPasswordChange,
}) {
  const validationMessage = userHasEdited
    ? getPasswordValidationMessage(password)
    : '';
  const validationMessage2 = userHasEdited
    ? getConfirmPasswordMessage(password, cpassword)
    : '';

  return (
    <>
      <label
        htmlFor="email-address"
        className="block text-sm font-medium text-gray-200 mt-4"
      >
        Email
      </label>
      <div className="mt-1">
        <input
          style={{ backgroundColor: '#161716', borderWidth: '0px' }}
          id="email-address"
          value={email}
          onChange={(e) => onEmailChange(e.target.value)}
          name="email"
          type="text"
          autoComplete="email"
          required
          className="block w-full appearance-none rounded-sm border border-gray-300 px-3 py-2 text-white placeholder-gray-400 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500 sm:text-sm"
        />
      </div>

      <label
        htmlFor="password"
        className="block text-sm font-medium text-gray-200 mt-6"
      >
        Password
      </label>
      <div className="mt-1">
        <input
          style={{ backgroundColor: '#161716', borderWidth: '0px' }}
          type="password"
          name="name"
          id="password"
          value={password}
          autoComplete="current-password"
          required
          onChange={(e) => onPasswordChange(e.target.value)}
          className="block w-full appearance-none rounded-sm border border-gray-300 px-3 py-2 text-white placeholder-gray-400 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500 sm:text-sm"
        />
        {userHasEdited && validationMessage && (
          <div
            className={
              validationMessage === 'Looks good!'
                ? 'text-green-500 text-sm mt-2'
                : 'text-red-500 text-sm mt-2'
            }
          >
            {validationMessage}
          </div>
        )}
      </div>

      <label
        htmlFor="cpassword"
        className="block text-sm font-medium text-gray-200 mt-6"
      >
        Confirm Password
      </label>
      <div className="mt-1">
        <input
          style={{ backgroundColor: '#161716', borderWidth: '0px' }}
          id="cpassword"
          name="cpassword"
          type="password"
          autoComplete="current-password"
          required
          value={cpassword}
          onChange={(e) => onCPasswordChange(e.target.value)}
          className="block w-full appearance-none rounded-sm border border-gray-300 px-3 py-2 text-white placeholder-gray-400 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500 sm:text-sm"
        />
        {userHasEdited && validationMessage2 && (
          <div
            className={
              validationMessage2 === 'Looks good!'
                ? 'text-green-500 text-sm mt-2'
                : 'text-red-500 text-sm mt-2'
            }
          >
            {validationMessage2}
          </div>
        )}
      </div>
    </>
  );
}
