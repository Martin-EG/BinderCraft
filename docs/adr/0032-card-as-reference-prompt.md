# 0032: Card as reference prompt

- Status: accepted
- Date: 2026-12-24
- Extends: 0031

## Context

The original scenery prompt cannot see the card, so its colors and scale are a
guess. The user asked for a prompt that uses the card as a reference and leaves
it out of the result.

## Decisions

- "What to extend" has a fourth choice, "Card as reference". It attaches the page
  picture, but asks for new scenery without the card or its character.
- The prompt asks for the same brightness, saturation and object size, because
  the first result was too bright and its rocks and trees were too large.
- The result is added with "Add the finished picture", which uses the place of
  the page picture. Alignment from ADR 0028 only applies when the card is visible.
- A card without a page picture uses the scenery prompt of ADR 0024.

## Evaluation

ChatGPT accepted a hand-written version of this prompt for the Pikachu card that
it had refused before. The final picture had no card or character and came close
to the colors of the card, slightly darker.

## Known gaps

- Only one card and one tool have been tried, and not with the exact text that
  the app creates now. A tool can still refuse the attached picture.
- Lines may not continue exactly at the edges of the card.
