// Enhance the static pages without intercepting navigation or hiding content.
(() => {
  const motion = matchMedia("(prefers-reduced-motion: no-preference)");
  const mouse = matchMedia("(hover: hover) and (pointer: fine)");
  const desktop = matchMedia("(min-width: 881px)");
  const links = document.getElementById("links");
  const line = document.createElement("span");
  line.className = "nav-line";
  line.setAttribute("aria-hidden", "true");

  function positionLine() {
    if (!motion.matches || !desktop.matches) return;
    const item =
      links.querySelector(":scope > a:focus-visible, details:has(:focus-visible) summary") ||
      links.querySelector(":scope > a:hover, details:hover summary") ||
      links.querySelector(":scope > [aria-current], .current summary");
    line.style.opacity = item ? "1" : "0";
    if (!item) return;
    const bounds = item.getBoundingClientRect();
    line.style.width = bounds.width + "px";
    line.style.transform = "translateX(" + (bounds.left - links.getBoundingClientRect().left) + "px)";
  }
  function syncLine() {
    if (!motion.matches || !desktop.matches) {
      line.remove();
      return;
    }
    positionLine();
    links.append(line);
  }
  syncLine();
  desktop.addEventListener("change", syncLine);
  motion.addEventListener("change", syncLine);
  for (const event of ["pointerover", "pointerleave", "focusin", "focusout"]) {
    links.addEventListener(event, () => requestAnimationFrame(positionLine));
  }
  window.addEventListener("resize", positionLine);
  document.fonts.ready.then(positionLine);

  // Limit pointer work to the surface under the cursor, once per frame.
  for (const surface of document.querySelectorAll(".hero, .intro, .card, .ct-promo")) {
    let frame;
    const network = surface.matches(".hero, .intro");
    const style = surface.style;
    surface.addEventListener("pointermove", (event) => {
      if (!motion.matches || !mouse.matches || event.pointerType === "touch") return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const rect = surface.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        style.setProperty("--light-x", x + "px");
        style.setProperty("--light-y", y + "px");
        if (network) {
          style.setProperty("--shift-x", (x / rect.width - 0.5) * 28 + "px");
          style.setProperty("--shift-y", (y / rect.height - 0.5) * 18 + "px");
        }
      });
    });
    surface.addEventListener("pointerleave", () => {
      cancelAnimationFrame(frame);
      style.removeProperty("--shift-x");
      style.removeProperty("--shift-y");
    });
  }

  // Animate each section only as it first enters from below the fold.
  if (motion.matches && "IntersectionObserver" in window) {
    const reveal = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        reveal.unobserve(entry.target);
        if (
          entry.boundingClientRect.top > 0 &&
          motion.matches &&
          !entry.target.matches(":target, :focus-within")
        ) {
          entry.target.classList.add("reveal");
        }
      }
    });
    const sections = document.querySelectorAll(
      "main > .block:not(#projects, .study), .study > .demo, .diagram, .history article, #projects .row, .projects .card, #projects .ct-promo, main > .jump",
    );
    for (const section of sections) {
      if (section.getBoundingClientRect().top >= innerHeight) reveal.observe(section);
    }
  }
})();
