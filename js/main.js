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
    if (!required.every((sel) => tpl.content.querySelector(sel))) throw new Error("Nội dung không hợp lệ");
    tpl.content.querySelectorAll("a[href]").forEach((a) => {
      const href = a.getAttribute("href");
      if (!/^([a-z][a-z0-9+.-]*:|#|\/)/i.test(href)) a.setAttribute("href", root + href);
    });
    host.replaceChildren(tpl.content);
  } catch (err) {
    console.warn(`Giữ ${partial} dự phòng:`, err.message);
  } finally {
    clearTimeout(timer);
  }
}

// Chỉ hiện nút PDF khi máy chủ trả về thành công và đúng kiểu PDF.
async function checkPdf(box) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(box.dataset.pdf, { method: "HEAD", signal: controller.signal });
    const type = (res.headers.get("Content-Type") || "").split(";")[0].trim().toLowerCase();
    if (!res.ok || type !== "application/pdf") return;
    box.querySelector(".pdf-actions").hidden = false;
    box.querySelector(".pdf-status").hidden = true;
  } catch {
    box.querySelector(".pdf-status").textContent = "Không kiểm tra được file PDF.";
  } finally {
    clearTimeout(timer);
  }
}

document.querySelectorAll("[data-partial]").forEach(loadPartial);
document.querySelectorAll(".pdf-box").forEach(checkPdf);
