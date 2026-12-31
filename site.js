const header = document.querySelector("header");
const toggle = document.querySelector("#toggle");
const menu = document.querySelector("#menu");

function setMenu(open) {
  toggle.setAttribute("aria-expanded", String(open));
}

toggle.hidden = false;
toggle.addEventListener("click", () => {
  const opening = toggle.getAttribute("aria-expanded") === "false";
  setMenu(opening);
  if (opening) menu.querySelector("a").focus({ preventScroll: true });
});
document.addEventListener("click", event => {
  if (!toggle.contains(event.target)) setMenu(false);
  const agent = document.querySelector(".scene details[open]");
  if (agent && !agent.contains(event.target)) agent.open = false;
});
header.addEventListener("focusout", event => {
  if (!header.contains(event.relatedTarget)) setMenu(false);
});
document.addEventListener("keydown", event => {
  if (event.key !== "Escape") return;
  const agent = document.querySelector(".scene details[open]");
  if (agent) agent.open = false;
  if (toggle.getAttribute("aria-expanded") === "true") {
    setMenu(false);
    toggle.focus();
  }
});

for (const part of document.querySelectorAll(".part")) {
  const panel = document.getElementById(part.getAttribute("aria-controls"));
  const reflect = () => part.setAttribute("aria-expanded", String(panel.open));
  part.disabled = false;
  reflect();
  panel.addEventListener("toggle", reflect);
  part.addEventListener("click", () => {
    panel.open = !panel.open;
    if (panel.open && panel.getBoundingClientRect().bottom > window.innerHeight) {
      panel.scrollIntoView({ block: "nearest" });
    }
  });
}

const steps = Array.from(document.querySelectorAll(".steps > div"));
const flow = document.querySelector(".flow");
const stations = flow.querySelectorAll(".station");
const wires = flow.querySelectorAll(".wire");
const previous = document.querySelector("#previous");
const next = document.querySelector("#next");
let current = 0;

function showStep(index) {
  current = index;
  const route = steps[index].dataset.route.split(",").map(Number);
  steps.forEach((step, i) => step.setAttribute("aria-hidden", String(i !== index)));
  stations.forEach((node, i) => node.classList.toggle("active", route.includes(i)));
  wires.forEach((wire, i) => wire.classList.toggle("active", route.includes(i) && route.includes(i + 1)));
  flow.classList.toggle("reverse", route[0] > route[1]);
  previous.disabled = index === 0;
  next.querySelector("span").textContent = index === steps.length - 1 ? "Replay" : "Next step";
}

previous.addEventListener("click", () => showStep(current - 1));
next.addEventListener("click", () => showStep((current + 1) % steps.length));
showStep(0);
document.querySelector(".controls").hidden = false;

const copy = document.querySelector("#copy-command");
const statusMessage = document.querySelector(".command [role=status]");
const command = document.querySelector(".command code");
let resetStatus;

copy.hidden = !navigator.clipboard?.writeText;
copy.addEventListener("click", async () => {
  clearTimeout(resetStatus);
  try {
    await navigator.clipboard.writeText(command.textContent);
    statusMessage.textContent = "Command copied";
  } catch {
    const selection = window.getSelection();
    selection.selectAllChildren(command);
    statusMessage.textContent = "Copy the selected command manually.";
  }
  resetStatus = setTimeout(() => { statusMessage.textContent = ""; }, 3000);
});
