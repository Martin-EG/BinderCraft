# 0031: Scenery prompt for a page picture

- Status: accepted
- Date: 2026-12-24
- Changes: 0026

## Context

ChatGPT refused the prompt of ADR 0026 for a card with a well-known character,
because the result could be too similar to third-party content. It did not say
which part caused this. That prompt asks to keep the painted part unchanged and
to paint as if by the same hand. A prompt that used the page picture only as a
reference, and asked for a new picture of the place without the card or
character, was accepted.

## Decisions

- "Only the scenery" has its own prompt for a page picture, based on the accepted
  one. It asks for a new picture and leaves the card and character out.
- "The artwork" keeps the prompt of ADR 0026 and stays the default, because only
  that prompt continues effects and cut-off parts exactly at the card edge.
- The dialog tells the user to choose "Only the scenery" after a refusal.
- The place of the card is painted with simple scenery. The real card covers it.
- The scene is described in general words, because BinderCraft does not analyze
  the illustration. The user can add details in "Scene".

## Known gaps

- The accepted prompt was written for one card and described its scene. The
  general version has not been evaluated with real image tools.
- The result has no card, so the alignment of ADR 0028 has nothing to find and the
  picture is centered. Lines may not meet the card edges.
