# 0005: Interactive 3D viewer

- Status: accepted
- Date: 2026-12-22

## Context

Collectors want to browse a binder as a physical object without a second copy of
its layout.

## Decisions

- React Three Fiber draws the same workspace state as the flat view. The 3D view
  never owns placements or navigation.
- The scene uses millimeters. One root scale converts them to world units.
- Page turns, stacks, hinges and pocket lookup are pure functions in
  `packages/geometry`. One number, the spread position, drives every leaf.
- A page bends along an arc of constant length. Cards and artwork use the same
  mapping, so they bend slightly with the page and cannot slide or intersect it.
- At most four leaves are drawn in detail. The rest are two solid stacks.
- Frames are drawn only while something changes.
- The camera leaves room for a page at the top of its turn. It aims above the center of
  the binder on wide screens, because moving only farther away makes the binder small.
- Dragging a page turns it, dragging the background orbits, and a tap uses the
  existing select-then-place flow. A second finger cancels a turn and zooms.
  While zoomed in, a drag moves the view instead and pages turn with buttons.
  Normal scrolling stays with the page; pinch and buttons zoom.
- A selected card can be dragged to another pocket. See
  `0016-card-details-and-3d-dragging.md`.
- The viewer loads on request. Missing WebGL, a lost context or a scene error
  returns to the flat view with a notice.
- The flat view is the keyboard and screen reader alternative. Reduced motion
  removes turning animations.
- The viewer lives in `apps/web/src/features/viewer` because it reads workspace
  and artwork hooks. Extract `packages/renderer` when a second application needs it.

## Measured

Production build, Chrome, Apple M5, 20 turns of a 10-leaf empty Standard 9 binder:
median frame 16.7 ms, 95th percentile 17.4 ms, one 200 ms frame.

## Repeatable measurement

`/performance` builds a 20-leaf Standard 9 binder in the browser: 360 cards, each with its
own 600 × 825 picture. It exists on preview deployments and where `BENCHMARK_ENABLED=1`,
and answers 404 in production. It needs no account and sends nothing.

1. It turns every page forward and back three times in the flat view, then in 3D.
2. It repeats one 3D pass with the drawing limited to 1.5 pixels for each point, instead
   of 2, to show what that setting would gain.
3. It counts frames only while a page moves: 900 ms of each 3D turn, and the 200 ms slide
   of a phone in the flat view. A wider flat view animates nothing, so only the frames that
   draw the change are counted there.
4. After each 3D pass it reads the live textures and buffers. Memory is stable when no
   later pass uses over 5% more than the first. The flat view draws no graphics objects.
   Its JavaScript heap, and that of 3D, is in the report where the browser offers it, but
   is not judged. Safari offers none.

The report also has the frame rate of each pass, which shows a phone that slows down as it
heats. The reduced pass runs last, when the phone is warmest, so compare it with the last
full pass.

Before the turns, the page reads how many frames the browser hands out while nothing
moves, and shows it before the start. A frame rate near that number is a cap of the
browser, not the cost of the page.

Leaving or rotating the screen marks the run as one to repeat.

Frame rates from an emulated phone or a computer without a graphics card do not count.

A check of the page on 2027-01-01, in a production build, with Chromium emulating a Pixel 7
without a graphics card: 82 textures, 144 MB and 208 buffers after each of the three 3D
passes, with 360 cards. The frame rates of that run are not results.

### iPhone 17 Pro, 2027-01-01

iOS 27.2.1, pixel ratio 3, on the preview deployment: Safari 27.2 (viewport 402 × 754) and
Chrome 159 (viewport 402 × 780). The owner ran every measurement.

| Run                    | Still    | Flat     | 3D       | 3D at 1.5 |
| ---------------------- | -------- | -------- | -------- | --------- |
| Safari, normal mode    | 60.3 FPS | 54.3 FPS | 57.9 FPS | 57.9 FPS  |
| Chrome, normal mode    | not read | 30.1 FPS | 29.6 FPS | 29.6 FPS  |
| Chrome, Low Power Mode | not read | 30.1 FPS | 29.2 FPS | 29.2 FPS  |

- Safari reaches the 30 FPS target in every view. The 95th percentile of a 3D turn is one
  frame at 60 FPS, 17 ms.
- Chrome gave 30 FPS with nothing moving on this phone, read later, and Safari 59.8. The
  Chrome rates are therefore at the cap of the browser, not at the cost of the page.
- Memory was stable. In Safari the three 3D passes ended with 82, 46 and 64 textures
  (144, 119 and 132 MB) and 208 buffers, never above the first pass. In both Chrome runs
  every pass ended with 46 textures, 119 MB and 208 buffers.
- The lower pixel ratio gained nothing, so the application keeps its limit of 2.
- This is a high-end phone.

### Redmi Note 9S, 2027-01-02

Midrange: Snapdragon 720G (Adreno 618), 4 GB, Android 12, Chrome 159, viewport 392 × 788,
pixel ratio 2.75, on the preview deployment. The owner ran the measurement.

| Still    | Flat     | 3D       | 3D at 1.5 |
| -------- | -------- | -------- | --------- |
| 58.9 FPS | 45.4 FPS | 49.3 FPS | 49.7 FPS  |

- The phone reaches the 30 FPS target in every view, so no quality setting is needed.
- Memory was stable: 82 textures, 144 MB and 208 buffers after each of the three 3D passes,
  and a JavaScript heap between 28 and 36 MB.
- Half of the 3D frames and 95% of them took at most 17 ms. The longest took 251 ms.
- The flat view stutters more: its 95th percentile is 67 ms.

## Known gaps

- The cause of the single long frames in 3D, and of the slower frames of the flat view on
  the midrange phone, is not known.
- Why Chrome on the measured iPhone hands out only 30 FPS is not known.
- Firefox and Safari are not tested.
- There are no shadows.
- Cover, ring and leaf thickness are visual estimates.
