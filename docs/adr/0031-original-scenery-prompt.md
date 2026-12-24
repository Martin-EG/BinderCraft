# 0031: Original scenery prompt

- Status: accepted
- Date: 2026-12-24
- Extends: 0026

## Context

ChatGPT refused the page picture prompt for a Pikachu card because the result
could resemble third-party content. The prompt attaches the official
illustration and asks to keep it, finish the character and match its style.
Other wording would still ask for the same thing.

## Decisions

- "What to extend" has a third choice, "Original scenery". Its prompt describes
  a place, needs no attachment, and asks for no character and no imitation of an
  existing picture. It does not mention the card.
- The user describes the place, colors and light. The dialog asks them to leave
  out names of characters.
- The places of cards stay calm, because the real cards cover them.
- The other choices remain for tools that accept the card. Their steps point to
  this choice when a tool rejects it.

## Known gaps

- The art does not continue the lines of the card, and cannot be aligned to it.
- The prompt has not been evaluated with real image tools.
- Text that the user writes under Scene is not checked for names.
