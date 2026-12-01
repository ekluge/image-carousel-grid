import { FIXED_GAP, defaults, isDistributed, itemStyles, trackStyles } from "./model.js";

const images = [
  ["grubhub.png", "Grubhub"],
  ["gamestop.png", "GameStop"],
  ["logo-3.png", "Macy's"],
  ["logo-4.png", "Lowe's"],
  ["google-play.png", "Google Play"],
  ["logo-6.png", "Nordstrom"],
  ["logo-7.png", "lululemon"],
  ["logo-8.png", "Delta"]
];
const $ = (id) => document.getElementById(id);
const form = $("controls");
const track = $("track");
const parent = $("example");
let config = { ...defaults };
let renderedCount = 0;
let lastLayout = "";
let announcementTimer;
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

function measure() {
  $("navigation").hidden = config.overflow !== "carousel";
  $("previous").disabled = track.scrollLeft < 1;
  $("next").disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 1;
}

function render() {
  config.imageMax = Math.max(config.imageMax, config.size);
  for (const key of ["count", "gapMin", "gapMax", "imageMax", "size", "min", "max"]) {
    $(key).value = config[key];
    $(`${key}-value`).textContent = `${config[key]}${key === "count" ? "" : " px"}`;
  }
  $("gapMin").max = config.gapMax;
  $("gapMax").min = config.gapMin;
  $("min").max = config.max;
  $("max").min = config.min;
  $("fixed-sizing").hidden = config.sizeMode !== "fixed";
  $("scalable-sizing").hidden = config.sizeMode !== "scalable";
  const distributing = isDistributed(config);
  const wrapping = config.overflow === "wrap";
  $("alignment-control").hidden = !wrapping;
  $("alignment-hint").hidden = !wrapping;
  const growsGap = config.distribution !== "scale";
  const growsImages = config.distribution !== "gap";
  $("spacing").hidden = !distributing;
  $("gap-max-control").hidden = !growsGap;
  $("image-max-control").hidden = !growsImages || config.sizeMode === "scalable";
  $("imageMax").min = config.size;
  const imageLimit = config.sizeMode === "scalable" ? `the maximum width (${config.max}px)` : `${Math.max(config.size, config.imageMax)}px`;
  $("alignment-hint").textContent = !distributing
    ? `Images keep a ${FIXED_GAP}px gap. Alignment is visible when a row has room to spare.`
    : {
        gap: `Gaps grow from ${config.gapMin}px up to ${config.gapMax}px to fill each row.`,
        scale: `Images grow up to ${imageLimit} to fill each row; gaps stay ${config.gapMin}px.`,
        both: `Free space is split between images (up to ${imageLimit}) and gaps (${config.gapMin}-${config.gapMax}px).`
      }[config.distribution] + {
        distribute: " The last row keeps that spacing, aligned left.",
        "distribute-center": " The last row keeps that spacing, centered.",
        "distribute-all": " The last row is spread across the full width too."
      }[config.alignment];
  $("size-hint").textContent = config.ratio === "original"
    ? "Height follows each image's own proportions."
    : `Each image sits in a ${config.ratio.replace(/ /g, "")} box, scaled to fit without cropping.`;
  parent.style.width = `${config.width}px`;
  parent.style.maxWidth = "100%";
  parent.style.marginInline = "0 auto";
  const gripper = $("gripper");
  gripper.setAttribute("aria-valuenow", config.width);
  gripper.setAttribute("aria-valuetext", `${config.width} px`);
  parent.style.containerType = "inline-size";
  track.removeAttribute("style");
  for (const [property, value] of Object.entries(trackStyles(config))) {
    track.style.setProperty(property, value);
  }
  track.style.paddingBlock = "4px 16px";

  if (renderedCount !== config.count) {
    const fragment = document.createDocumentFragment();
    for (let i = 0; i < config.count; i++) {
      const [src, alt] = images[i % images.length];
      const image = document.createElement("img");
      image.src = `/images/${src}`;
      image.alt = alt;
      image.draggable = false;
      fragment.append(image);
    }
    track.replaceChildren(fragment);
    renderedCount = config.count;
  }
  for (const image of track.children) {
    image.removeAttribute("style");
    for (const [property, value] of Object.entries(itemStyles(config))) {
      image.style.setProperty(property, value);
    }
  }
  const layoutKey = JSON.stringify(config);
  if (lastLayout !== layoutKey) track.scrollLeft = 0;
  lastLayout = layoutKey;
  track.setAttribute("aria-label", `Example ${config.count}-image ${config.overflow === "wrap" ? "grid" : "carousel"}`);
  requestAnimationFrame(measure);
}

form.addEventListener("submit", (event) => event.preventDefault());
form.addEventListener("input", (event) => {
  const input = event.target;
  config[input.name] = input.type === "range" ? Number(input.value) : input.value;
  render();
  clearTimeout(announcementTimer);
  announcementTimer = setTimeout(() => {
    $("announcement").textContent = `Preview updated: ${config.count} images, ${config.overflow === "wrap" ? "grid" : "carousel"}, ${config.ratio === "original" ? "original" : config.ratio} ratio.`;
  }, 350);
});

const layoutToggle = $("layout-toggle");
function applyControlsLayout(top) {
  document.body.classList.toggle("controls-top", top);
  layoutToggle.setAttribute("aria-pressed", String(top));
  const label = top ? "Show controls beside the example" : "Show controls above the example";
  layoutToggle.setAttribute("aria-label", label);
  layoutToggle.title = label;
  try { localStorage.setItem("image-carousel-grid:controls", top ? "top" : "side"); } catch {}
  requestAnimationFrame(measure);
}
layoutToggle.addEventListener("click", () => applyControlsLayout(!document.body.classList.contains("controls-top")));
try { applyControlsLayout(localStorage.getItem("image-carousel-grid:controls") === "top"); } catch { applyControlsLayout(false); }

$("reset").addEventListener("click", () => {
  config = { ...defaults };
  form.reset();
  render();
  $("announcement").textContent = "All parameters reset to their defaults.";
});
for (const [id, direction] of [["previous", -1], ["next", 1]]) {
  $(id).addEventListener("click", () => {
    const cards = [...track.children];
    const step = cards.length > 1
      ? cards[1].offsetLeft - cards[0].offsetLeft
      : cards[0].getBoundingClientRect().width + FIXED_GAP;
    track.scrollBy({ left: direction * step, behavior: reducedMotion.matches ? "instant" : "smooth" });
  });
}
const PARENT_MIN = 320;
const PARENT_MAX = 1600;
function setWidth(value) {
  const stage = $("stage");
  const styles = getComputedStyle(stage);
  const room = stage.clientWidth - parseFloat(styles.paddingLeft) - parseFloat(styles.paddingRight);
  const max = Math.min(PARENT_MAX, Math.floor(room));
  config.width = Math.round(Math.max(PARENT_MIN, Math.min(max, value)));
  render();
}
const gripper = $("gripper");
gripper.addEventListener("pointerdown", (event) => {
  event.preventDefault();
  gripper.setPointerCapture(event.pointerId);
  const startX = event.clientX;
  const startWidth = parent.getBoundingClientRect().width;
  gripper.classList.add("dragging");
  document.body.classList.add("resizing");
  const move = (e) => setWidth(startWidth + e.clientX - startX);
  const end = () => {
    gripper.classList.remove("dragging");
    document.body.classList.remove("resizing");
    gripper.removeEventListener("pointermove", move);
    gripper.removeEventListener("pointerup", end);
    gripper.removeEventListener("pointercancel", end);
  };
  gripper.addEventListener("pointermove", move);
  gripper.addEventListener("pointerup", end);
  gripper.addEventListener("pointercancel", end);
});
gripper.addEventListener("keydown", (event) => {
  const step = event.shiftKey ? 50 : 10;
  const current = Math.round(parent.getBoundingClientRect().width);
  const next = { ArrowLeft: current - step, ArrowRight: current + step, Home: PARENT_MIN, End: PARENT_MAX }[event.key];
  if (next === undefined) return;
  event.preventDefault();
  setWidth(next);
});
track.addEventListener("scroll", measure, { passive: true });
track.addEventListener("error", (event) => {
  if (event.target instanceof HTMLImageElement) {
    const message = `Unable to load image: ${event.target.alt}.`;
    console.error(message, event.target.src);
    $("announcement").textContent = message;
  }
}, true);
new ResizeObserver(measure).observe(parent);
render();
