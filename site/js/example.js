// An illustrative version of the daily threshold rule. No AWS calls.
const slider = document.getElementById("spend");
const verdict = document.getElementById("verdict");
function showExample() {
  const today = slider.valueAsNumber;
  const yesterday = 20;
  const change = Math.round(((today - yesterday) * 100) / yesterday);
  const alert = change > 50;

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
