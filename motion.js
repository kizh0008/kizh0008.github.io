const root = document.documentElement;
const motion = document.querySelector(".motion");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const intro = document.querySelector(".intro");
const paper = document.querySelector(".paper");
const face = document.querySelector(".orb");
const sketches = document.querySelectorAll(".sketch");
const feature = document.querySelector(".feature");
const reel = document.querySelector(".reel");
const receipts = document.querySelector(".receipts");
const bio = document.querySelector(".bio");
const footer = document.querySelector("footer");
const closing = footer.querySelector(".closing");
let paused = reduced.matches;
let frame = 0;

const clamp = (value) => Math.max(0, Math.min(1, value));
function updateScroll() {
  frame = 0;
  const height = innerHeight;
  // Measure the stationary wrappers before moving their contents.
  const light = 1 - clamp(scrollY / height);
  const unfold = clamp(
    (feature.getBoundingClientRect().top / height - 0.48) / 0.48,
  );
  const screen = reel.getBoundingClientRect();
  const travel = clamp((height - screen.top) / (height + screen.height));
  const spread = clamp(
    (height - receipts.getBoundingClientRect().top) / (height * 0.53),
  );
  const tilt = clamp((bio.getBoundingClientRect().top / height - 0.34) / 0.62);
  const bottom = footer.getBoundingClientRect().top;
  const curtain = clamp((bottom - 84) / (height * 0.78));

  paper.style.setProperty("--light", paused ? 1 : light);
  feature.style.setProperty("--unfold", paused ? 0 : unfold);
  reel.style.setProperty("--offset", paused ? 0 : travel * 2 - 1);
  receipts.style.setProperty("--spread", paused ? 1 : 1 - (1 - spread) ** 3);
  receipts.style.setProperty(
    "--draw",
    paused ? 1 : clamp((spread - 0.44) / 0.56),
  );
  bio.style.setProperty("--tilt-in", paused ? 0 : tilt);
  closing.style.setProperty(
    "--curtain",
    paused ? "0px" : -curtain * height * 0.68 + "px",
  );
  closing.style.setProperty("--fade", paused ? 1 : 1 - curtain * 0.87);
}
function scheduleScroll() {
  if (!paused && !frame) frame = requestAnimationFrame(updateScroll);
}

// Set up a fresh entrance only when the entire element is below the viewport.
// Scrolling back to earlier sections never hides content above the reader.
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting, boundingClientRect } of entries) {
        target.classList.toggle(
          "incoming",
          !isIntersecting && boundingClientRect.top >= innerHeight,
        );
      }
    },
    { rootMargin: "0px 0px 38px 0px" },
  );
  for (const [index, row] of document
    .querySelectorAll(".skill-list details")
    .entries()) {
    row.style.setProperty("--step", Math.min(index, 4) * 55 + "ms");
  }
  for (const element of document.querySelectorAll(
    ".reveal, .skill-list details",
  )) {
    if (element.getBoundingClientRect().top >= innerHeight)
      element.classList.add("incoming");
    observer.observe(element);
  }
}
function setPaused(value) {
  paused = value;
  root.classList.toggle("paused", value);
  root.classList.toggle("enabled", !value);
  motion.title = value ? "Play motion" : "Pause motion";
  motion.setAttribute("aria-label", motion.title);
  updateScroll();
}
motion.hidden = false;
setPaused(paused);
motion.addEventListener("click", () => setPaused(!paused));
reduced.addEventListener("change", (event) => setPaused(event.matches));
addEventListener("scroll", scheduleScroll, { passive: true });
addEventListener("resize", scheduleScroll);
addEventListener("pageshow", scheduleScroll);
if ("ResizeObserver" in window)
  new ResizeObserver(scheduleScroll).observe(document.body);

intro.addEventListener("pointermove", (event) => {
  if (paused || event.pointerType !== "mouse") return;
  const x = event.clientX / innerWidth - 0.5;
  const y = event.clientY / innerHeight - 0.5;
  face.style.setProperty("--face-x", x * 12 + "px");
  face.style.setProperty("--face-y", y * 10 + "px");
  face.style.setProperty("--face-t", x * 18 + "deg");
  sketches.forEach((sketch, index) => {
    const depth = index === 0 ? -22 : 18;
    sketch.style.setProperty("--sketch-x", x * depth + "px");
    sketch.style.setProperty("--sketch-y", y * depth + "px");
  });
});

const dialog = document.querySelector("dialog");
const content = dialog.querySelector(".dialog-body");
const closeButton = dialog.querySelector(".close");

function openPreview(body, closeLabel) {
  content.replaceChildren(body);
  closeButton.setAttribute("aria-label", closeLabel);
  dialog.showModal();
  dialog.scrollTop = 0;
}

const contactPhoto = document.querySelector(".contact-photo");
contactPhoto.setAttribute("aria-haspopup", "dialog");
contactPhoto.addEventListener("click", (event) => {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  const portrait = document.querySelector("#portrait-template").content;
  openPreview(portrait.cloneNode(true), "Close portrait");
});

for (const card of document.querySelectorAll(".project")) {
  const open = card.querySelector(".open");
  const cover = card.querySelector(".cover");
  const title = card.querySelector("h3").textContent;
  function showDetails() {
    const study = card.querySelector(".study").cloneNode(true);
    study.hidden = false;
    study.querySelector("h2").id = "case-title";
    openPreview(study, "Close project");
  }
  open.hidden = false;
  open.addEventListener("click", showDetails);
  cover.setAttribute("aria-label", "Explore " + title);
  cover.setAttribute("aria-haspopup", "dialog");
  cover.removeAttribute("target");
  cover.addEventListener("click", (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    showDetails();
  });
}
closeButton.addEventListener("click", () => dialog.close());
dialog.addEventListener("click", (event) => {
  if (event.target === dialog) dialog.close();
});

const slider = document.querySelector("#amount");
slider.disabled = false;
document.querySelector(".instruction").hidden = false;
const money = (cents) => "$" + (cents / 100).toFixed(2);
const cashback = (cents) => Math.floor((cents * 3 + 50) / 100);
function showRefund() {
  const purchase = Number(slider.max);
  const refund = slider.valueAsNumber;
  const remaining = purchase - refund;
  const kept = cashback(remaining);
  const reversed = cashback(purchase) - kept;
  slider.setAttribute("aria-valuetext", money(refund) + " CAD");
  document.querySelector("#refund").textContent = money(refund);
  document.querySelector("#net").textContent = money(remaining);
  document.querySelector("#reward").textContent = money(kept);
  document.querySelector(".result").textContent =
    refund === 0
      ? "With no refund, you keep all " + money(kept) + " in cashback."
      : "A " +
        money(refund) +
        " refund reverses " +
        money(reversed) +
        " in cashback.";
}
slider.addEventListener("input", showRefund);
showRefund();

const copyButton = document.querySelector(".copy");
const email = document.querySelector(".address a");
const feedback = document.querySelector(".feedback");
let copyTimer;
copyButton.hidden = false;
copyButton.addEventListener("click", async () => {
  clearTimeout(copyTimer);
  try {
    await navigator.clipboard.writeText(email.textContent);
    copyButton.classList.add("done");
    feedback.textContent = "Email copied";
  } catch {
    const range = document.createRange();
    range.selectNodeContents(email);
    const selection = getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    feedback.textContent = "Email selected. Use Copy to save it.";
  }
  copyTimer = setTimeout(() => {
    copyButton.classList.remove("done");
    feedback.textContent = "";
  }, 3200);
});

// Chrome treats each local file as a separate origin and may ignore download.
if (location.protocol === "file:") {
  const link = document.querySelector("a[download]");
  link.removeAttribute("download");
  link.target = "_blank";
  link.rel = "noopener";
  link.replaceChildren(
    "View résumé ",
    document.querySelector(".hero-cta svg").cloneNode(true),
  );
}
