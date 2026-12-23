# 0013: More text fonts

- Status: accepted
- Date: 2026-12-22

## Context

ADR 0010 offered two fonts, which are also the fonts of the interface. Titles for
cards need more variety.

## Decisions

- Text layers can use nine fonts: Bricolage Grotesque, Figtree, Caveat, Cinzel, Fredoka,
  Orbitron, Oswald, Pixelify Sans and Playfair Display.
- All fonts use the SIL Open Font License 1.1 and are served by the application. No
  font service is contacted.
- Every font has a real regular and bold weight, so browsers never imitate one.
- A browser downloads a font file only when text uses it.
- `textFonts` is the list for the picker and the stored data. The database function has
  its own list, and a database test saves every font of the application.
- New fonts need the migration before a release, because older functions reject them.
- The frame and the position limits are measured again when a font arrives.

## Known gaps

- The picker shows font names in the interface font.
- Characters outside these fonts still use a font of the device. Cinzel shows lowercase
  letters as small capitals, and Orbitron has fewer accented letters than the others.
- Pocket borders make the on-screen preview up to 3 px narrower than the frame.
- Tall accents can reach slightly outside the frame.
