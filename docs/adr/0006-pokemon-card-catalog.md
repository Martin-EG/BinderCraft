# 0006: Pokémon card catalog

- Status: accepted for private development, not for public launch
- Date: 2026-12-22

## Context

Collectors need to find real printings and see them in their binder. The PRD asks
for an evaluation of TCGdex before connecting it.

## Decisions

- TCGdex is the provider, behind `CatalogProvider` in
  `apps/web/src/features/catalog`. Extract `packages/catalog` when a server or a
  second application needs it.
- The browser calls TCGdex directly. It needs no key and receives only the search
  text, set and language, without a referrer.
- Search uses the name, set and language in the request. The collector number and
  the set total are compared in the browser because the API matches partial numbers.
- The catalog compares the whole search text with card names. For several words the
  request has only the one that looks most like a card name. The browser then shows the
  cards with the complete name or, without any, those whose name and set contain every
  word, such as "suicune hgss promo".
- Digital Pokémon TCG Pocket sets are excluded.
- A picked card stays in memory until a binder that uses it is saved. The card is
  stored first, so a binder never points to a missing card.
- `user_cards` keeps the name, set, number and image address. Images are loaded from
  TCGdex and are never copied. The database accepts only that image host.
- Prices are read live from TCGdex when card details open and are never stored. The
  average TCGplayer market price of the variants, in dollars, is shown. Cards without
  it fall back to the Cardmarket average, in euros. The source is named next to the
  price, and the row is hidden when there is neither or the request fails.
- When an image or the provider fails, the drawn card with its name is used.
- A Spanish card without an image uses the image of the English card with the same
  identifier. The card list and the card details say that the image is in English. The
  results appear first and the images follow. A failed request is retried on its own.
- Saved Spanish cards without an image get the English one in the same way each time
  they are shown, also in shared binders. The stored card does not change.
- Catalog images are not printed or sent to other services.

## Evaluation

Measured on 2026-12-22 from one computer:

| Check                     | Result                            |
| ------------------------- | --------------------------------- |
| Search response           | 0.41 to 0.53 s in six queries     |
| English cards and images  | 23,919 cards, 93% with an image   |
| Spanish cards and images  | 17,110 cards, 87% with an image   |
| Japanese cards and images | 13,361 cards, 30% with an image   |
| Image size                | About 16 KB small and 68 KB large |

These totals include digital cards.

## Rights

The TCGdex database uses the MIT license. Its terms say that card information and
images are licensed by The Pokémon Company, so TCGdex does not grant image rights.
Card images need a rights review before a public or commercial launch.

## Known gaps

- There is no service guarantee or published request limit.
- Rarity, card type and foil variants are not shown.
- Saved cards do not receive an image in their own language that the catalog gets later.
- Stored names do not change when the provider corrects them.
