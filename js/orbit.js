const $ = (q) => document.querySelector(q),
  art = $(".art"),
  pause = $("#pause"),
  label = $("#label"),
  hint = label.textContent;

const nodes = [...art.querySelectorAll(".node")];
for (const node of nodes) {
  node.onfocus = node.onpointerenter = () => (label.textContent = node.getAttribute("aria-label"));
  node.onblur = node.onpointerleave = () => (label.textContent = hint);
}
pause.hidden = false;
let manual = matchMedia("(prefers-reduced-motion: reduce)").matches,
  near = false,
  angle = 0.28,
  last = 0;
function refresh() {
  pause.innerHTML =
    '<svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor"><path d="' +
    (manual ? "M3 1L15 8 3 15Z" : "M3 2h3v12H3ZM10 2h3v12h-3Z") +
    '"/></svg>';
  pause.title = manual ? "Tiếp tục quay" : "Dừng quay";
  pause.setAttribute("aria-label", pause.title);
}
pause.onclick = () => {
  manual = !manual;
  refresh();
};
refresh();
art.onpointerenter = (e) => {
  if (e.pointerType !== "touch") near = true;
};
art.onpointerleave = () => (near = false);
let touching = false;
art.onpointerdown = () => (touching = true);
for (const ev of ["pointerup", "pointercancel"]) window.addEventListener(ev, () => (touching = false));
function place() {
  const x = 39.6 * Math.cos(angle),
    y = 27.8 * Math.sin(angle);
  nodes.forEach((n, i) => {
    let u = ((i - 2) * Math.PI) / 3;
    n.style.left = 50 + x * Math.cos(u) - y * Math.sin(u) + "%";
    n.style.top = 50 + x * Math.sin(u) + y * Math.cos(u) + "%";
  });
}
function frame(now) {
  if (now - last > 31) {
    if (
      !manual &&
      !near &&
      !touching &&
      !art.contains(document.activeElement) &&
      art.getBoundingClientRect().bottom > 0
    ) {
      angle += (Math.min(now - last, 60) * Math.PI) / 23000;
      place();
    }
    last = now;
  }
  requestAnimationFrame(frame);
}
place();
requestAnimationFrame(frame);
