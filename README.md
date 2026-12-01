# Image carousel/grid

A standalone, dependency-free interactive guide to building image carousels
and grids.

**Live page:** https://ekluge.github.io/image-carousel-grid/

## Run

Requires Node.js 20 or newer. No installation step is needed.

```sh
npm run dev
```

Open http://localhost:3005. To use another port: `PORT=3010 npm run dev`.

## Explore

- Use the toggle at the right of the page title to place the Configure panel
  beside the example or above it (sections then sit in columns). The choice is
  remembered in this browser.
- Choose 1-24 images. The eight supplied logos repeat after the eighth image.
- The parent starts at 861px. Resize it (320-1600px, capped to the available
  space) by dragging the gripper on the preview box's right edge; arrow keys
  also work when the gripper is focused (hold Shift for 50px steps).
- Switch between a horizontally scrollable carousel and a grid of wrapping rows.
- In grid mode, align rows like paragraph text (carousels are always
  left-aligned with a 24px gap, so these controls are hidden). Use five icon tabs: align left, align
  center, distribute with the last row left, distribute with the last row
  centered, or distribute all rows (the last row is spread edge to edge too).
  Left and center use a fixed 24px gap. The distribute options fill each row's
  free space using one of three methods:
  - Flex gap: gaps grow from an adjustable minimum (24px by default) up to an
    adjustable maximum gap.
  - Image scale: images grow (gaps stay at the minimum) up to a maximum image width,
    which is its own slider for fixed images, or the Maximum width for
    scalable images.
  - Both: half the free space grows the images, the rest grows the gaps.
  Every image in a row shares one width, so a short last row matches the rows
  above. Space left once the limits are reached is placed by the chosen
  alignment.
- Logos have no borders or captions. By default each fits a 16:9 box without
  cropping and is centered in its row; "Original" lets height follow the
  image's own proportions.
- Previous/next arrows appear beside the "Featured gift cards" title only in
  carousel mode.
- Keep image widths fixed, or scale to 24% of the parent within minimum/maximum
  widths. On narrow screens a scalable image cannot exceed the parent.
- Images are used exactly as uploaded. Frame them at 1:1, 4:3, or 16:9
  (the default) using `aspect-ratio` with `object-fit: contain` (no cropping or
  stretching), or choose "Original" to keep each image's own ratio.
The preview uses native scrolling with optional previous/next buttons.
All images are local copies of the user-supplied assets.

## Validate

```sh
npm test
```

Layout configuration lives in [model.js](./model.js).
