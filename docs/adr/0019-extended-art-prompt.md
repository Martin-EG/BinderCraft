# 0019: Extended art through an external prompt

- Status: accepted, changed by 0024
- Date: 2026-12-22

## Context

The extended art wizard has two routes: generate inside BinderCraft, or export a
prompt and import the result. Generation needs a provider, a worker and credits.
The external route needs none of them and is useful by itself.

## Decisions

- The studio builds a prompt for "Original card, extended background": one
  picture that surrounds the real card. The user pastes it in any image tool and
  adds the result as a normal image layer.
- Sizes and card positions come from the same crop plan that prints the design,
  in print pixels, including the seams when they are hidden.
- The prompt asks for scenery only, without characters, card frames, text or
  logos. It ends with a versioned JSON block with the pockets.
- The prompt never contains card names. A name invites the tool to draw the
  character. The user attaches the card photo.
- Nothing is sent by BinderCraft, and the dialog says so.
- "Use all empty pockets" selects the pockets around the card in one step that
  can be undone.
- `useCopyText` moved to `shared/clipboard` because two features use it.

## Known gaps

- Overlay and hybrid modes need inserts for pockets that hold a card. Those
  pockets are still protected from printing.
- Prompt choices last until the page is closed. They are not saved with the
  design.
- There is no integrated generation, card analysis, automated image check or
  approval step. The user must inspect the result.
- The prompt text has not been evaluated against real image tools.
