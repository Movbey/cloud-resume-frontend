// Measure the actual row positions so opening a skill doesn't move the line off its markers.
(() => {
  const history = document.querySelector(".history");
  const track = history.querySelector(".track");
  const roles = [...history.querySelectorAll("article")];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let frame = 0;
  function draw() {
    frame = 0;
    const start = roles[0].offsetTop + 42;
    const length = roles.at(-1).offsetTop - roles[0].offsetTop;
    const position = innerHeight * 0.58 - history.getBoundingClientRect().top - start;
    const fill = reduced.matches ? length : Math.min(length, Math.max(0, position));
    const visited = roles.map((role) => role.offsetTop - roles[0].offsetTop <= fill);
    track.style.top = start + "px";
    track.style.height = length + "px";
    track.style.setProperty("--fill", fill + "px");
    roles.forEach((role, i) => role.classList.toggle("reached", visited[i]));
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(draw);
  }
  draw();
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
  reduced.addEventListener("change", schedule);
  new ResizeObserver(schedule).observe(history);
})();
