// A deterministic illustration. No requests or writes to the real visit counter.
(() => {
  const panel = document.querySelector(".visit");
  const first = [
    [
      "browser",
      "You open my portfolio",
      "First, your browser needs to find michaelovbey.com. Then it can request the files that make up the page.",
      "michaelovbey.com",
    ],
    [
      "dns",
      "Find the address",
      "Your browser asks a DNS resolver where to go. Route 53 points my domain to CloudFront. The answer goes back to the browser.",
      "DNS lookup",
      "browser>dns",
    ],
    [
      "edge",
      "Connect to the site",
      "Your browser starts a secure connection to CloudFront, the service that delivers the site from a nearby location.",
      "Connecting · HTTPS",
      "browser>edge",
    ],
    [
      "cert",
      "Check the site’s identity",
      "During the secure connection, CloudFront presents a certificate managed by AWS Certificate Manager. Your browser checks that it belongs to this domain.",
      "HTTPS certificate",
      "cert>edge",
    ],
    [
      "origin",
      "Read a private file",
      "Your browser asks for the homepage. In this example CloudFront needs a fresh copy, so it signs a request for index.html in my private S3 bucket.",
      "Cache miss · index.html",
      "edge>origin",
    ],
    [
      "browser",
      "Display the page",
      "CloudFront sends the page back and caches a copy. Your browser loads the styles, images and scripts. The page works even if the visitor count is unavailable.",
      "200 OK · Page loaded",
      "origin>edge",
      "edge>browser",
    ],
    [
      "api",
      "Ask for the visitor count",
      "The page’s JavaScript checks local storage. On a first visit there’s no saved count, so it sends a separate request to API Gateway.",
      "GET /count",
      "browser>api",
    ],
    [
      "counter",
      "Run the counter function",
      "API Gateway invokes a small Python function. It asks DynamoDB to add one to the stored total.",
      "Python 3.12",
      "api>counter",
    ],
    [
      "visits",
      "Record one visit",
      "DynamoDB adds one in a single operation and returns the updated count. Even if two visitors arrive together, both increments are recorded.",
      "Example count · 1,247 → 1,248",
      "counter>visits",
    ],
    [
      "browser",
      "Show the new count",
      "The number comes back through Lambda and API Gateway. Your browser displays it in the footer and saves it for one hour. Opening another page won’t immediately count you twice.",
      "Example · 1,248 visits",
      "visits>counter",
      "counter>api",
      "api>browser",
    ],
  ];
  const repeat = [
    [
      "browser",
      "You return ten minutes later",
      "Imagine you open another page in the same browser. It still has the DNS answer and the visit count from your first visit.",
      "10 minutes later",
    ],
    [
      "edge",
      "Use a cached page",
      "In this example your browser requests a page that CloudFront already has. CloudFront can answer over HTTPS without reading the file from S3 again.",
      "Cache hit · CloudFront",
      "browser>edge",
    ],
    [
      "browser",
      "Reuse the saved count",
      "The browser finds a count less than an hour old. It displays that saved number, so no counter request runs. This is an estimate of visits, not a count of unique people.",
      "Example · Still 1,248 visits",
      "edge>browser",
    ],
  ];
  let steps = first,
    index = 0,
    timer;
  const find = (selector) => panel.querySelector(selector);
  const play = find(".play");
  const prev = find(".prev");
  const next = find(".next");
  const options = [...panel.querySelectorAll(".visit-mode button")];
  const map = buildMap(panel, architecture.tour, (id) => {
    const dest = steps.findIndex((step) => step[0] === id);
    if (dest >= 0) {
      pause();
      show(dest);
    }
  });
  function pause() {
    clearTimeout(timer);
    timer = null;
    play.textContent = index === steps.length - 1 ? "Replay" : "Play tour";
  }
  function show(i) {
    index = i;
    const [id, title, body, label, ...journey] = steps[i];
    map.highlight(id, journey);
    find(".visit-step").textContent =
      "Step " + (i + 1) + " of " + steps.length + "  ·  " + architecture.tour.services[id].name;
    find(".visit-copy h2").textContent = title;
    find(".visit-copy p").textContent = body;
    find(".visit-code").textContent = label;
    find("progress").max = steps.length;
    find("progress").value = i + 1;
    prev.disabled = i === 0;
    next.textContent = i === steps.length - 1 ? "Restart" : "Next";
    if (i === steps.length - 1) pause();
    else if (!timer) play.textContent = "Play tour";
  }
  function advance() {
    if (index === steps.length - 1) return;
    timer = setTimeout(() => {
      show(index + 1);
      advance();
    }, 6500);
  }
  function choose(mode) {
    pause();
    steps = mode === 0 ? first : repeat;
    options.forEach((option, i) => option.setAttribute("aria-pressed", String(i === mode)));
    map.buttons.forEach((button, id) => {
      const skip = !steps.some((step) => step[0] === id);
      button.disabled = skip;
      button.classList.toggle("skipped", skip);
    });
    show(0);
  }
  options.forEach((option, i) => (option.onclick = () => choose(i)));
  prev.onclick = () => {
    pause();
    show(index - 1);
  };
  next.onclick = () => {
    pause();
    show((index + 1) % steps.length);
  };
  play.onclick = () => {
    if (timer) {
      pause();
      return;
    }
    if (index === steps.length - 1) show(0);
    play.textContent = "Pause";
    advance();
  };
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) pause();
  });
  window.addEventListener("pagehide", pause);
  choose(0);
  panel.hidden = false;
})();
