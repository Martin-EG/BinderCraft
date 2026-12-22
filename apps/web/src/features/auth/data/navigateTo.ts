// A full page load clears data cached for the previous account.
export const navigateTo = (path: string, location: Location = window.location): void =>
  location.assign(path);
