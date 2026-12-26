# BinderCraft

**Product Requirements Document (PRD)**  
Version 1.1 · December 21, 2026 · Draft for implementation  
Product concept: a virtual trading card binder and creative studio for designing real-world binder displays.

> Collect. Arrange. Create. Bring your binder to life.

## 1. Executive summary

BinderCraft is a responsive web application for trading card collectors. Users create digital representations of their physical binders, place cards into numbered pockets, browse the collection with interactive 3D page turns, and design artwork that can be printed and inserted into the real binder.

The product starts with Pokémon TCG and is designed to accommodate other games and card sizes. Its primary experience connects a virtual binder, a layered art editor, an AI-assisted extended-art workflow, and accurate physical print exports in one project.

The intended first public release supports a limited set of verified binder templates, Pokémon catalog search, photo uploads, 2D and 3D editing, private binders, opt-in sharing, subscriptions, and generation credits. Development proceeds through smaller releases so that the data model and print pipeline can be validated before adding computationally expensive features.

**Working name:** BinderCraft. Domain, trademark and commercial brand clearance remain unverified.

### 1.1 Objectives

- Make organizing a binder as intuitive as placing cards into physical pockets.
- Make the digital binder a visually satisfying representation of a real collection.
- Allow a single image to span two or more pockets and produce correctly sized individual inserts.
- Convert the existing extended-art prompt workflow into an accessible configuration wizard with controlled generation and export.
- Give collectors confidence that printed inserts align with their chosen binder.
- Sustain AI operating costs through a freemium subscription and credit system.
- Keep collection management, catalog providers, templates and AI providers extensible.

### 1.2 Non-goals for version 1

- Inventory quantities, condition grading, acquisition history, pricing, portfolio analytics and wishlist. Their future integration is planned.
- Automated card recognition, bulk scanning, CSV import or automatic authenticity detection.
- Support for multiple commercial TCG catalogs at launch.
- User-defined binder geometry, arbitrary pocket shapes or page layouts.
- Native mobile applications, real-time multi-user editing, community feeds, comments, marketplace and trading.
- Full photo editing suite, brushes, advanced vector design, video or animation export.
- Generating substitute trading cards, reproducing official card artwork, or modifying a physical collectible.
- Realistic foil simulation, zipper physics or photorealistic materials for every commercial binder SKU.

## 2. Audience and positioning

| Persona | Need | BinderCraft value |
|---|---|---|
| Casual collector | Remember card locations and browse favorites | Simple binder creation and searchable card placement |
| Set collector | Experiment with placement before moving physical cards | Editable page layouts and duplicate placement when intentional |
| Creative collector | Make a coherent scene around illustration cards | Layered studio, AI-assisted scenery and correctly sized inserts |
| Physical binder enthusiast | Preview a premium or toploader binder | Preset geometry, realistic page turning and print profiles |
| Collector sharing with friends | Let others browse without editing | Revocable read-only binder link |

The central user job is: “When I am planning or decorating my physical card binder, I want to arrange my cards and artwork digitally, preview the result, and print the pieces that fit my pockets.”

### 2.1 Competitive context

A preliminary market scan confirms that virtual binders, artwork spanning pockets and print tools already exist. The opportunity is to validate how well BinderCraft combines these capabilities with a polished interactive 3D experience and guided AI creation.

| Product | Observed capabilities from public product pages | Opportunity for BinderCraft |
|---|---|---|
| TCG.gg | Configurable digital binders, rearrangement and sharing [1] | Connect binder arrangement to artwork design and print validation |
| TCGHeart | Digital page turning, presets and sharing [2] | Make the same binder usable from a layer-based creative studio |
| Pictessa | Images spanning multiple pockets, gap compensation and print PDFs [3] | Integrate reusable compositions and AI-assisted generation |
| Ollie Page Creations Binder Studio | Card search, art across pockets and size-specific PDF export [4] | Offer account-based editable projects, 3D preview and credits for guided generation |

This is a feature snapshot of the cited public pages, not an exhaustive audit or proof that competitors lack a feature.

## 3. Confirmed product decisions

| Area | Decision |
|---|---|
| Catalog scope | Pokémon initially, extensible to additional TCGs |
| Card entry | Catalog search and manual image upload |
| Collection | Individual card placement at first; richer ownership model later |
| Binder rendering | Interactive Three.js binder plus 2D editor |
| Templates | Predefined, versioned layouts only |
| AI | Integrated generation and exportable prompts |
| Studio | Multi-image layers, transforms, opacity, masks, text and backgrounds |
| Sharing | Private by default; optional read-only public links |
| Revenue | Freemium, subscription, AI credits and promotional credit codes |
| Platform | Responsive web for desktop and mobile |
| Delivery | Incremental production-ready SaaS |

## 4. Information architecture

| Screen | Main purpose |
|---|---|
| Landing | Explain the binder-to-print workflow and show a demonstration |
| Dashboard | Recent binders, create binder, resume designs, credit balance |
| My Binders | Browse, rename, duplicate, archive or delete binders |
| Create Binder | Choose template, name, cover color and preview the cover and physical layout |
| Binder Workspace | 2D arrangement, 3D browsing, page navigation, card picker, studio entry |
| Card Picker | Search catalog, see edition/number/language, choose uploaded cards |
| Creative Studio | Layer editing, pocket selection, print preview and exports |
| Extended Art Wizard | Configure anchor card, layout, mode, direction, generation and approval |
| Shared Binder | Anonymous read-only viewing with 2D fallback |
| Account & Billing | Plan, credits, redemption, transaction history and settings |
| Admin | Credit campaigns, job monitoring, template publishing and moderation |

A separate inventory screen becomes appropriate when ownership tracking is introduced.

### 4.1 Binder creation and arrangement flow

1. Create a binder and select a preset.
2. Enter a name and permitted visual options (such as cover color, title and featured card within the template).
3. Open the first page face in 2D or 3D mode.
4. Search for a catalog card or upload a custom photo.
5. Select a pocket or drag a card into it.
6. Move, swap, remove or duplicate placements. Add and reorder pages within the chosen preset capacity.
7. Save automatically and switch between 2D and 3D without changing the underlying layout.
8. Optionally open a design in Creative Studio or activate a read-only share link.

## 5. Binder templates and physical geometry

Use **columns × rows** throughout the system. Pocket positions are numbered from left to right and top to bottom, for each page face independently.

| Preset ID (proposed) | Columns × rows | Pockets per face | Rollout |
|---|---:|---:|---|
| standard-9 | 3 × 3 | 9 | Foundation |
| compact-4 | 2 × 2 | 4 | Foundation |
| compact-6 | 3 × 2 | 6 | Foundation |
| premium-9 | 3 × 3 | 9 | 3D beta |
| toploader-4 | 2 × 2 | 4 | 3D beta |
| toploader-9 | 3 × 3 | 9 | 3D beta |

Premium templates should represent side-loading, padded, zip-style binders compatible with popular Vault X formats, using BinderCraft's original visual assets. Toploader templates represent larger pocket and rigid protector geometry. Actual model dimensions, clearances and capacity must be verified before advertising a named model as compatible. Vault X publishes specifications for a range of pocket layouts, including a 4-pocket model for toploaders [5–7].

Each immutable template version defines:
- Name, game/card size compatibility, columns, rows and maximum leaf count.
- Physical cover, spine, width, height, thickness and opening bounds.
- Front/back page-face geometry, pocket aperture, pocket pitch, gutters, border margins and insertion orientation.
- Sleeve/toploader visual geometry, material settings and supported cover colors.
- One or more approved print profiles with paper insert trim dimensions and optional bleed.
- Source of measurements, verification date and status.

A **leaf** is one physical sheet. A **face** is one display side of a leaf. A **spread** contains neighboring visible faces from separate leaves. A binder with 20 double-sided leaves and 9 pockets per face can contain 360 placements. Never treat a front and back face as the same slot.

Users choose a preset and can add/remove usable leaves up to its capacity. They cannot change its geometry. Existing binders retain the template version with which they were created. Template migration requires explicit preview and confirmation.

### 5.1 Print and visual dimensions

Store geometry in millimeters. Convert to world units only at the 3D rendering boundary. The manufacturer pocket opening, center-to-center spacing, card dimensions and paper trim size are separate values.

The starting standard insert profile is **63.5 × 88.9 mm (2.5 × 3.5 inches)** at a target 300 pixels per inch (750 × 1050 pixels). The profile is assumed from the existing art workflow and must be physically tested. Toploader outer dimensions must never automatically become insert dimensions. A user printing art to go inside a toploader still needs a compatible insert-sized piece. Brand-specific or oversized profiles only become selectable after fit testing.

For standard tightly tiled art with no gutters:

| Layout | Full artwork size at 300 PPI | Inserts with one reserved card |
|---|---:|---:|
| 2 × 1 | 1500 × 1050 px | 1 |
| 1 × 2 | 750 × 2100 px | 1 |
| 2 × 2 | 1500 × 2100 px | 3 |
| 3 × 2 | 2250 × 2100 px | 5 |
| 3 × 3 | 2250 × 3150 px | 8 |

The 2 × 1 and 1 × 2 cases are art selections within a face, not additional binder templates. If both pockets are artwork, export both inserts. Gutter-aware compositions require a larger master canvas based on physical pocket pitch.

## 6. Functional requirements

Priority labels: **P0** required for the relevant release gate; **P1** planned enhancement after core usability; **P2** later opportunity.

### 6.1 Accounts and binders

| ID | Priority | Requirement / acceptance criteria |
|---|---|---|
| ACC-01 | P0 | Sign in securely, create an account and sign out. Unauthenticated users cannot read or modify private assets. |
| BIN-01 | P0 | Create from a predefined template, automatically produce correctly numbered front/back faces and preserve the template version. |
| BIN-02 | P0 | Rename, duplicate, archive and delete binders. Duplicate creates independent placement and design state; deletion requires confirmation. |
| BIN-03 | P0 | Insert, remove and reorder leaves, with both faces moving together. Detect content before deleting populated leaves. |
| BIN-04 | P0 | Maintain current face, zoom, placement and design context when changing viewing modes. |
| BIN-05 | P0 | Save edits automatically, indicate saving/saved/error, retry safely and preserve local unsaved changes on transient connection failures. |
| BIN-06 | P0 | Reject invalid pocket indexes, access violations and conflicting edits. Surface a recovery option if another browser tab changed the same binder. |
| BIN-07 | P1 | Duplicate a face or composition and move selected cards between faces. Prevent silent overwrites. |

### 6.2 Catalog and placement

| ID | Priority | Requirement / acceptance criteria |
|---|---|---|
| CAT-01 | P0 | Search Pokémon cards by name, set and collector number. Display distinct printings when provider data permits. |
| CAT-02 | P0 | Upload JPEG/PNG/WebP images, crop to card bounds, set display name, game and optional set/number. Allow editing and deletion where references permit. |
| CAT-03 | P0 | Place one chosen card or artwork insert in a pocket, preserve empty positions, and offer move/swap/cancel for occupied targets. |
| CAT-04 | P0 | Multiple placements of the same catalog card are allowed. Duplicating a placement must not imply verified ownership or possession of multiple copies. |
| CAT-05 | P0 | Render stored catalog metadata and image fallback if the provider temporarily fails. Show missing artwork clearly. |
| CAT-06 | P1 | Filter by language, set, rarity or card type when the provider has those fields. |

**Catalog provider recommendation:** evaluate TCGdex first for multilingual physical Pokémon data [8], including English, Spanish and Latin American Spanish. Use an adapter and run a representative query/coverage/latency test including modern full arts, older cards, alternate printings and Japanese cards. Investigate commercial terms, attribution, storage, cache rules and permission to display images or send them to an AI provider. Use user photos for generation when catalog image rights are uncertain.

Do not build on the legacy Pokémon TCG API without a migration strategy. Its own documentation announces deprecation and a March 1, 2027 end date for existing keys [9]. Scrydex is a candidate to evaluate if coverage or usage conditions require an alternative.

### 6.3 2D binder editor

- Show a flat face or two-face spread with numbered pockets, physical gaps, card fronts and artwork thumbnails.
- Drag a searched card onto a slot, drag existing content between slots, and choose what should happen if the target is occupied.
- Provide a keyboard-friendly select-card-then-select-pocket interaction where the card list is beside the binder, plus move, swap and replace actions on every screen.
- Provide a select-pocket-then-select-card interaction that continues with the next empty pocket, so that a page is filled without leaving the card list. Never choose a pocket with artwork automatically.
- On phones, show one face at a time in the order of the real binder, turn it with a swipe or a button, and show the card list in a sheet over the page.
- Support navigation, page thumbnails, zoom and fit-to-view.
- Undo/redo arrangement and studio commands within the current editing session. Persist committed state, not a requirement to maintain infinite undo history.
- Display artwork groups so moving a single panel cannot silently break the intended alignment. Moving an entire group validates destinations; breaking the group requires confirmation.
- Offer the same functional editing operations without WebGL.

### 6.4 Interactive 3D binder

| ID | Priority | Requirement / acceptance criteria |
|---|---|---|
| 3D-01 | P0 | Display a binder cover, spine, current spread and cards at their correct physical relative positions. |
| 3D-02 | P0 | Open/close the binder and turn pages forward/backward using a button, swipe or drag. The active faces after animation match logical navigation state. |
| 3D-03 | P0 | Animate flexible page bending with a spine constraint and attached pocket/card surfaces; prevent cards visibly sliding away from the page. |
| 3D-04 | P0 | Provide zoom, orbit and reset camera; clamp camera to useful bounds and avoid accidental page turns. |
| 3D-05 | P0 | Select pockets by raycasting and show selection/highlight, card detail and an insert/remove action. Drag-and-drop a card with target preview and commit only on valid release. |
| 3D-06 | P0 | Model transparent pocket reflections, visible seams and approximate card thickness. Toploader cards use rigid protector visuals. |
| 3D-07 | P0 | Handle touch gestures, reduced motion, unavailable WebGL and context loss. Always provide an accessible 2D version. |
| 3D-08 | P1 | Animate a card sliding into the correct opening direction and refit camera on view changes. |
| 3D-09 | P1 | Add polished template-specific visual details and configurable performance settings. |

Implementation strategy:
- React Three Fiber with Three.js manages scene lifecycle. Drei utilities may assist camera controls, lighting and geometry.
- Fabricate original meshes or use appropriately licensed GLTF models for covers. Build parameterized page, seam and protector meshes from template dimensions.
- Begin with a subdivided page and spine-to-edge bend function driven by a progress scalar. Use the same deformation mapping for pocket surfaces and card transforms; cards stay approximately rigid while their positions/orientations follow the page. Test collision and face reversal.
- Stable logical face IDs determine textures; the renderer is a projection of shared state. Turning a page never rewrites card assignments.
- Raycast to a stable slot identifier. Gesture state distinguishes page turn, orbit, pinch, drag and tap. Disable orbit while dragging a card and provide a cancel path.
- Render only visible/nearby leaves and represent the rest as a simplified stack. Preload a small number of neighboring page textures, reuse materials and dispose abandoned GPU resources.
- Start with bounded environment lighting and a subtle transparent sleeve reflection. Reserve complex transmission and expensive effects for higher-quality settings.

## 7. Creative Studio

The Studio is a page-face design tool backed by an editable document. It uses a flat artboard for precision and the binder viewer for physical preview. Both view layers read the same placement state.

### 7.1 Design flow

1. Select one or more empty pockets or choose a specific placement to surround. Show numeric pocket labels.
2. Upload an image, use an existing project asset or import a generated master.
3. Select an artwork region across consecutive or arbitrary pockets within one face.
4. Move, scale, rotate and crop the image on the continuous artboard. Optionally add other layers.
5. Preview the composition across pockets, with seams and actual card reference positions.
6. Check print size, resolution and selected outputs.
7. Confirm the design to populate artwork slots and export individual inserts.

Occupied card pockets stay protected from regular art export unless the user explicitly selects an overlay workflow. Multi-face spanning and printing official card images are excluded from the launch scope.

### 7.2 Editor requirements

| ID | Priority | Requirement / acceptance criteria |
|---|---|---|
| ART-01 | P0 | Select adjacent horizontal/vertical pairs or larger regions and place one image across them. Output one correctly cropped file per chosen pocket. |
| ART-02 | P0 | Allow multi-image layers, text layers and solid background fills with explicit z-order. |
| ART-03 | P0 | Support position, scale, proportional resizing, rotation, opacity and rectangular or pocket-based clipping masks. |
| ART-04 | P0 | Provide layer visibility, lock, ordering, duplication, deletion and selection. |
| ART-05 | P0 | Retain original high-resolution uploads, editable transforms and layer settings. Reopening a design must reproduce its approved preview. |
| ART-06 | P0 | Provide undo/redo, zoom, fit-to-artboard, pocket guides and alignment aids. |
| ART-07 | P0 | Provide continuous and physical-gap-compensated layout previews and ensure the selected mapping is used for export. |
| ART-08 | P0 | Show low-resolution warnings based on effective source PPI per printed region. Block export only for invalid geometry or missing assets. |
| ART-09 | P0 | Preview reserved slots with the actual reference card without baking that card into background print panels. |
| ART-10 | P1 | Add simple shape and freeform mask controls, text styling and reusable user design templates. |

Use a resolution-independent artboard in mm, layer transforms, tracked asset references, blend settings and explicit slot clips. The editor preview is lower-resolution than print output. Both preview and production renderer use one shared coordinate system and test fixtures.

### 7.3 How image splitting works

For a standard two-pocket horizontal design, the continuous artboard spans 127 × 88.9 mm. At 300 PPI, it becomes 1500 × 1050 px.

| Output | Horizontal master bounds | Dimensions |
|---|---|---|
| Left panel | 0–750 px (exclusive end) | 750 × 1050 px |
| Right panel | 750–1500 px (exclusive end) | 750 × 1050 px |

If gap compensation is enabled, the source crop windows correspond to the actual pocket positions in the master. Artwork intersecting the physical gap is omitted from printed strips. The preview displays the same gap and crop windows. This makes a landscape appear continuous when small portions are covered by the seams.

For nonrectangular selections, render the bounding composition once and crop only the selected pockets. Do not export holes, unselected pockets or reserved cards.

Use the formula pixels = round(mm × target PPI / 25.4). Compute both sides of each crop from physical coordinates with a consistent rounding convention to avoid cumulative drift. Record the exact intended PDF physical size separately from raster rounding.

## 8. Extended Art Wizard

BinderCraft converts the saved Pokémon TCG binder art system into UI, immutable configuration and a versioned generation workflow. The existing prompt is an important source of product rules [10].

### 8.1 Wizard steps

| Step | Input / behavior |
|---|---|
| 1. Card reference | Choose a placed card or upload a photograph. Preview crop, optionally run visual analysis. |
| 2. Composition region | Select the chosen face or eligible pocket region; default to its template grid. |
| 3. Anchor pocket | Numbered slot selector with recommendation based on subject placement and environmental flow. Never change the actual card pocket implicitly. |
| 4. Integration mode | Original Card, Extended Art or Hybrid. Show visual explanation and applicable options. |
| 5. Direction | Faithful environmental extension, Enhanced extension, or Creative interpretation. |
| 6. Review | Show reference, grid, reserved/export slots, style, sizes, estimated credit charge, output formats and provider-processing notice. |
| 7. Generate or export prompt | On explicit confirmation, optionally initiate an integrated job or download/copy the structured prompt for external tools. |
| 8. Master review | Preview reference overlay, inspect seams and validate generated content. Accept, refine, retry or import a replacement master. |
| 9. Apply and print | On approval, place insert panels into the selected pockets and export verified outputs. |

Selections persist between steps. Users can navigate back to modify any choice. Changing the configuration invalidates the previous generated result as the active master while preserving it as a revision. Switching to external prompt export is available without purchase or generation credits.

### 8.2 Mode behavior

| Mode | Result | Protected card position |
|---|---|---|
| A — Original Card / Extended Background | One original environmental master surrounding the physical card. Match general palette, lighting and depth. Exclude characters, character silhouettes, card elements and logos. | Reference visible only in preview; never output this slot as a background insert. |
| B — Extended Art | Separate original digital overlay and surrounding composition, using environment or a visually expanded frame concept. Options cover artwork overflow, full background and expanded illustration window from the saved prompt. | Existing card remains physically unchanged. Separate optional overlay output after preview. |
| C — Hybrid / Standard Card Overlay | Preserve selected visible existing elements through masks and create new environmental art in surrounding space. | Card illustration, title, HP, text, symbols or original frame can be selected for preservation; preserve actual visible areas via masks rather than recreating those details. |

Do not generate counterfeit card faces or reproduce official logos, invented stats or an exact copy of existing card artwork. Mask preservation should use openings or transparent areas where practical, allowing the real collectible to remain visible. Standard card overlay is a creative framing effect, without presenting the result as an official full-art printing. Clearly label artwork layers and print files as independent decorative inserts.

### 8.3 AI generation requirements

- Card analysis identifies the main subject, format, environment, colors, light, perspective and areas that can be extended. Show the editable recommendation even if analysis is inconclusive.
- The prompt builder consumes validated configuration, a versioned mode-specific template and explicit coordinates for anchor and exportable regions.
- For Mode A, the card is the only source of the main character. The job generates environmental scenery only, in one continuous master composition. The reserved pocket is excluded from final panel output; mask it in the final composition before cropping. Automated validation checks other regions for duplicated subjects, silhouettes, card frames and text.
- Use reference-enabled generation or masking when supported. Provider-generated images may have limited native aspect ratios/resolution; use a deterministic fit/crop plan with preview, no distorted stretch. Report effective PPI and any upscaling.
- Never generate each panel independently. All cut panels share a single approved master and transform.
- Offer master regeneration, aesthetic feedback and manual import. Automated image checks are probabilistic; require user review before export and show failures.
- Keep source reference, prompt version, safe metadata, master revision, generation provider/model identifier, job ID, and status. Do not store hidden model reasoning.
- Warn about provider processing before submitting a reference; avoid transmitting unrelated card collection data.
- Provide progress, cancellation when possible, retry status and a clear outcome. Protect against duplicate charges on repeated submissions and callbacks.

### 8.4 Generation lifecycle

```mermaid
flowchart TD
 A["Draft configuration"] --> B["Review and confirm"]
 B --> C{"Generation method"}
 C -->|External| D["Export prompt and import master"]
 C -->|Integrated| E["Reserve credits and enqueue"]
 E --> F["Analyze and generate master"]
 F --> G{"Result delivered?"}
 G -->|No| H["Release reservation or reconcile"]
 G -->|Yes| I["Validate result"]
 I -->|Unusable integrated result| H
 D --> I
 I -->|Needs refinement| J["Edit or retry"]
 J --> B
 I -->|Pass| K["User approves master"]
 K --> L["Apply and export"]
```

Job states: queued, running, succeeded, failed, canceled, and reconciliation-required. Review status belongs to the master revision, separate from execution status. Failed quality validation does not automatically initiate unlimited paid attempts; use bounded internal retry rules and disclose credit policy at confirmation.

## 9. Print production and exports

### 9.1 Supported outputs

- Individual full-quality PNG inserts with 300 PPI metadata where possible, named by page, face, row and column.
- One print-ready PDF for A4 or US Letter with crop marks, optional bleed, page labels outside artwork, and a calibration line.
- ZIP bundle containing the approved master, inserts, numbered pocket map, assembly preview, and optional art-only overlay and PDF.
- Editable source stays in BinderCraft. Prompt export includes machine-readable coordinates and human-readable configuration, so a compatible externally generated master can be brought back into the Studio.

Printing the catalog card photograph or the preview with the card superimposed is outside the insert export flow. Assembly preview is clearly labeled as reference-only.

### 9.2 Production rules

- Render the approved composition once at calculated target resolution, then crop selected slot windows. No independent resizing of panels after crop.
- Preserve original aspect ratio and offer explicit fit options.
- Use RGB/sRGB for launch and explain that display/printer color may vary.
- Distinguish trim from bleed. Zero bleed is default; optional validated bleed adds artwork outside the exact trim box, which remains unchanged. Avoid overlapping neighboring panels on the print sheet.
- Pack PDFs with sufficient trim/crop-mark spacing and printable margins. Add additional sheets as needed; do not reduce the trim dimensions to fit.
- Use exact physical dimensions in PDF points, independent of image metadata. PDF should instruct users to print at actual size/100%, disable fit-to-page, and measure the calibration line before cutting.
- List template name/version, print profile, unit measurements and all exported slot indexes.
- Check that all expected files exist and that pixel dimensions, crop mapping, PDF dimensions, naming and ZIP content match the request.
- Require a valid, approved master for extended-art projects; regular user-uploaded designs proceed after export review.

Quality gate: Print standard, premium and toploader test panels on real printers, verify with a ruler (target actual trim error no greater than 0.5 mm under correct printer settings), cut and insert into physical binders. Compare physical fit and continuity against preview; mark untested profiles unavailable. Printer scaling and accurate trimming remain user-dependent.

## 10. Privacy and sharing

- Every binder and uploaded asset is private by default.
- Owner can create an unguessable read-only sharing link scoped to a single binder. Activation previews what will be visible, including uploaded and generated art.
- Visitors can navigate 2D/3D views without an account. They cannot edit, export originals, access billing records, inspect other binders or obtain private signed asset URLs.
- Revocation stops the link and subsequent requests for its assets; use short-lived, share-scoped asset URLs. Existing screenshots/downloads by viewers cannot be recalled.
- Shared view reflects latest published state. Uncommitted drafts are excluded. Owner can pause sharing and rotate credentials as needed.
- Public routes default to no search-engine indexing. Include abuse reporting and a path for rights-related takedown review before public sharing launches.
- Deleting a binder revokes its shares and schedules eligible assets for cleanup. Account deletion initiates a documented retention/deletion policy.

## 11. Monetization and credit campaigns

Pricing, allowances and currency amounts are intentionally open until AI cost and beta retention data are available. Proposed packaging:

| Feature | Free | Pro |
|---|---|---|
| Binders and cloud storage | Limited | Higher configurable allowances |
| 2D and 3D binder view | Included | Included |
| Basic image slicing and PNG export | Included | Included |
| Layers and print-ready PDF/ZIP | Limited allowance or selected advanced tools | Higher allowances / full studio |
| Prompt export | Included | Included |
| AI generation | Credits from promotions or purchase | Monthly allocation and optional top-ups |
| Read-only sharing | Limited | Higher configurable allowances |

Keep the primary binder-to-print experience usable on Free, including a basic two-pocket split. No forced AI purchase to export user-uploaded images. Test packaging before selecting exact limits. Consider a grace period and read-only access/export of existing work after a subscription downgrade; never silently delete user projects because their plan changes.

### 11.1 Generation credit rules
- Credits are integer units of application usage. A configurable price table defines the charge based on generation job type and provider/settings.
- Show estimated fixed credit charge and current balance before confirmation. Reserve credits in a transactional operation when accepting the job.
- Capture reserved credits when a master passes required automated checks and is available for user review. User aesthetic approval is a separate gate before print export. Release the reservation if generation fails without a usable result or is canceled before execution; reconcile ambiguous provider outcomes. A new user-requested attempt can be charged after a fresh confirmation. Provider costs for refunded failures must be tracked.
- Maintain a ledger of grants, purchases, reservations, captures, releases, expirations and adjustments. Use unique idempotency keys; balance is derived from postings or transactionally cached.
- Define allocation order and expiration for each grant class. Proposed: earliest-expiring promotional/subscription credits first. Purchased credits require separately defined purchase terms.
- Integrate a hosted checkout provider such as Stripe. Verify webhook signatures, record unique upstream event IDs, and reconcile entitlement changes from provider events. Never trust client-side payment success.

### 11.2 Early-user promotional codes

An admin can create campaigns with a human-readable custom code (e.g., BINDERCRAFT-EARLY), credit amount, optional start date, optional expiration date/time, optional maximum number of distinct users, optional grant expiration, activation status and eligibility criteria. Codes are normalized consistently and not published automatically.

Campaign limits are independent and configurable. An admin can set either limit or both. When both are set, whichever is reached first closes the campaign to new redemptions. For launch, each authenticated account can redeem a given campaign only once.

| Campaign example | validUntil | maxDistinctUsers | Result |
|---|---|---:|---|
| Time-limited promotion | January 31, 2027, at 23:59 UTC | None | Eligible users may redeem once each until expiration |
| Early-user code | None | 10 | Only the first 10 distinct eligible accounts receive credits |
| Limited launch promotion | January 31, 2027, at 23:59 UTC | 10 | Closes at expiration or after the 10th distinct user, whichever comes first |

The numbers and dates above are illustrative, not production campaign settings. Store expiration instants in UTC and display them in the admin's local time zone. A campaign is redeemable only while active, started (if a start date is set), strictly before its expiration (if set), and below its distinct-user cap (if set). Show a live remaining-use count when capped, e.g., 7 of 10 redeemed, 3 available. Campaign expiration limits future redemptions; the separate grant expiration controls when awarded credits expire.

Redemption flow:
1. Authenticated user enters a code in the Credits screen.
2. Server checks code, activation, campaign window, user eligibility, remaining distinct-user capacity and previous redemption by that account.
3. In one database transaction, lock the campaign row, recheck time eligibility and capacity, insert one unique (campaignId, userId) redemption record, write the corresponding credit ledger grant, and commit. A failed transaction consumes no capacity. An idempotent retry returns the existing result without a duplicate grant or additional counted use, even after the campaign closes.
4. Update the user's balance and transaction history immediately. Count only committed distinct account redemptions toward the campaign cap.
5. Return clear errors for expired, disabled, exhausted or previously redeemed codes, without exposing other users' information.

Admin audit includes code creation, changes, distinct-user redemption count, remaining capacity (if capped), total granted credits, expiration and deactivation. Existing grants survive campaign closure under their original terms. Prevent lowering a cap below the number of already committed redemptions. Apply per-account/IP rate limits and monitoring to reduce guessing and abuse. Account-level uniqueness is enforced; one human creating multiple accounts remains a potential abuse risk.

Acceptance criteria:
- A date-only campaign stops accepting new redemptions exactly at its configured UTC expiration.
- A cap-only campaign with maxDistinctUsers = 10 accepts the first ten distinct eligible accounts and rejects the eleventh.
- A campaign with both limits stops accepting new redemptions as soon as either limit is reached.
- The same account cannot obtain credits twice through the same campaign, and duplicate requests never consume extra uses.
- Concurrent requests for the final available redemption yield exactly one successful new grant; other requests cannot exceed the cap.
- Expiration, exhaustion or deactivation never removes already granted credits; grant expiration follows its own rule.

## 12. Technical architecture

### 12.1 Proposed stack

| Layer | Recommendation | Purpose |
|---|---|---|
| Web | React + TypeScript, Next.js | App routing, public pages, authenticated editor shell |
| 3D | Three.js, React Three Fiber, Drei | Declarative scene, binder animation and controls |
| 2D canvas | Konva / react-konva | Interactive layers, transforms and selection |
| Client state | Zustand | Editor commands, selection, transient scene state |
| Server state | TanStack Query | Catalog, binder persistence, jobs and data fetching |
| Backend | Node.js + Fastify + TypeScript | REST API, validation, business rules |
| Validation | Zod or equivalent shared schemas | Consistent client/server boundaries |
| Data | PostgreSQL + Prisma | Relational ownership, placements, campaigns and accounting |
| Jobs | Redis + BullMQ | AI generation and high-resolution print work |
| Raster production | Sharp + a vetted SVG/text rendering path | Reliable compositing, transformations and crops |
| PDF | PDF generation library such as pdf-lib | Exact-size PDF layout and crop marks |
| Assets | Private S3-compatible object storage (e.g. R2) | Original images, previews, masters and export bundles |
| Auth | Managed identity provider or established auth library | Secure sessions, recovery and optional SSO |
| Billing | Hosted checkout and verified webhooks | Subscriptions and credit top-ups |
| Tooling | pnpm, Turborepo, ESLint, Vitest, Playwright | Shared packages, validation and tests |

Node.js is the recommended backend for launch. Shared TypeScript types, transforms and coordinate calculations reduce duplicate logic. Native image libraries and separate worker processes isolate CPU-heavy exports. Go is a reasonable future option for an isolated high-volume service if profiling justifies a second language. There is no requirement to run both backends.

Use stable compatible versions selected during implementation spikes. These are architecture recommendations; provider availability, pricing, and compatibility are not guaranteed by this document.

### 12.2 System topology

```mermaid
flowchart TD
 W["React web app"] --> API["Fastify API"]
 API --> DB["PostgreSQL"]
 API --> OBJ["Private object storage"]
 API --> Q["Redis job queue"]
 API --> CAT["Catalog adapter"]
 Q --> WORK["Workers"]
 WORK --> OBJ
 WORK --> DB
 WORK --> AI["AI provider adapter"]
 PAY["Billing provider"] --> API
```

The browser renders lightweight 2D/3D previews and builds edit commands. The API authorizes and stores canonical data. Workers read approved immutable design revisions, perform expensive processing, and write output manifests. The backend issues scoped signed upload/download URLs. Neither catalog API secrets nor AI provider credentials reach the browser.

### 12.3 Monorepo proposal

```text
bindercraft/
  apps/
    web/                 # Next.js UI and client-rendered editors
    api/                 # Fastify routes, authorization, application modules
    worker/              # Generation, export, cleanup and catalog sync jobs
  packages/
    domain/              # Entities and invariants
    contracts/           # API schemas and generated/shared TS types
    geometry/            # mm-to-pixel/3D transforms, masks, crop windows
    renderer/            # 3D components, materials, animations
    editor/              # Shared layer model, commands, undo/redo
    print/               # Raster and PDF export logic, manifests
    ai/                  # Prompt templates and provider adapters
    catalog/             # Normalized catalog provider adapters
    ui/                  # Tokens and reusable accessible components
    db/                  # Prisma schema and migrations
    config/              # Environment, lint, TS and build config
  infra/
  docs/
    PRD.md
    adr/
```

Use application modules in a modular monolith until independent deployment is justified. API and worker can scale separately. Keep the geometry package free of UI dependencies. Version the design document, print profiles, templates and prompts to reproduce prior results. Avoid importing server-only code into WebGL bundles.

## 13. Data model

### 13.1 Core entities

| Entity | Key fields and responsibilities |
|---|---|
| User | id, authIdentity, locale, createdAt |
| Game | id, code, name, default card size/profile |
| CatalogCard | id, gameId, provider, providerCardId, name, set, collectorNumber, language, variant metadata, image reference |
| UserCard | id, userId, catalogCardId?, photoAssetId?, displayName, optional game and metadata; personal card reference independent of placement |
| BinderTemplateVersion | id, templateKey, version, geometry, capacity, profile references, verification status |
| PrintProfileVersion | id, dimensions in mm, clearance, bleed choices, verification metadata |
| Binder | id, userId, templateVersionId, name, coverColor, coverCardId?, hasCoverTitle, revision, archivedAt |
| BinderLeaf | id, binderId, sortOrder |
| PageFace | id, leafId, side (front/back), revision |
| PocketPlacement | id, pageFaceId, row, column, type, userCardId? or artworkPanelId? |
| Asset | id, ownerId, objectKey, MIME type, size, pixelDimensions, checksum, lifecycle |
| Design | id, ownerId, binderId, pageFaceId, label, draftRevisionId?, appliedRevisionId? |
| DesignRevision | id, designId, version, schemaVersion, config, approvedAt?, masterAssetId? |
| DesignLayer | Included in versioned design JSON initially: id, kind, assetId/text, transform, mask, opacity, visible, locked, zIndex |
| ArtworkPanel | id, designRevisionId, row, column, cropDefinition, optional rendered preview asset |
| GenerationJob | id, userId, designRevisionId, configHash, promptVersion, provider, status, reservationId, idempotencyKey, timestamps |
| ExportJob | id, userId, designRevisionId, output options, status, manifest, expiry |
| ShareLink | id, binderId, tokenHash, createdAt, revokedAt, publishedRevision or current applied revision |
| Subscription | userId, providerCustomerId, providerSubscriptionId, plan/status, periodEnd |
| CreditLedgerEntry | id, userId, grant/reservation/capture/release/expiration type, amount, linkage, idempotencyKey |
| CreditCampaign | id, normalizedCode (unique), grantAmount, validFrom? (UTC), validUntil? (UTC exclusive), maxDistinctUsers? (positive integer), grantExpiresAt?, eligibility constraints, active |
| CreditRedemption | id, campaignId, userId, redemptionKey, ledgerEntryId, createdAt; unique (campaignId, userId) |

Database constraints:
- Unique (pageFaceId, row, column) for occupied placements; empty pockets may be implicit.
- Foreign keys enforce valid leaf/face lineage. Ownership authorization traverses binder and asset ownership.
- Placement type requires exactly one reference. A design may overlay a card only via a separate overlay relation in the design revision; its placement remains a card.
- Unique external catalog identity scoped to game and provider. Track provider language/variant identifiers where necessary.
- Unique template key + version, immutable after publication.
- Unique campaign normalized code and unique (campaignId, userId) redemption constraint; count committed rows under a campaign row lock and enforce date and optional distinct-user cap in the same transaction.
- Unique job and financial event idempotency keys within owner/event scope.

A future InventoryItem can associate a UserCard with quantity, condition, variant, language, acquisition and optional physical location. Placements already reference UserCard, so the inventory model can be introduced with a migration. Current records do not establish the number of cards owned.

### 13.2 Relationships

```mermaid
erDiagram
 USER ||--o{ BINDER : owns
 BINDER_TEMPLATE_VERSION ||--o{ BINDER : defines
 BINDER ||--o{ BINDER_LEAF : contains
 BINDER_LEAF ||--|{ PAGE_FACE : contains
 PAGE_FACE ||--o{ POCKET_PLACEMENT : contains
 USER ||--o{ USER_CARD : owns
 CATALOG_CARD o|--o{ USER_CARD : references
 USER_CARD o|--o{ POCKET_PLACEMENT : occupies
 PAGE_FACE ||--o{ DESIGN : hosts
 DESIGN ||--o{ DESIGN_REVISION : versions
 DESIGN_REVISION ||--o{ ARTWORK_PANEL : defines
 ARTWORK_PANEL o|--o{ POCKET_PLACEMENT : fills
```

Front/back cardinality in implementation is exactly one face of each side per leaf, with a uniqueness constraint on leafId + side and both faces created atomically.

## 14. API design

REST endpoints use JSON, authenticated owner context and versioned schemas. List operations are paginated. Edits use a revision or conditional update token. Operations with atomic placement, financial or export effects use idempotency keys.

| Method | Route | Action |
|---|---|---|
| GET | /v1/templates | Published template and profile discovery |
| GET/POST | /v1/binders | List/create |
| GET/PATCH/DELETE | /v1/binders/:id | Fetch, update, delete |
| POST | /v1/binders/:id/duplicate | Copy editable binder |
| POST | /v1/binders/:id/leaves | Add leaf |
| PATCH/DELETE | /v1/binders/:id/leaves/:leafId | Move or remove leaf |
| PUT | /v1/binders/:id/placements | Atomic batch move/swap/place/remove commands |
| GET | /v1/catalog/cards | Search normalized catalog |
| POST | /v1/assets/uploads | Request scoped upload URL |
| POST | /v1/assets/:id/complete | Validate completed upload |
| GET/POST | /v1/user-cards | List/create personal card references |
| PATCH/DELETE | /v1/user-cards/:id | Edit/delete personal card references (check dependent placements) |
| GET/POST | /v1/designs | List/create |
| GET/PATCH | /v1/designs/:id | Fetch/edit draft |
| POST | /v1/designs/:id/revisions | Save immutable revision |
| POST | /v1/designs/:id/analysis | Analyze reference image |
| POST | /v1/designs/:id/prompt | Build external prompt |
| POST | /v1/designs/:id/generations | Confirm config, reserve credits, enqueue generation |
| GET | /v1/generations/:id | Poll job status |
| POST | /v1/generations/:id/cancel | Request cancellation |
| POST | /v1/designs/:id/approve | Approve master revision |
| POST | /v1/designs/:id/apply | Place artwork panels atomically |
| POST | /v1/designs/:id/exports | Create print/export job |
| GET | /v1/exports/:id | Get status and scoped output URLs |
| POST | /v1/binders/:id/share | Publish share |
| DELETE | /v1/binders/:id/share | Revoke |
| GET | /v1/shared/:token | Read-only public projection |
| GET | /v1/me/credits | Balance and ledger history |
| POST | /v1/me/credits/redeem | Redeem promo code |
| POST | /v1/billing/checkout | Start hosted checkout |
| POST | /v1/webhooks/billing | Verify and reconcile provider event |
| GET/POST | /v1/admin/credit-campaigns | List/create campaigns |
| PATCH | /v1/admin/credit-campaigns/:id | Edit or deactivate campaign |

The generation and export POSTs return accepted job IDs (HTTP 202). Use polling initially, with bounded exponential backoff; server-sent events are an optional improvement. Return 409 on conflicting revisions, 422 on invalid geometry/configuration, 429 for throttling and explicit machine-readable quota/credit failures. Do not expose internal exception traces.

## 15. Non-functional requirements

Targets are proposed starting acceptance thresholds. Benchmark named baseline devices and representative network conditions in Phase 0; revise thresholds explicitly using measured evidence.

| Area | Target / test |
|---|---|
| API | p95 under 500 ms for typical authenticated binder read/write excluding external calls and jobs |
| Catalog | Initial cached search p95 under 1 s; graceful provider outage |
| 3D | Aim for 60 FPS desktop and at least 30 FPS representative midrange mobile during page turns; reducing quality permissible |
| Memory | Stable rendering across repeated page turns in a 20-leaf binder; no unbounded GPU texture growth |
| Startup | 2D editor usable before lazy 3D bundle and textures finish loading |
| Print | Correct expected pixel/physical sizes, reserve exclusion, deterministic crop and manifest |
| Accessibility | Keyboard-operable 2D alternative, focus management, labeled controls, appropriate contrast, reduced motion; target WCAG 2.2 AA for core flows |
| Reliability | 99.5% initial monthly service availability target, independently measure external AI/catalog failures |
| Data safety | Automated backups and restore rehearsal; proposed RPO 24h, RTO 4h for initial production |
| Browser coverage | Current stable Chrome, Firefox, Safari, Edge; iOS/Android mobile; explicit browser/device test matrix |
| Internationalization | All UI strings externalized. English initial UI assumption; Spanish localization planned early. Catalog language independent from UI language. |

### 15.1 Security and content handling

- Enforce server-side resource ownership and admin roles on every applicable operation.
- Secure session cookies and CSRF protection where relevant. Rate-limit account, catalog, code redemption, upload and generation endpoints.
- Validate uploads by inspecting actual file content, format, dimensions and size. Set explicit pixel/byte limits against decompression bombs; strip EXIF and location data from processed derivatives. Store original uploads privately if retained.
- Reject untrusted SVG and arbitrary remote URL fetching at launch. Sanitize user text and use vetted font assets.
- Use short-lived signed URLs, server-generated object keys, per-user quotas and a cleanup lifecycle for incomplete uploads.
- Manage credentials in a secret store; keep AI provider and payment secrets in server/worker environment.
- Establish user consent and retention/deletion terms for image processing, sharing and backups. Obtain licensing/usage review for catalog data/images, templates, fonts and AI provider outputs before commercial launch.
- Track moderation of shared content and generation requests. Reject unsupported requests with a clear alternative.
- Separate operations/admin access from normal user access and audit privileged actions.

### 15.2 Observability and operations

Structured logs and tracing use request, owner-safe, job and design revision identifiers. Never log secrets, share tokens, raw photos or sensitive billing details. Capture queue age, attempts, worker memory, export time, AI latency/provider cost, generation failure categories, credit reconciliation and HTTP errors. Alerts cover stuck queues, high error rates, payment mismatch and excessive spend. Use provider timeouts, bounded retries and circuit breaking for third-party outages.

## 16. Testing strategy

- Unit tests: template indexing, front/back navigation, transforms, crop rounding, gap compensation, reservation rules, campaign date-only, cap-only and combined limits, quotas and ledger invariants.
- Integration tests: authorized reads and signed URL scopes, atomic moves/swaps, populated leaf deletion, revision conflicts, duplicate job requests, multiple simultaneous redemptions including a race for the final available campaign slot, duplicate redemption by the same account, expiration boundary, failed/canceled AI reservations, duplicate billing webhooks and data cleanup.
- Visual tests: screenshot fixtures for 2×2, 3×2 and 3×3 art; checkerboard split to confirm alignment; representative page bending, page reversal and top loading.
- Golden image tests: same master, same transforms, same crops; transparent and opaque masks; reserved anchor always excluded; rotate/scale/text alignment within defined raster tolerance.
- PDF tests: inspect physical media/trim coordinates, crop marks, margins and calibration line; verify Letter and A4 outputs and ZIP manifest.
- End-to-end tests: create binder, search card, upload photo, drag/swap, page turn, edit art, export and reopen, redeem promo code, generate/approve/apply master, share and revoke.
- Performance tests: repeated 20-leaf browsing, zoom, 3D/2D switch, mobile thermal/memory behavior, concurrent high-resolution exports and queue load.
- Physical acceptance: print, measure, cut and assemble all supported print profiles.
- AI evaluation set: human-reviewed examples of standard and full-art cards, varied anchor positions, environmental styles and mask modes. Measure anchor exclusion, absence of extra subjects, composition quality, cost and regeneration frequency.

## 17. Delivery roadmap

The roadmap is gated by working outcomes rather than calendar commitments. A production-ready release depends on the outcome of the technical experiments, external provider evaluation and print validation.

| Phase | Deliverables | Exit condition |
|---|---|---|
| 0 — Feasibility | 3D page-bend prototype; catalog/rights assessment; exact-size 2-pocket PNG/PDF and physical print tests; AI mask/master test; template measurements | Prototypes prove coordinate mapping, render feasibility and an export that physically fits; provider choices documented |
| 1 — Foundation / private alpha | Account, database, private binders, standard 9/6/4 templates, card search and uploads, 2D editing, persistence, basic split and PNG/PDF export | Create/organize a binder and print two aligned inserts from one image |
| 2 — Interactive beta | 3D open/close, page turns, pocket targeting and drag/drop; premium and toploader presets after validation; full layered Studio; read-only sharing | Complete design in 2D, view/manipulate same binder in 3D, print and share reliably on desktop/mobile |
| 3 — Creator beta / commercial launch | External prompt wizard, integrated AI modes, approval and print pipeline; plans, top-ups, credit ledger, early user promo campaigns, admin and operational controls | Valid approved generation ends in accurate print export; charges and promotional redemption are reliable; public feature and security gates passed |
| 4 — Growth | Inventory tracking option B, better catalog filters, additional games, template library, enhanced materials, localization, performance refinement | Prioritized by usage, customer feedback and cost |

External prompt builder can ship as early as Phase 1 if useful. Integrated AI and paid launch depend on credit accounting and provider checks. Full artistic overlay features open only after masks and output quality pass their specific tests.

### 17.1 First engineering backlog

| Epic | Initial work | Dependencies |
|---|---|---|
| Foundation | Workspace, CI, environment config, auth, schema and seed templates | None |
| Geometry | Define template version schema, pocket rects and print math; create test grids | Foundation |
| Print spike | Compose one reference image across two slots, print PNG/PDF and measure | Geometry |
| 3D spike | Build one spread, add flexible page curve, raycast stable pocket IDs, validate mobile | Geometry |
| Catalog | Normalize provider data, rights review, search/metadata cache, upload adapter | Foundation |
| Binder CRUD | Template choice, faces, placements, revisions, page navigation | Foundation, Geometry |
| Editor | Layer state, image transforms, selections, shared crop preview and export | Geometry, uploads, print spike |
| 3D binder | Scene integration, page navigation, insertion and fallback interactions | 3D spike, Binder CRUD |
| Art wizard | Config schema, reserved positions, prompt builder, import and acceptance | Editor, geometry |
| AI jobs | Provider adapter, queue, validation, approval, error/cost tracking | Art wizard, credit reservations |
| Billing/credits | Ledger, campaign administration, redemption, payment reconciliation, quotas | Foundation |
| Release | Privacy, sharing, accessibility, observability, physical and AI acceptance | Relevant feature epics |

## 18. Success metrics

North-star metric: **weekly active collectors who save a meaningful binder arrangement or apply a design** (exclude passive views and repeated autosave events). Measure creative adoption as a complementary metric.

| Measure | Definition |
|---|---|
| Activation | New accounts with a binder and at least one placement within 24h |
| Binder engagement | Active editors, meaningful placements and return rate at 7/30 days |
| Creative activation | Users who create a two-pocket-or-larger design and export at least one insert |
| 3D engagement | Users who browse or interact in 3D after creating a binder; track fallback rate |
| Print quality | Percentage of export jobs succeeding and sampled reports of correct physical fit |
| AI quality | Delivered masters approved per completed generation; regeneration and failure rates |
| Unit economics | Provider/worker/storage cost per successful generation and export, gross margin by plan |
| Commercial adoption | Trial-to-paid conversion, cancellations, paid retention and top-ups |
| Campaign effectiveness | Unique redeemers, activation after redemption, cost and attributable conversion |
| Sharing | Active share links and legitimate shared binder views |

Instrumentation uses product events with minimal metadata; omit image contents, prompts, card photos and secrets. Establish pilot baselines before setting adoption/conversion targets.

## 19. Risks, trade-offs and unresolved choices

| Risk / decision | Mitigation or resolution gate |
|---|---|
| 3D performance on mobile, page deformation quality | Early spike, progressive texture loading, simplified stack, 2D parity |
| Transparent pocket sorting and z-fighting | Test material depth/sorting across page bends; use restrained reflection shaders |
| Print mismatch due to pocket formats and printer scaling | Separate geometry/profile, physical size PDF, calibration guide and verified hardware tests |
| AI duplicates the character or produces an unusable composition | Environment-only prompt, protected anchor, master review, bounded retries and manual import |
| Preview/export diverge in font or crop | Shared transform code, bundled fonts, golden raster and physical print tests |
| Catalog incomplete, deprecated or unavailable | Adapter, coverage tests, cached metadata and manual upload |
| AI cost uncertainty | Fixed preflight credit quote, usage budgets, ledger, retries policy and beta cost measurement |
| Credit abuse, repeated payment events | Transactional ledger, concurrency tests, idempotency and rate limits |
| Sharing exposes private imagery | Private defaults, scoped link and assets, revocation, share previews |
| Rights and trademarks | Verify brand name and usage rights, use original UI/models and decorative artwork, establish complaint process |
| Overbuilding before validating collector interest | Ship 2D arrangement and print early; track creative activation before expanding |
| Pricing/limits and launch locale | Determine after pilot; English-first UI and free basic exports are proposed assumptions |
| Identity, AI, billing and catalog vendors | Select through Phase 0 tests; no API keys, pricing or provider contract chosen |
| Page templates and overlay materials | Validate manufacturer measurements, print profiles and overlay materials before release |

## 20. Launch checklist

- All P0 requirements for the launch phase completed with reproducible acceptance tests.
- Documented template versions and successful physical fit tests for every available print profile.
- Catalog coverage/terms and visual asset rights reviewed, attribution in place.
- 2D and 3D consistency verified across tested mobile and desktop devices.
- Layer-editing and master render/crop parity confirmed with visual tests.
- Extended art reserved position and overlay limitations verified, user approval gate enforced.
- Export PDF dimensions, PNG metadata, ZIP content and preview labels verified.
- Account deletion, private asset access, share revocation and backup restore tested.
- Promo campaign date-only, distinct-user-cap-only and combined expiration, once-per-account redemption, final-slot concurrency, credit failure recovery and billing replay verified.
- AI consent, generation costs, retry limits, monitoring and incident procedures in place.
- Support channel, privacy/usage documentation and accessibility test completed.
- Pilot analytics established and name clearance decision documented.

## 21. References and validation notes

Public pages consulted December 21, 2026; feature and API availability may change.

1. [TCG.gg — Digital Binders](https://www.tcg.gg/digital-binders)
2. [TCGHeart — Digital binders](https://www.tcgheart.com/features/binders)
3. [Pictessa — Binder layout builder](https://pictessa.art/)
4. [Ollie Page Creations — Binder Studio](https://olliepagecreations.com/binder)
5. [Vault X — 4-Pocket Exo-Tec Toploader Compatible Zip Binder](https://us.vaultx.com/collections/lorcana-binders-more/products/4-pocket-exo-tec-toploader-compatible-binder)
6. [Vault X — 9-Pocket Exo-Tec Zip Binder SV1](https://us.vaultx.com/collections/zip-binders/products/9-pocket-exo-tec-zip-binder-sv1)
7. [Vault X — 12-Pocket Exo-Tec Zip Binder SV9](https://us.vaultx.com/products/12-pocket-exo-tec-zip-binder-sv9)
8. [TCGdex — Multilingual Pokémon TCG API](https://tcgdex.dev/)
9. [Pokémon TCG API — Search cards and deprecation notice](https://docs.pokemontcg.io/api-reference/cards/search-cards/)
10. User's saved artwork-system prompt, pokemon_tcg_binder_art_system_v2.txt. BinderCraft adapts its background-only mode, integration choices, protected anchor, master validation, cropping and 300 PPI export rules. [Reference file](https://chatgpt.com/library?file_id=libfile_3bdbfa323fb481919e08888bcf06a153&account_id=personal).

## 22. Decision summary

BinderCraft begins as a binder layout and print tool with a strong creative workflow, and grows into a polished 3D and AI-enabled SaaS. Build the reusable geometry and placement model first. Every interface — flat editing, physical simulation, AI generation and printing — shares that model. This is essential for creating coordinated art that looks right on screen and in an actual binder.

