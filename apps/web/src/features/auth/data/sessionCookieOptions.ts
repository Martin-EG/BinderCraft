// Scripts must read the session, because the browser calls Supabase directly.
export const sessionCookieOptions = { secure: process.env.NODE_ENV === 'production' };
