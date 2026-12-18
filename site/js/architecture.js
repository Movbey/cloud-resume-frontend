// All diagram content comes from local, static project descriptions.
function buildMap(container, model, select) {
  const icons = {
    window: "M3 4h18v16H3zM3 9h18M6 6.5h.1m3 0h.1M9 13l3 2-3 2m5 0h2",
    globe: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM2 12h20M12 2q-10 10 0 20 10-10 0-20Z",
    layers: "M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5",
    shield: "M12 2l9 4v5q0 7-9 11-9-4-9-11V6zM8 12l3 3 5-6",
    bucket: "M3 6Q3 3 12 3T21 6Q21 9 12 9T3 6ZM3 6l2 13q7 4 14 0l2-13M8 13q4 6 8 0",
    gate: "M8 3H3v18h5M16 3h5v18h-5M6 12h12m-4-4 4 4-4 4",
    lambda: "M6 3h5l7 15h3v3h-5l-5-11-5 11H2l7-15H6z",
    database: "M3 6q0-4 9-4t9 4q0 4-9 4T3 6ZM3 6v12q0 4 9 4t9-4V6M3 12q0 4 9 4t9-4",
    pulse: "M2 12h4l3-8 5 16 3-8h5",
    branch:
      "M6 8v8M6 8a3 3 0 1 0 0-6 3 3 0 1 0 0 6ZM6 22a3 3 0 1 0 0-6 3 3 0 1 0 0 6ZM18 10a3 3 0 1 0 0-6 3 3 0 1 0 0 6ZM18 10q0 6-9 8",
    clock: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 6v6l4 2",
    chart: "M4 3v17h17M8 16v-4m5 4V8m5 8V4",
    chip: "M5 5h14v14H5zM9 9h6v6H9zM9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3",
    send: "M2 10l20-8-8 20-3-9zM11 13 22 2",
    mail: "M2 5h20v14H2zM2 5l10 8L22 5",
  };
  const board = container.querySelector(".map-board");
  const ns = "http://www.w3.org/2000/svg";
  const wires = document.createElementNS(ns, "svg");
  wires.setAttribute("aria-hidden", "true");
  board.append(wires);
  const buttons = new Map();
  const tip = document.createElement("div");
  tip.className = "map-tip";
  tip.setAttribute("aria-hidden", "true");
  board.append(tip);
  function showTip(button) {
    tip.textContent = model.services[button.dataset.node].purpose;
    tip.hidden = false;
    const center = button.offsetLeft + button.offsetWidth / 2;
    tip.style.left =
      Math.max(4, Math.min(center - tip.offsetWidth / 2, board.clientWidth - tip.offsetWidth - 4)) + "px";
    tip.style.top =
      (button.offsetTop > tip.offsetHeight + 8
        ? button.offsetTop - tip.offsetHeight - 8
        : button.offsetTop + button.offsetHeight + 8) + "px";
  }
  function hideTip() {
    tip.hidden = true;
  }
  hideTip();
  const ordered = [...model.nodes].sort((a, b) => a[2] - b[2] || a[1] - b[1]);
  for (const [id, col, row] of ordered) {
    const service = model.services[id];
    const button = document.createElement("button");
    button.type = "button";
    button.className = "service " + service.color;
    button.dataset.node = id;
    button.style.setProperty("--col", col + 1);
    button.style.setProperty("--row", row + 1);
    button.setAttribute("aria-description", service.purpose);
    button.innerHTML =
      '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="' +
      icons[service.icon] +
      '"/></svg><span>' +
      service.name +
      "</span>";
    button.addEventListener("pointerenter", (event) => {
      if (event.pointerType !== "touch") showTip(button);
    });
    button.addEventListener("pointerleave", hideTip);
    button.addEventListener("focus", () => {
      if (button.matches(":focus-visible")) showTip(button);
    });
    button.addEventListener("blur", hideTip);
    button.addEventListener("keydown", (event) => {
      if (event.key === "Escape") hideTip();
    });
    button.addEventListener("click", () => {
      hideTip();
      select(id);
    });
    board.append(button);
    buttons.set(id, button);
  }
  // Recalculate the endpoints when the grid folds from four columns to three.
  const routes = model.edges.map(([from, to]) => {
    const line = document.createElementNS(ns, "path");
    const packet = document.createElementNS(ns, "path");
    packet.classList.add("packet");
    packet.setAttribute("pathLength", "100");
    const arrow = document.createElementNS(ns, "path");
    arrow.setAttribute("d", "M-5 -3 0 0 -5 3");
    const group = document.createElementNS(ns, "g");
    group.append(line, arrow, packet);
    wires.append(group);
    return { from, to, group, line, arrow, packet };
  });
  function draw() {
    for (const { from, to, group, line, packet, arrow } of routes) {
      const reverse = group.classList.contains("reverse");
      const a = buttons.get(reverse ? to : from),
        b = buttons.get(reverse ? from : to);
      const x = a.offsetLeft + a.offsetWidth / 2,
        y = a.offsetTop + a.offsetHeight / 2;
      const dx = b.offsetLeft + b.offsetWidth / 2 - x,
        dy = b.offsetTop + b.offsetHeight / 2 - y;
      const distance = Math.hypot(dx, dy);
      if (!distance) continue;
      const edge = (node) =>
        0.5 / Math.max(Math.abs(dx) / node.offsetWidth, Math.abs(dy) / node.offsetHeight);
      const first = edge(a) + 3 / distance,
        last = 1 - edge(b) - 4 / distance;
      const x2 = x + dx * last,
        y2 = y + dy * last;
      const d = "M" + (x + dx * first) + " " + (y + dy * first) + " L" + x2 + " " + y2;
      line.setAttribute("d", d);
      packet.setAttribute("d", d);
      arrow.setAttribute(
        "transform",
        "translate(" + x2 + " " + y2 + ") rotate(" + (Math.atan2(dy, dx) * 180) / Math.PI + ")",
      );
    }
  }
  new ResizeObserver(draw).observe(board);
  const visibility = new IntersectionObserver(
    ([entry]) => {
      board.classList.toggle("flowing", entry.intersectionRatio >= 0.25);
    },
    { threshold: 0.25 },
  );
  visibility.observe(board);
  function highlight(id, journey) {
    buttons.forEach((btn, key) => btn.setAttribute("aria-pressed", String(key === id)));
    for (const { from, to, group } of routes) {
      const forward = journey?.includes(from + ">" + to);
      const reverse = journey?.includes(to + ">" + from);
      group.classList.toggle("lit", journey ? forward || reverse : from === id || to === id);
      group.classList.toggle("reverse", !!reverse);
    }
    draw();
    // A service may share an already highlighted connection with its neighbor.
    for (const animation of wires.getAnimations({ subtree: true })) {
      animation.currentTime = 0;
    }
  }
  return { highlight, buttons };
}

for (const panel of document.querySelectorAll("[data-architecture]")) {
  const model = architecture[panel.dataset.architecture];
  const map = buildMap(panel, model, inspect);
  function inspect(id) {
    map.highlight(id);
    const service = model.services[id];
    for (const field of ["name", "purpose", "why", "setup"]) {
      panel.querySelector("[data-field=" + field + "]").textContent = service[field];
    }
  }
  inspect(model.start);
  panel.hidden = false;
}
