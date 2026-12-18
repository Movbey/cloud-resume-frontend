// Static portfolio simulation. All messages are drafts and all changes stay in this tab.
(() => {
  const $ = (id) => document.getElementById(id);
  const write = (id, value) => ($(id).textContent = value);
  const list = (selector) => Array.from(document.querySelectorAll(selector));
  const dollars = (value) =>
    value.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
  const initial = () => prospects.map((p) => p.stage);
  let active = 0,
    touch = 0,
    pipeline = initial();
  const storageKey = "cloudtrim-trial-v1";
  try {
    const saved = JSON.parse(sessionStorage.getItem(storageKey));
    if (
      saved &&
      saved.stages?.length === prospects.length &&
      saved.stages.every((i) => Number.isInteger(i) && stages[i])
    ) {
      pipeline = saved.stages;
      if (Number.isInteger(saved.account) && prospects[saved.account]) active = saved.account;
    }
  } catch {
    /* Storage may be disabled for offline files. */
  }
  function save() {
    try {
      sessionStorage.setItem(storageKey, JSON.stringify({ account: active, stages: pipeline }));
    } catch {
      /* Keep in memory. */
    }
  }
  const links = list(".ct-nav a");
  function showSection(scroll) {
    const hash = links.some((a) => a.hash === location.hash) ? location.hash : "#research";
    links.forEach((a) => {
      if (a.hash === hash) a.setAttribute("aria-current", "true");
      else a.removeAttribute("aria-current");
    });
    list(".tab-panel").forEach((panel) => (panel.hidden = "#" + panel.id !== hash));
    if (scroll) {
      const top = document.querySelector(".ct-nav");
      top.scrollIntoView({ block: "start" });
      $(hash.slice(1)).focus({ preventScroll: true });
    }
  }
  window.addEventListener("hashchange", () => showSection(location.hash !== "#main"));
  links.forEach((link) =>
    link.addEventListener("click", (event) => {
      if (link.hash === location.hash && !event.ctrlKey && !event.metaKey && !event.shiftKey) {
        event.preventDefault();
        showSection(true);
      }
    }),
  );
  $("fit-open").onclick = () => $("fit").showModal();
  document.querySelector(".change-account").onclick = () => {
    showSection(true);
    $("directory").children[active].focus({ preventScroll: true });
  };

  function selectAccount(index) {
    active = index;
    const p = prospects[index];
    list(".account").forEach((field) => (field.value = String(index)));
    list("#directory button").forEach((b, i) => b.setAttribute("aria-pressed", i === active));
    write("company", p.company);
    write("person", p.name + " · " + p.role);
    write("size", p.size + " employees");
    write("budget", dollars(p.spend) + "/mo on AWS");
    write("reason", p.reason);
    write("risk", p.risk);
    write("next-step", p.next);
    write("question", p.question);
    write(
      "close-call",
      "Would " + p.outcome + " be useful? Who would need to review a sample before deciding on a pilot?",
    );
    renderMessage();
    resetScenario();
    save();
  }
  prospects.forEach((p, index) => {
    const row = document.createElement("button");
    row.innerHTML =
      "<span><strong>" +
      p.company +
      "</strong><small>" +
      p.role +
      "</small></span><span>" +
      p.signal +
      '</span><span class="priority ' +
      p.priority.toLowerCase() +
      '">' +
      p.priority +
      "</span>";
    row.onclick = () => {
      selectAccount(index);
      if (window.matchMedia("(max-width: 880px)").matches) {
        const brief = document.querySelector(".brief");
        brief.scrollIntoView({ block: "start" });
        brief.focus({ preventScroll: true });
      }
    };
    $("directory").append(row);
    list(".account").forEach((field) => field.add(new Option(p.company, index)));
  });
  list(".account").forEach((field) => (field.onchange = () => selectAccount(Number(field.value))));

  function messages(p) {
    const first = p.name.split(" ")[0];
    const nl = "\n\n";
    const mail = (...parts) => ["Hi " + first + ",", ...parts, "Michael"].join(nl);
    return [
      [
        p.topic + " at " + p.company,
        mail(
          p.opener,
          "I built a tool that emails a short list of AWS charges worth reviewing. One example is " +
            p.example +
            ".",
          "Would it help if I sent a sample report?",
        ),
      ],
      [
        "Connection request",
        "Hi " +
          first +
          ", I work on AWS cost monitoring and I’m curious how " +
          p.company +
          " handles " +
          p.theme +
          ". I’d love to connect and compare notes.",
      ],
      [
        "Opening call",
        [
          "Hi " +
            first +
            ", this is Michael Ovbey. I sent a note about " +
            p.theme +
            " at " +
            p.company +
            ". Do you have 30 seconds?",
          "I built CloudTrim to flag AWS charges that someone should review. " + p.question,
          "If that’s taking up time, could we spend 15 minutes looking at one example together next week?",
        ].join(nl),
      ],
      [
        "A sample finding for " + p.company,
        mail(
          "Here’s what one line in a CloudTrim report might look like.",
          "Finding — " + p.example + ".",
          "Suggested check — " + p.check,
          "Is that something your team already checks, or would it be useful to walk through the report together?",
        ),
      ],
      [
        "After they accept",
        "Thanks for connecting, " +
          first +
          ". One check I’d include in a review of " +
          p.theme +
          " is simple. " +
          p.check +
          " How does your team handle that today?",
      ],
      [
        "If the team already has a tool",
        [
          "Hi " +
            first +
            ", Michael Ovbey here. Is now a good time for a quick question about " +
            p.theme +
            "?",
          "You may already have a dashboard for this. Once it flags a change, how do you decide who should investigate?",
          "If there’s a gap, I’d like to compare one sample report with your current process. Would a 15-minute conversation with the owner at " +
            p.company +
            " make sense?",
        ].join(nl),
      ],
      [
        "Closing the loop on " + p.theme,
        mail(
          "I’ll leave this here. If " +
            p.company +
            " revisits " +
            p.theme +
            ", I’m happy to share a sample report and talk through what’s worth investigating.",
          "I won’t follow up again unless you’d like to pick this back up.",
        ),
      ],
    ];
  }
  const touches = list("#schedule button");
  function renderMessage() {
    const [title, body] = messages(prospects[active])[touch];
    const button = touches[touch];
    write("touch", button.querySelector("span").textContent + " · " + button.querySelector("b").textContent);
    write("subject", title);
    write("draft", body);
    write("copy-status", "");
    write("step", touch + 1 + " of " + touches.length);
    touches.forEach((b, i) => b.setAttribute("aria-pressed", i === touch));
    $("back").disabled = touch === 0;
    $("forward").disabled = touch === touches.length - 1;
  }
  touches.forEach(
    (button, index) =>
      (button.onclick = () => {
        touch = index;
        renderMessage();
      }),
  );
  $("back").onclick = () => {
    touch--;
    renderMessage();
  };
  $("forward").onclick = () => {
    touch++;
    renderMessage();
  };
  $("copy").onclick = async () => {
    const draft = $("draft");
    try {
      const subject =
        touches[touch].querySelector("b").textContent === "Email" ? $("subject").textContent + "\n\n" : "";
      await navigator.clipboard.writeText(subject + draft.textContent);
      write("copy-status", "Copied to clipboard.");
    } catch {
      const range = document.createRange();
      range.selectNodeContents(draft);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      write("copy-status", "Message selected. Use your device’s Copy command.");
    }
  };

  const chart = document.querySelector(".projection");
  const month = $("month");
  let monthlyNet = 0;
  function inspectMonth() {
    const n = month.valueAsNumber;
    const total = dollars(n === 0 ? 0 : monthlyNet * n);
    chart.style.setProperty("--month", n / 12);
    write("horizon", n);
    write("running", total);
    month.setAttribute("aria-valuetext", "Month " + n + ", " + total + " net");
  }
  function project(net) {
    monthlyNet = net;
    const annual = net * 12;
    // Round up to readable ticks, keeping zero on the chart for either sign.
    const scale =
      [1000, 2500, 5000, 10000, 25000, 50000, 100000, 200000].find((tick) => tick >= Math.abs(annual)) ??
      Math.abs(annual);
    chart.classList.toggle("loss", net < 0);
    chart.classList.toggle("flat", net === 0);
    chart.style.setProperty("--fraction", Math.abs(annual) / scale);
    write("ceiling", dollars(net < 0 ? 0 : scale));
    write("midpoint", dollars(net < 0 ? -scale / 2 : scale / 2));
    write("floor", dollars(net < 0 ? -scale : 0));
    inspectMonth();
  }
  month.addEventListener("input", inspectMonth);
  function scenario() {
    const bill = $("bill").valueAsNumber,
      waste = $("waste").valueAsNumber,
      fee = $("price").valueAsNumber;
    const gross = (bill * waste) / 100,
      net = gross - fee;
    const threshold = Math.ceil((fee * 10000) / bill) / 100;
    for (const [id, text] of [
      ["bill", dollars(bill)],
      ["waste", waste + "%"],
      ["price", dollars(fee)],
    ]) {
      write(id + "-out", text);
      $(id).setAttribute("aria-valuetext", text);
      const input = $(id);
      input.style.setProperty(
        "--progress",
        ((input.valueAsNumber - input.min) / (input.max - input.min)) * 100 + "%",
      );
    }
    write("gross", dollars(gross));
    write("net", dollars(net));
    write("annual", dollars(net * 12));
    $("annual").classList.toggle("loss", net < 0);
    project(net);
    write("return", ((net * 100) / fee).toLocaleString("en-US", { maximumFractionDigits: 1 }) + "%");
    write(
      "breakeven",
      "Recover at least " +
        threshold.toFixed(2) +
        "% of the bill to cover the " +
        dollars(fee) +
        " monthly fee.",
    );
  }
  function resetScenario() {
    $("bill").value = prospects[active].spend;
    $("waste").value = 12;
    $("price").value = 199;
    month.value = 6;
    scenario();
  }
  list(".controls input").forEach((el) => (el.oninput = scenario));
  $("reset").onclick = resetScenario;

  function updatePipeline() {
    const won = pipeline.filter((n) => n === 5).length;
    const closed = won + pipeline.filter((n) => n === 6).length;
    const meetings = pipeline.filter((n) => n >= 3 && n <= 5).length;
    const metrics = [
      ["Open accounts", pipeline.length - closed],
      ["Meeting conversion", Math.round((meetings * 100) / pipeline.length) + "%"],
      ["Win rate", closed ? Math.round((won * 100) / closed) + "%" : "N/A"],
      ["Won monthly revenue", dollars(won * 199)],
    ];
    $("metrics").innerHTML = metrics
      .map(([k, v]) => "<div><span>" + k + "</span><strong>" + v + "</strong></div>")
      .join("");
    list("#deals .deal").forEach((row, i) => {
      const p = prospects[i],
        stage = pipeline[i];
      const actions = [
        "Personalize the first email about " + p.theme + ".",
        "Check for a reply before the next touch.",
        "Agree on a time to discuss " + p.theme + ".",
        "Confirm the agenda and invite the owner.",
        "Confirm pilot scope and success criteria.",
        "Hand off to onboarding with the agreed use case.",
        "Record the reason and stop outreach.",
      ];
      row.querySelector("select").value = String(stage);
      row.querySelector("p").textContent = stage === p.stage ? p.next : actions[stage];
      row.dataset.stage = stage;
    });
    save();
  }
  prospects.forEach((p, index) => {
    const row = document.createElement("div");
    row.className = "deal";
    row.innerHTML =
      "<button>" +
      p.company +
      "<small>" +
      p.name +
      '</small></button><select aria-label="' +
      p.company +
      ' stage"></select><p></p>';
    row.querySelector("button").onclick = () => {
      selectAccount(index);
      location.hash = "research";
    };
    const field = row.querySelector("select");
    stages.forEach((s, id) => field.add(new Option(s, id)));
    field.onchange = () => {
      pipeline[index] = Number(field.value);
      updatePipeline();
    };
    $("deals").append(row);
  });
  $("reset-pipe").onclick = () => {
    pipeline = initial();
    updatePipeline();
  };
  selectAccount(active);
  updatePipeline();
  showSection(false);
  if (links.some((a) => a.hash === location.hash))
    window.addEventListener("load", () => showSection(true), { once: true });
})();
