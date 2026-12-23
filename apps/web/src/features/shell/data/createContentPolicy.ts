interface ContentPolicyInput {
  readonly isDevelopment: boolean;
  readonly nonce: string;
  readonly storageUrl: string;
}

const CATALOG_API = 'https://api.tcgdex.net';
const CATALOG_IMAGES = 'https://assets.tcgdex.net';

export const createContentPolicy = ({
  isDevelopment,
  nonce,
  storageUrl,
}: ContentPolicyInput): string => {
  const storage = new URL(storageUrl).origin;
  // React needs eval for error details, but only in development.
  const developmentScripts = isDevelopment ? ["'unsafe-eval'"] : [];
  const directives = {
    'default-src': ["'self'"],
    'script-src': [
      "'self'",
      `'nonce-${nonce}'`,
      "'strict-dynamic'",
      ...developmentScripts,
    ],
    'style-src': ["'self'", "'unsafe-inline'"],
    'img-src': ["'self'", 'blob:', 'data:', storage, CATALOG_IMAGES],
    'connect-src': ["'self'", storage, CATALOG_API],
    'object-src': ["'none'"],
    'base-uri': ["'none'"],
    'form-action': ["'self'"],
    'frame-ancestors': ["'none'"],
  };

  return Object.entries(directives)
    .map(([name, sources]) => `${name} ${sources.join(' ')}`)
    .join('; ');
};
