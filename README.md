<img src="docs/images/header.png" alt="BinderCraft. An open binder where one lakeside landscape continues across the pockets, around two trading cards." />

[![CI](https://github.com/Martin-EG/BinderCraft/actions/workflows/ci.yml/badge.svg)](https://github.com/Martin-EG/BinderCraft/actions/workflows/ci.yml)

BinderCraft is a web app for collectors. Arrange a binder on screen before you touch a
sleeve, fill the empty pockets with your own art, and print that art as inserts sized for
each pocket.

|                                                            3D binder                                                            |                                                          Art studio                                                          |
| :-----------------------------------------------------------------------------------------------------------------------------: | :--------------------------------------------------------------------------------------------------------------------------: |
| <img src="docs/images/viewer.png" alt="An open 3D binder with rings. A landscape continues across the page behind one card." /> | <img src="docs/images/studio.png" alt="The art studio with an image placed across eight pockets, and its layer settings." /> |

## What you can do

- **Arrange cards.** Pick a layout with 4, 6 or 9 pockets, or one for toploaders. Place,
  move and swap cards, one by one or several at once, reorder leaves, and undo any step.
- **Make it yours.** Choose a cover color, show the name and put one of your cards on the
  cover.
- **Find cards.** Search Pokémon cards in English, Spanish and Japanese through
  [TCGdex](https://tcgdex.dev), or add any card with your own photo.
- **Turn the pages.** Open the binder in 3D, drag pages and move cards between pockets.
- **Design art across pockets.** Combine images, text, colors and shapes in layers. The
  gaps between pockets are taken into account, so lines still meet.
- **Extend a card.** Create a prompt, and a page picture with the card in place, for the AI
  image tool you already use. The art continues from the edges of the card.
- **Print.** Download a PDF for A4 or US Letter, or separate PNG files.
- **Share.** Send a private, view-only link that you can turn off at any time.

The app works in English and Spanish, in light and dark, and with a keyboard or a screen
reader.

> [!NOTE]
> Pocket sizes are estimates and have not been checked against real binders. Print one
> test page before you use good paper.

## Run it on your computer

You need Node 24, pnpm 12 and a [Supabase](https://supabase.com) project.

1. Install the packages and create your settings file.

   ```bash
   pnpm install
   cp apps/web/.env.example apps/web/.env.local
   ```

2. Put your project URL and **publishable** key in `apps/web/.env.local`. The app never
   needs a secret or `service_role` key.
3. Create the database. The Supabase CLI runs every file in `supabase/migrations` in
   order and records each one:

   ```bash
   npx supabase login
   ```

   ```bash
   npx supabase link --project-ref your-project-ref
   ```

   ```bash
   npx supabase db push --remote
   ```

   Do not paste migrations into the SQL editor, because it does not record them. See
   [database migrations](docs/HOSTING.md#database-migrations).

4. Deploy the function that checks images, as the
   [hosting guide](docs/HOSTING.md#6-deploy-the-image-check) explains.
5. In **Authentication > URL Configuration**, allow `http://localhost:3000/**`.
6. Start the app and open http://localhost:3000.

   ```bash
   pnpm dev
   ```

New accounts need an invitation code. The
[hosting guide](docs/HOSTING.md#3-decide-who-can-join) shows how to create the first one,
and how to put the app online.

## Commands

| Command                   | Purpose                                                                   |
| ------------------------- | ------------------------------------------------------------------------- |
| `pnpm dev`                | Start the app                                                             |
| `pnpm validate`           | Check format, lint, types, coverage and the production build              |
| `pnpm test`               | Run unit, database and component tests                                    |
| `pnpm test:e2e`           | Run browser and accessibility tests, without a Supabase project           |
| `pnpm test:visual`        | Compare screens with their reference images, with Docker                  |
| `pnpm test:visual:update` | Replace the reference images after an intended design change, with Docker |
| `pnpm storybook`          | Browse the shared interface parts at http://localhost:6006                |

To run the browser tests with your installed Chrome, set `PLAYWRIGHT_CHANNEL=chrome`.

## How it is built

Next.js, React, TypeScript, styled-components, Three.js and Supabase, in a pnpm and
Turborepo workspace.

| Folder               | Contents                                           |
| -------------------- | -------------------------------------------------- |
| `apps/web`           | The application, with one folder for each feature  |
| `packages/domain`    | Binder rules, layouts and commands                 |
| `packages/geometry`  | Millimeter, pixel, point and crop calculations     |
| `packages/images`    | Image formats, limits and removal of hidden data   |
| `packages/print`     | Sheets, PDF, PNG and ZIP files                     |
| `packages/contracts` | Validation of stored and exchanged data            |
| `packages/config`    | ESLint configuration and project rules             |
| `shared`             | Design tokens, themes and reusable interface parts |
| `supabase`           | Migrations, access rules and the image check       |

## Documentation

- [Product requirements](docs/PRD.md)
- [Code rules](docs/CODE-RULES.md), [design library](docs/DESIGN-LIBRARY.md) and
  [testing](docs/TESTING.md). Read these before you change code.
- [Hosting](docs/HOSTING.md)
- [Security review](docs/SECURITY-REVIEW.md)
- [Decisions](docs/adr) and the reasons behind them

## Credits

Card data and images come from [TCGdex](https://tcgdex.dev). BinderCraft is not affiliated
with Nintendo or The Pokémon Company. Read the
[catalog decision](docs/adr/0006-pokemon-card-catalog.md) before a public launch.
