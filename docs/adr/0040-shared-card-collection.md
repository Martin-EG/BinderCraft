# 0040: Shared card collection

- Status: accepted
- Date: 2026-12-29

## Context

Every card image merged the whole collection, listed its photos and searched it from the
start. With many cards on screen, the work grew with the square of the collection.

## Decisions

- `CardCollectionProvider` computes the cards, an index by identifier and the photo
  addresses once. `useCards`, `useCardLookup`, `useCardName` and `useCardImageUrls` read
  them from it.
- The provider wraps the library and the pages of one binder, not the whole application,
  so signed-out pages do not have it.
- It loads nothing until a component on the page needs a card. A library without cover
  cards therefore still requests no cards.
- A shared binder has its own provider inside its own cache and card source. It never
  reads the collection of the visitor.
- A component that needs cards outside a provider fails with a clear error, because an
  empty collection would look like missing cards.

## Consequences

- A new page that shows cards must add the provider.
- Cards load again when the provider appears, the window gets the focus or a card changes,
  and no longer each time another card appears on the page. Moving between a binder and
  its studio keeps the provider, so it does not load them again.
- After a failed load, the next component that needs the cards loads them again. An image
  without a photo does not, because a missing card would then repeat the failure forever.
- Tests of components that show cards use `renderWithCards` instead of `renderFeature`.
