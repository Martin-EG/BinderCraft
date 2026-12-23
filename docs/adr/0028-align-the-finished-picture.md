# 0028: Align the finished picture

- Status: accepted
- Date: 2026-12-23
- Extends: 0027

## Context

Two results of the prompt from ADR 0026 kept the scale and did not repeat the
character. In one of them the card was exact. In the other everything was painted
about 5 mm too high, so flames and cliffs missed the edge of the real card. Image
tools drift in every result, so a better prompt cannot remove it.

## Decisions

- "Add the finished picture" looks for the illustration of the card in the
  result, near its expected place and size, by comparing shapes in gray. It first
  searches a small copy and then refines the match on two larger ones.
- The layer is moved and resized so that the card is back in its place. If that
  uncovers a side of the art, the layer grows from the center of the card.
- The place is not corrected when the card is not recognized, when its image
  cannot be loaded, or when growing would move the edges more than the drift did.
- The correction is a normal layer position. The user can change or undo it.
- Everything runs in the browser.

## Evaluation

The two real results were measured. The exact one moved by less than 0.3 mm. The
other was found 4.5 mm too high and 1.4 mm too far left, and was corrected with a
layer size of 103%. A result with another card was not matched. Each search took
about 0.2 seconds on a Mac.

## Known gaps

- Moving and resizing the whole layer cannot repair edges that were painted in
  another shape.
- Only two results have been evaluated.
- A card that moved more than about a seventh of its width is not found.
