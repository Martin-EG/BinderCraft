# 0025: Page picture for the art prompt

- Status: accepted, changed by 0026 and 0027
- Date: 2026-12-22
- Extends: 0024

## Context

An image tool that only reads pixel positions cannot see where the card meets
the art. The user also had to find a picture of the card.

## Decisions

- The prompt dialog can download a page picture: a white page in print pixels
  with the chosen card in its exact place, from the same layout as the prompt.
- The prompt then asks to keep the card and paint only the white area. The card
  that remains in the result is not printed, because its pocket is protected.
- It is available when the card has a photo or catalog image and its pocket is
  inside the art. Otherwise the user attaches their own picture, as before.
- The browser creates the picture. Nothing is sent by BinderCraft.
- Other cards on the page are left white, so the tool has one reference.

## Known gaps

- The picture has not been evaluated with real image tools. A tool may move or
  resize the card.
- The picture contains the catalog image. Include this use in the review of image
  rights from ADR 0006 before a public launch.
