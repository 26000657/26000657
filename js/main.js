// JavaScript nền tảng. Chỉ thêm hành vi khi thực sự cần.
document.documentElement.classList.add("js-enabled");

const TIMEOUT_MS = 5000;

// Thay nội dung dự phòng bằng partial, chỉ khi tải và kiểm tra thành công.
async function loadPartial(host) {
  const { partial, root = "" } = host.dataset;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(`${root}partials/${partial}.html?v=A11.1`, { signal: controller.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const tpl = document.createElement("template");
    tpl.innerHTML = await res.text();
    const required = partial === "header" ? [".brand", "nav a"] : ["p"];
    if (!required.every((sel) => tpl.content.querySelector(sel)))
      throw new Error("Nội dung không hợp lệ");
    tpl.content.querySelectorAll("a[href]").forEach((a) => {
      const href = a.getAttribute("href");
      if (!/^([a-z][a-z0-9+.-]*:|#|\/)/i.test(href)) a.setAttribute("href", root + href);
    });
    if (host.contains(document.activeElement)) return;
    host.replaceChildren(tpl.content);
    markCurrent();
  } catch (err) {
    console.warn(`Giữ ${partial} dự phòng:`, err.message);
  } finally {
    clearTimeout(timer);
  }
}

function markCurrent() {
  const page = location.pathname.split("/").pop();
  const key =
    page === "summary.html"
      ? "summary.html"
      : page === "projects.html" || page.startsWith("task-")
        ? "projects.html"
        : page === "about.html" ? "about.html" : "index.html";
  document.querySelectorAll("header nav a").forEach((a) => {
    if (a.pathname.endsWith("/" + key))
      a.setAttribute("aria-current", page.startsWith("task-") ? "true" : "page");
  });
}

async function checkPdf(box) {
  const actions = box.querySelector(".pdf-actions"),
    status = box.querySelector(".pdf-status");
  if (location.protocol === "file:" || !window.AbortController) return;
  const controller = new AbortController(),
    timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  actions.hidden = true;
  status.textContent = "Đang kiểm tra PDF…";
  try {
    const res = await fetch(box.dataset.pdf, { method: "HEAD", signal: controller.signal });
    if (res.status === 404 || res.status === 410) {
      status.textContent = "Chưa có file PDF.";
      return;
    }
    if (!res.ok) throw new Error();
    const type = (res.headers.get("Content-Type") || "").split(";")[0].trim().toLowerCase();
    if (type !== "application/pdf") {
      status.textContent = "Máy chủ chưa trả về đúng định dạng PDF.";
      return;
    }
    actions.hidden = false;
    status.hidden = true;
  } catch {
    status.textContent = "Chưa xác nhận được tệp. Bạn có thể thử mở trực tiếp.";
    actions.hidden = false;
  } finally {
    clearTimeout(timer);
  }
}
markCurrent();
if (location.protocol !== "file:" && window.AbortController)
  document.querySelectorAll("[data-partial]").forEach(loadPartial);
document.querySelectorAll(".pdf-box").forEach(checkPdf);

// Dùng lại các đề mục HTML có sẵn để menu luôn khớp với báo cáo.
function setupReportMenu() {
  const toc = document.querySelector(".report .toc");
  if (!toc || !window.HTMLDialogElement || !HTMLDialogElement.prototype.showModal) return;

  const sections = [...toc.querySelectorAll('a[href^="#"]')]
    .map(link => ({ link, heading: document.getElementById(link.hash.slice(1)) }))
    .filter(item => item.heading);
  if (!sections.length) return;

  const title = toc.querySelector("summary").textContent;
  const trigger = document.createElement("button");
  trigger.className = "jump-button";
  trigger.title = title;
  trigger.setAttribute("aria-label", title);
  trigger.setAttribute("aria-haspopup", "dialog");
  trigger.setAttribute("aria-controls", "report-menu");
  trigger.innerHTML = `<svg aria-hidden="true" viewBox="0 0 24 18" width="23" height="18"
    fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
    <path d="M2 3h1m5 0h14M2 9h1m5 0h14M2 15h1m5 0h14"/></svg>Mục lục`;

  const panel = document.createElement("dialog");
  panel.id = "report-menu";
  panel.setAttribute("aria-labelledby", "jump-title");
  panel.innerHTML = `<div class="jump-head"><strong id="jump-title"></strong>
    <button type="button" aria-label="Đóng mục lục" autofocus>×</button></div>
    <div class="jump-links"></div>`;
  panel.querySelector("strong").textContent = title;
  const list = panel.querySelector(".jump-links");
  const items = sections.map(({ link, heading }) => {
    const item = link.cloneNode(true);
    heading.tabIndex = -1;
    item.addEventListener("click", event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      panel.close();
      heading.focus({ preventScroll: true });
    });
    list.append(item);
    return item;
  });
  trigger.onclick = () => {
    let active = -1;
    sections.forEach(({heading}, i) => {
      if (heading.getBoundingClientRect().top <= window.innerHeight * 0.32) active = i;
      items[i].removeAttribute("aria-current");
    });
    if (active >= 0) items[active].setAttribute("aria-current", "location");
    panel.showModal();
    list.scrollTop = 0;
    if (active >= 0) items[active].scrollIntoView({block:"nearest"});
  };
  panel.querySelector("button").onclick = () => panel.close();
  panel.onclick = event => {
    if (event.target !== panel) return;
    const rect = panel.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) panel.close();
  };
  document.body.append(trigger, panel);
}
setupReportMenu();
