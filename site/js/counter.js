const API_URL = "https://2nhm7oe412.execute-api.us-east-1.amazonaws.com/count";

async function updateVisitorCount() {
  const el = document.getElementById("visitor-count");
  // Local previews and development branches should never count as visits.
  if (!el || !["michaelovbey.com", "www.michaelovbey.com"].includes(location.hostname)) return;

  try {
    const cached = localStorage.getItem("visitor_count");
    const age = Date.now() - Number(localStorage.getItem("visitor_count_time"));
    if (cached && age < 3600000) {
      el.textContent = cached;
    } else {
      const response = await fetch(API_URL);
      if (!response.ok) return;
      const { count } = await response.json();
      if (count == null) return;
      el.textContent = count;
      localStorage.setItem("visitor_count", count);
      localStorage.setItem("visitor_count_time", Date.now());
    }
    el.parentElement.hidden = false;
  } catch {
    // The optional count stays hidden if storage or the API is unavailable.
  }
}
updateVisitorCount();
