// An illustrative version of the daily threshold rule. No AWS calls.
const slider = document.getElementById("spend");
const verdict = document.getElementById("verdict");
const bar = document.getElementById("today-bar");
function showExample() {
  const today = slider.valueAsNumber;
  const yesterday = 20;
  const change = Math.round(((today - yesterday) * 100) / yesterday);
  const threshold = yesterday * 1.5;
  const alert = today > threshold;
  bar.style.setProperty("--value", today);
  bar.classList.toggle("over", alert);
  bar.querySelector("b").textContent = "$" + today;
  document.getElementById("delta").textContent =
    today === threshold
      ? "Today’s spend is exactly at the $30 threshold."
      : "Today’s spend is $" +
        Math.abs(today - threshold) +
        (alert ? " above" : " below") +
        " the $30 threshold.";

  document.getElementById("amount").textContent = "$" + today;
  slider.setAttribute("aria-valuetext", today + " dollars");
  document.getElementById("change").textContent = (change > 0 ? "+" : "") + change + "% since yesterday";
  verdict.textContent = alert ? "Alert triggered" : "No spike alert";
  verdict.classList.toggle("alert", alert);
  document.getElementById("guidance").textContent = alert
    ? "Check the service breakdown to see which cost increased."
    : "Spending must exceed $30 to trigger an alert in this example.";
}
slider.addEventListener("input", showExample);
showExample();
