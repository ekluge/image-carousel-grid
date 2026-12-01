import test from "node:test";
import assert from "node:assert/strict";
import { FIXED_GAP, defaults, trackStyles, cardBasis, itemStyles, imageCap, isDistributed } from "./model.js";

test("carousel stays on one row and scrolls from the left", () => {
  const styles = trackStyles({ ...defaults, overflow: "carousel" });
  assert.equal(styles["flex-wrap"], "nowrap");
  assert.equal(styles["overflow-x"], "auto");
  assert.equal(styles["justify-content"], "flex-start");
  assert.equal(styles["scroll-snap-type"], "x proximity");
});

test("wrap removes carousel scrolling and keeps centered rows", () => {
  const styles = trackStyles({ ...defaults, overflow: "wrap", alignment: "center" });
  assert.equal(styles["flex-wrap"], "wrap");
  assert.equal(styles["overflow-x"], "visible");
  assert.equal(styles["justify-content"], "safe center");
  assert.equal(styles["scroll-snap-type"], "none");
});

test("left and center use a fixed 24px gap", () => {
  assert.equal(FIXED_GAP, 24);
  assert.equal(trackStyles(defaults).gap, "24px");
  assert.equal(trackStyles({ ...defaults, overflow: "wrap", alignment: "center" }).gap, "24px");
});

test("distribute clamps the gap between the fixed minimum and adjustable maximum", () => {
  const styles = trackStyles({ ...defaults, overflow: "wrap", alignment: "distribute", gapMax: 88 });
  assert.equal(styles.gap, undefined);
  assert.equal(styles["--gap-min"], "24px");
  assert.equal(trackStyles({ ...defaults, overflow: "wrap", alignment: "distribute", gapMin: 8 })["--gap-min"], "8px");
  assert.equal(styles["--gap-max"], "88px");
  assert.match(styles["column-gap"], /clamp\(var\(--gap-min\).+var\(--gap-max\)\)/);
  assert.equal(styles["row-gap"], "var(--gap-min)");
  assert.equal(styles["justify-content"], "flex-start");
});

test("distribute estimates images per row from the wrapping width", () => {
  const wrap = trackStyles({ ...defaults, overflow: "wrap", alignment: "distribute", count: 8 });
  assert.equal(wrap["--in-row"], "min(8, var(--per-row))");
  assert.match(wrap["--per-row"], /round\(down/);
});

test("fixed widths cannot shrink; scalable widths have explicit bounds", () => {
  assert.equal(cardBasis(defaults), "150px");
  assert.equal(cardBasis({ ...defaults, sizeMode: "scalable", min: 100, max: 300 }), "min(100cqw, clamp(100px, 24cqw, 300px))");
  assert.equal(itemStyles(defaults).flex, "0 0 var(--item)");
  assert.equal(itemStyles(defaults).height, "auto");
});

test("original ratio leaves images unframed; a chosen ratio frames without cropping", () => {
  const original = itemStyles({ ...defaults, ratio: "original" });
  assert.equal(original["aspect-ratio"], undefined);
  assert.equal(original["object-fit"], undefined);
  const framed = itemStyles({ ...defaults, ratio: "16 / 9" });
  assert.equal(framed["aspect-ratio"], "16 / 9");
  assert.equal(framed["object-fit"], "contain");
});

test("logos default to a 16:9 fit box and are centered per row", () => {
  assert.equal(defaults.ratio, "16 / 9");
  assert.equal(trackStyles(defaults)["align-items"], "center");
});

test("distribute can grow gaps, images, or both", () => {
  const base = { ...defaults, overflow: "wrap", alignment: "distribute" };
  const gap = trackStyles({ ...base, distribution: "gap" });
  assert.equal(gap["--item"], "var(--base)");
  assert.match(gap["column-gap"], /var\(--gap-max\)/);
  const scale = trackStyles({ ...base, distribution: "scale" });
  assert.match(scale["--item"], /var\(--free\) \* 1 \//);
  assert.equal(scale["column-gap"], "var(--gap-min)");
  const both = trackStyles({ ...base, distribution: "both" });
  assert.match(both["--item"], /var\(--free\) \* 0.5 \//);
  assert.match(both["column-gap"], /var\(--gap-max\)/);
});

test("scaled images are capped by the size mode's maximum", () => {
  assert.equal(imageCap({ ...defaults, imageMax: 300 }), 300);
  assert.equal(imageCap({ ...defaults, sizeMode: "scalable", max: 260 }), 260);
  assert.equal(trackStyles(defaults)["--item"], "var(--base)");
});

test("distributed alignments differ only in how the last row is placed", () => {
  const wrap = { ...defaults, overflow: "wrap" };
  const justify = (alignment) => trackStyles({ ...wrap, alignment })["justify-content"];
  assert.equal(justify("distribute"), "flex-start");
  assert.equal(justify("distribute-center"), "safe center");
  assert.equal(justify("distribute-all"), "space-between");
  for (const alignment of ["distribute", "distribute-center", "distribute-all"]) {
    assert.ok(isDistributed({ overflow: "wrap", alignment }));
    assert.match(trackStyles({ ...wrap, alignment })["column-gap"], /var\(--gap-max\)/);
  }
  assert.ok(!isDistributed({ overflow: "wrap", alignment: "center" }));
});

test("carousels ignore alignment and always use the fixed gap from the left", () => {
  const styles = trackStyles({ ...defaults, overflow: "carousel", alignment: "distribute-center" });
  assert.equal(styles["justify-content"], "flex-start");
  assert.equal(styles.gap, "24px");
  assert.ok(!isDistributed({ overflow: "carousel", alignment: "distribute" }));
});
