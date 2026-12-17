const nav = document.querySelector("nav");
const toggle = nav.querySelector(".toggle");
const about = nav.querySelector("details");

function closeMenu() {
  about.open = false;
  toggle.setAttribute("aria-expanded", "false");
}

toggle.addEventListener("click", () => {
  if (toggle.getAttribute("aria-expanded") === "true") {
    closeMenu();
  } else {
    toggle.setAttribute("aria-expanded", "true");
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  if (about.open) {
    about.open = false;
    about.querySelector("summary").focus();
  } else if (toggle.getAttribute("aria-expanded") === "true") {
    closeMenu();
    toggle.focus();
  }
});

document.addEventListener("click", (event) => {
  if (!nav.contains(event.target) || event.target.closest("a")) closeMenu();
});
document.addEventListener("focusin", (event) => {
  if (!nav.contains(event.target)) closeMenu();
  else if (!about.contains(event.target)) about.open = false;
});
window.matchMedia("(max-width: 880px)").addEventListener("change", closeMenu);

// Preserve inbound parameters on internal pages, including deep links.
if (location.search) {
  document.querySelectorAll("a[href]").forEach((link) => {
    const path = link.getAttribute("href");
    if (/^[\w-]+\.html(#.*)?$/.test(path)) link.search = location.search;
  });
}
