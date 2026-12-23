# Hosting

BinderCraft is one Next.js application in `apps/web` plus a Supabase project. Any host
that runs Next.js 16 on Node 24 works. These steps use Vercel, which has not been tried
with this repository yet.

## Before you start

- Every file in `supabase/migrations` has been run in the Supabase project.
- You have the project URL and the **publishable** key. Never give the host a secret or
  `service_role` key. The application does not need one.
- Vercel's free Hobby plan is for personal, non-commercial use only. See its
  [fair use guidelines](https://vercel.com/docs/limits/fair-use-guidelines).

## 1. Create the site

1. In Vercel, choose **Add New > Project** and import the GitHub repository.
2. Set **Root Directory** to `apps/web`. The framework is detected as Next.js.
3. Set the Node.js version to 24.
4. Add these environment variables for Production:

   | Name                                   | Value                         |
   | -------------------------------------- | ----------------------------- |
   | `NEXT_PUBLIC_SUPABASE_URL`             | Project URL from Supabase     |
   | `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Publishable key from Supabase |

5. Choose **Deploy**.

The build stops with a clear message when a variable is missing. Values are fixed when
the site is built, so deploy again after changing one. If the install step picks another
pnpm version and fails, add `ENABLE_EXPERIMENTAL_COREPACK` with the value `1` so that the
version in `package.json` is used.

## 2. Allow the address in Supabase

In **Authentication > URL Configuration**:

1. Set **Site URL** to the address of the site, such as `https://example.vercel.app`.
2. Add `https://example.vercel.app/**` to **Redirect URLs**.
3. Keep `http://localhost:3000/**` for development.

Without this, links in confirmation and password emails open the wrong address.

## 3. Decide who can join

Anyone who finds the site can create an account.

- **Only you:** turn off new sign-ups in the Supabase authentication settings. Existing
  accounts and share links keep working.
- **Other people:** set up
  [custom SMTP](https://supabase.com/docs/guides/auth/auth-smtp) first. The built-in
  email service only delivers to members of the Supabase project team.

## 4. Check the site

1. Sign in and open a binder in the flat and 3D views.
2. Search the card catalog and place a card.
3. Open a saved design and download the PDF.
4. Create a share link and open it in a private window or on another device.
5. Request a password reset and follow the link in the email.

## Before a public launch

- Review the rights to card images. See `docs/adr/0006-pokemon-card-catalog.md`.
- Add abuse reporting and takedown for shared binders. See `docs/adr/0015-share-links.md`.
- Publish terms and a privacy notice.
- Limit repeated requests to `/api/shared-binder` at the host.
- Set up error monitoring and database backups.
