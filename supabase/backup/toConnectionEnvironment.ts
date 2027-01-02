const LOCAL_HOSTS = ['localhost', '127.0.0.1'];

// Variables keep the password out of the list of running processes.
export const toConnectionEnvironment = (url: string): Record<string, string> => {
  const { hostname, password, pathname, port, username } = new URL(url);
  return {
    PGDATABASE: pathname.slice(1) || 'postgres',
    PGHOST: hostname,
    PGPASSWORD: decodeURIComponent(password),
    PGPORT: port || '5432',
    PGSSLMODE: LOCAL_HOSTS.includes(hostname) ? 'prefer' : 'require',
    PGUSER: decodeURIComponent(username),
  };
};
