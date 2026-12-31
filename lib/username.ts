// Used by the form and by the server, so both follow the same rule
export const usernameError = (username: string) =>
  /^[a-z0-9-]{3,30}$/.test(username)
    ? undefined
    : "Use 3 to 30 characters: letters, numbers and hyphens only.";
