// theme.js - chuyển chế độ sáng/tối + chọn 1 trong 10 bảng màu (có swatch preview).
// Theme/palette ban đầu được áp dụng INLINE trong <head> để chống chớp màu khi tải trang.

var PALETTES = [
  { id: "1", name: "Xanh dương · be ấm", primary: "#2f6fed", accent: "#c99a4a" },
  { id: "2", name: "Xanh lá · cam đất", primary: "#2f8f5e", accent: "#c9702f" },
  { id: "3", name: "Tím · hồng pastel", primary: "#8a5fd6", accent: "#d6698f" },
  { id: "4", name: "Navy dịu", primary: "#3a6ab8", accent: "#b8862e" },
  { id: "5", name: "Đại dương cyan", primary: "#1a97c4", accent: "#d97652" },
  { id: "6", name: "Hoa anh đào", primary: "#c75b8e", accent: "#c4965a" },
  { id: "7", name: "Lửa ấm", primary: "#cc5e24", accent: "#c44530" },
  { id: "8", name: "Rừng xanh", primary: "#2e8c4f", accent: "#c9a030" },
  { id: "9", name: "Monochrome", primary: "#1f1f1f", accent: "#8c8c8c" },
  { id: "10", name: "Cà phê vintage", primary: "#7a5235", accent: "#b88a3e" }
];

var SUN_SVG = '<svg class="ds-ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>';
var MOON_SVG = '<svg class="ds-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';

function applyPalette(id) {
  var chosen = PALETTES.find(function (p) { return p.id === String(id); }) || PALETTES[8];
  document.documentElement.setAttribute("data-palette", chosen.id);
  localStorage.setItem("palette", chosen.id);

  var sel = document.getElementById("palette-select");
  if (sel && sel.value !== chosen.id) sel.value = chosen.id;

  var triggerLabel = document.getElementById("palette-trigger-label");
  if (triggerLabel) triggerLabel.textContent = chosen.name;

  var swatches = document.getElementById("palette-trigger-swatches");
  if (swatches) {
    swatches.innerHTML =
      '<span style="background:' + chosen.primary + '"></span>' +
      '<span style="background:' + chosen.accent + '"></span>';
  }

  var popover = document.getElementById("palette-popover");
  if (popover) {
    popover.querySelectorAll(".palette-opt").forEach(function (btn) {
      btn.setAttribute("aria-selected", btn.dataset.palette === chosen.id ? "true" : "false");
    });
  }
}

function toggleTheme() {
  var current = document.documentElement.getAttribute("data-theme");
  var next = current === "dark" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", next);
  localStorage.setItem("theme", next);
  updateThemeToggleIcon();
}

function updateThemeToggleIcon() {
  var btn = document.getElementById("theme-toggle");
  if (!btn) return;
  var isDark = document.documentElement.getAttribute("data-theme") === "dark";
  btn.innerHTML = isDark ? SUN_SVG : MOON_SVG;
  btn.setAttribute("aria-label", isDark ? "Chuyển sang giao diện sáng" : "Chuyển sang giao diện tối");
  btn.setAttribute("title", isDark ? "Chế độ sáng" : "Chế độ tối");
}

function initPalettePicker() {
  var picker = document.getElementById("palette-picker");
  var trigger = document.getElementById("palette-trigger");
  var popover = document.getElementById("palette-popover");
  var sel = document.getElementById("palette-select");
  var current = document.documentElement.getAttribute("data-palette") || localStorage.getItem("palette") || "9";

  if (popover) {
    popover.innerHTML = '<div class="palette-popover-title">10 bảng màu</div>' +
      PALETTES.map(function (p) {
        return '<button type="button" class="palette-opt" role="option" data-palette="' + p.id + '" aria-selected="' + (p.id === current ? "true" : "false") + '">' +
          '<span class="palette-swatch-pair" aria-hidden="true">' +
            '<span style="background:' + p.primary + '"></span>' +
            '<span style="background:' + p.accent + '"></span>' +
          '</span>' +
          '<span>' + p.name + '</span>' +
          '<span class="palette-opt-check" aria-hidden="true">✓</span>' +
        '</button>';
      }).join("");

    popover.addEventListener("click", function (e) {
      var opt = e.target.closest(".palette-opt");
      if (!opt) return;
      applyPalette(opt.dataset.palette);
      popover.hidden = true;
      if (trigger) trigger.setAttribute("aria-expanded", "false");
    });
  }

  if (trigger && popover) {
    trigger.addEventListener("click", function (e) {
      e.stopPropagation();
      var open = popover.hidden;
      popover.hidden = !open;
      trigger.setAttribute("aria-expanded", open ? "true" : "false");
    });
    document.addEventListener("click", function (e) {
      if (picker && !picker.contains(e.target)) {
        popover.hidden = true;
        trigger.setAttribute("aria-expanded", "false");
      }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !popover.hidden) {
        popover.hidden = true;
        trigger.setAttribute("aria-expanded", "false");
        trigger.focus();
      }
    });
  }

  if (sel) {
    sel.addEventListener("change", function () { applyPalette(sel.value); });
  }
  applyPalette(current);
}

document.addEventListener("DOMContentLoaded", function () {
  // Giữ sidebar thành viên khi đã đăng nhập (trừ trang làm bài thi)
  var memberSidebar = document.getElementById("member-sidebar");
  if (memberSidebar && !window.location.pathname.endsWith("thi.html")) {
    try {
      var memberSession = JSON.parse(localStorage.getItem("sb_session") || "null");
      var sessionAlive = memberSession && memberSession.user &&
        (!memberSession.expires_at || memberSession.expires_at > Date.now() / 1000);
      if (sessionAlive) {
        var memberMeta = memberSession.user.user_metadata || {};
        var memberDisplayName = memberMeta.username || memberMeta.full_name || memberMeta.name ||
          (memberSession.user.email || "Thành viên").split("@")[0];
        var memberName = document.getElementById("member-name");
        var memberYear = document.getElementById("member-year");
        var memberAvatar = document.getElementById("member-avatar");
        if (memberName) memberName.textContent = memberDisplayName;
        if (memberYear) memberYear.textContent = memberMeta.graduation_year ? "Thi " + memberMeta.graduation_year : "Đang học tập";
        if (memberAvatar) memberAvatar.textContent = memberDisplayName.split(/\s+/).filter(Boolean).slice(-2).map(function (x) { return x[0]; }).join("").toUpperCase();
        memberSidebar.hidden = false;
        memberSidebar.setAttribute("aria-hidden", "false");
        document.documentElement.classList.add("member-mode");
      }
    } catch (e) { /* Session hỏng: giữ giao diện công khai. */ }
  }

  var memberLogout = document.getElementById("member-logout");
  if (memberLogout) memberLogout.addEventListener("click", async function () {
    if (window.supabase && window.supabase.logout) await window.supabase.logout();
    else localStorage.removeItem("sb_session");
    window.location.replace("/tai-khoan.html");
  });

  var btn = document.getElementById("theme-toggle");
  if (btn) btn.addEventListener("click", toggleTheme);
  updateThemeToggleIcon();
  initPalettePicker();

  // Hamburger Menu Toggle (mobile)
  var hamburgerBtn = document.getElementById("hamburger-btn");
  var navLinks = document.querySelector(".top-nav .nav-links");
  if (hamburgerBtn && navLinks) {
    hamburgerBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      var isOpen = navLinks.classList.toggle("open");
      hamburgerBtn.textContent = isOpen ? "✕" : "☰";
      hamburgerBtn.setAttribute("aria-expanded", isOpen ? "true" : "false");
    });
    navLinks.addEventListener("click", function (e) {
      if (e.target.closest(".nav-link")) {
        navLinks.classList.remove("open");
        hamburgerBtn.textContent = "☰";
        hamburgerBtn.setAttribute("aria-expanded", "false");
      }
    });
    document.addEventListener("click", function (e) {
      if (!e.target.closest(".top-nav")) {
        navLinks.classList.remove("open");
        hamburgerBtn.textContent = "☰";
        hamburgerBtn.setAttribute("aria-expanded", "false");
      }
    });
  }
});
