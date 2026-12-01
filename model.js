export const FIXED_GAP = 24;

export const defaults = Object.freeze({
  count: 8,
  width: 861,
  overflow: "carousel",
  alignment: "left",
  distribution: "gap",
  gapMin: FIXED_GAP,
  gapMax: 64,
  imageMax: 150,
  sizeMode: "fixed",
  size: 150,
  min: 75,
  max: 150,
  ratio: "16 / 9"
});

export function cardBasis(config) {
  return config.sizeMode === "fixed"
    ? `${config.size}px`
    : `min(100cqw, clamp(${config.min}px, 24cqw, ${config.max}px))`;
}

// The widest an image may grow when Distribute scales images.
export function imageCap(config) {
  return config.sizeMode === "scalable" ? config.max : config.imageMax;
}

// Distribute shares a row's free space (beyond base widths and minimum gaps):
//   gap   - gaps grow up to the maximum gap; images keep their base width.
//   scale - images grow up to their cap; gaps stay at the minimum.
//   both  - half the free space goes to images (capped), the rest to gaps.
// Every image in a row gets the same width, so a short last row matches the
// rows above it. Images per row is derived from base widths and minimum gaps;
// 1px of slack prevents sub-pixel rounding from forcing an extra wrap.
// Alignment only applies to wrapping rows; a carousel is always left-aligned
// with the standard gap.
export const effectiveAlignment = (config) => config.overflow === "wrap" ? config.alignment : "left";
export const isDistributed = (config) => effectiveAlignment(config).startsWith("distribute");

// How a row's leftover space is placed. Distributed rows fill the width, so
// this mostly affects the short last row (and rows whose growth is capped).
const JUSTIFY = {
  left: "flex-start",
  center: "safe center",
  distribute: "flex-start",
  "distribute-center": "safe center",
  "distribute-all": "space-between"
};

function distributeStyles(config) {
  if (!isDistributed(config)) return { "--item": "var(--base)", gap: `${FIXED_GAP}px` };
  const styles = { "--gap-min": `${config.gapMin}px`, "--gap-max": `${config.gapMax}px`, "--image-max": `max(var(--base), ${imageCap(config)}px)` };
  if (config.overflow === "wrap") {
    styles["--per-row"] = "max(1, round(down, (100cqw + var(--gap-min)) / (var(--base) + var(--gap-min)), 1))";
    styles["--in-row"] = `min(${config.count}, var(--per-row))`;
  } else {
    styles["--in-row"] = `${config.count}`;
  }
  styles["--free"] = "max(0px, 100cqw - var(--in-row) * var(--base) - (var(--in-row) - 1) * var(--gap-min) - 1px)";
  const imageShare = { gap: 0, scale: 1, both: 0.5 }[config.distribution];
  styles["--item"] = imageShare
    ? `min(var(--image-max), var(--base) + var(--free) * ${imageShare} / var(--in-row))`
    : "var(--base)";
  styles["column-gap"] = config.distribution === "scale"
    ? "var(--gap-min)"
    : "clamp(var(--gap-min), (100cqw - var(--in-row) * var(--item) - 1px) / max(1, var(--in-row) - 1), var(--gap-max))";
  styles["row-gap"] = "var(--gap-min)";
  return styles;
}

export function trackStyles(config) {
  return {
    "--base": cardBasis(config),
    display: "flex",
    "flex-wrap": config.overflow === "wrap" ? "wrap" : "nowrap",
    "justify-content": JUSTIFY[effectiveAlignment(config)],
    "align-items": "center",
    ...distributeStyles(config),
    "overflow-x": config.overflow === "carousel" ? "auto" : "visible",
    "scroll-snap-type": config.overflow === "carousel" ? "x proximity" : "none"
  };
}

// Images are never resized at the source: width comes from the flex basis.
// A ratio frame fits each logo inside a same-sized box, centered, without
// cropping; "original" lets height follow each image's intrinsic ratio.
export function itemStyles(config) {
  const styles = {
    display: "block",
    flex: "0 0 var(--item)",
    "min-width": "0",
    height: "auto",
    "scroll-snap-align": "start"
  };
  if (config.ratio !== "original") {
    styles["aspect-ratio"] = config.ratio;
    styles["object-fit"] = "contain";
  }
  return styles;
}
