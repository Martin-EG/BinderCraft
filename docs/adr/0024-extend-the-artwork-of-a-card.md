# 0024: Extend the artwork of a card

- Status: accepted
- Date: 2026-12-22
- Changes: 0019

## Context

The prompt from ADR 0019 asked for a background without any part of the
character. The main purpose is to extend the art of a card, such as a full art
card whose flames and tail are cut off by its edges. A reference prompt with an
interactive interview was used as input.

## Decisions

- "What to extend" has two choices. "The artwork" is the default. It continues
  effects and finishes parts that the card edge cuts off. "Only the scenery"
  keeps the rule of ADR 0019 without any body part.
- Both choices forbid a second character and a copy of the card illustration.
- The prompt asks the tool to study the attached card first, then names the
  pocket that meets each edge, shows a map of the page and ends with checks.
- The dialog replaces the interview, because the binder already knows the
  layout, card position and sizes. The prompt tells the tool not to ask.
- The tool returns one picture. BinderCraft cuts and prints it, so the prompt
  does not ask for panels or files.
- Card names stay out of the prompt. The attached picture is the reference.

## Known gaps

- The overlay and hybrid modes of the reference prompt are not available, because
  pockets with a card are protected from printing.
- The prompt has not been evaluated with real image tools. Edges may not line up
  exactly, so the user must inspect the result.
