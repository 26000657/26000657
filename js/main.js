// JavaScript nền tảng. Chỉ thêm hành vi khi thực sự cần.
document.documentElement.classList.add("js-enabled");

const TIMEOUT_MS = 5000;

// Thay nội dung dự phòng bằng partial, chỉ khi tải và kiểm tra thành công.
async function loadPartial(host) {
  const { partial, root = "" } = host.dataset;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(`${root}partials/${partial}.html`, { signal: controller.signal });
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
  document.querySelectorAll("header a").forEach((a) => {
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
