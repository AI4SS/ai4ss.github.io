"use strict";
const $ = selector => document.querySelector(selector);
const examples = [
  ["A pedestrian crossing signal under a caption about race and trust", "The caption turns a pedestrian signal into a joke about trust. Its wording openly expresses distrust of a racial group."],
  ["A character holding a phone alongside several smartphone models", "The caption uses profanity to ridicule a product design. Its target is the phone."],
  ["Two people talking, with a caption satirizing racial profiling", "The meme puts a racist assumption in the speaker’s mouth to criticize racial profiling. The hostility targets the bias itself."],
  ["A Black woman onstage beside a caption about casting Chewbacca", "A casting announcement sounds ordinary in isolation. Paired with the photo, it implies a dehumanizing racial comparison."],
  ["A child jokingly posed behind a steering wheel", "The caption plays on the absurdity of a child driving. The joke carries no stance toward a social group."],
  ["Demonstrators asking for an end to bombing", "The demonstrators express anger and ask for an end to violence. The appeal centers on protecting people from harm."],
  ["Accessibility symbols with a caption about new emojis for blind people", "The caption sounds enthusiastic. The punchline relies on the idea that blind people cannot see the new emojis, making them the target of the joke."],
  ["A child eating cotton candy at a theme park", "The caption celebrates a favorite treat. The image supports that positive feeling without suggesting a wider social stance."],
  ["American and Mexican flags flying together under a message of harmony", "The caption welcomes both flags. Flying them side by side reinforces its message of coexistence."]
];
const cells = [...document.querySelectorAll(".cell")];
let selected = 8;
function choose(id, focus = false) {
  selected = (id + examples.length) % examples.length;
  const [alt, reason] = examples[selected];
  const active = cells.find(c => Number(c.dataset.id) === selected);
  cells.forEach(c => c.setAttribute("aria-pressed", String(c === active)));
  if (focus) active.focus({preventScroll: true});
  $("#meme").alt = alt;
  $("#meme").src = "assets/examples/ex_" + (selected+1) + ".jpg";
  $(".photo").classList.toggle("tall", selected === 1 || selected === 4);
  $("#counter").textContent = "0" + (selected+1) + " / 09";
  $("#example-name").textContent = active.firstElementChild.textContent;
  $("#reason").textContent = reason;
  $("#binary").textContent = selected % 3 === 0 ? "Hateful" : "Non-hateful";
  $("#intent").textContent = [
    "Direct Hate", "Disguised Hate", "Disguised Hate",
    "Veiled Hate", "Other Non-hate", "Other Non-hate",
    "Veiled Hate", "Other Non-hate", "Other Non-hate"
  ][selected];
}
cells.forEach((cell, index) => {
  cell.addEventListener("click", () => {
    choose(+cell.dataset.id);
    if (innerWidth <= 870 && $(".example").getBoundingClientRect().bottom > innerHeight) {
      $(".workspace").scrollIntoView({block:"start"});
    }
  });
  cell.addEventListener("keydown", event => {
    const delta = {ArrowLeft: -1, ArrowRight: 1, ArrowUp: -3, ArrowDown: 3}[event.key];
    if (!delta) return;
    event.preventDefault();
    const next = Math.abs(delta) === 1 ? index - index % 3 + (index % 3 + delta + 3) % 3 : (index + delta + 9) % 9;
    choose(+cells[next].dataset.id, true);
  });
});
$(".prev").onclick = () => choose(selected-1);
$(".next").onclick = () => choose(selected+1);
choose(selected);
const viewer = $("#viewer");
const viewport = $(".viewport");
function zoom(active) {
  $("#zoom").setAttribute("aria-pressed", String(active));
  $("#zoom").textContent = active ? "Fit to window" : "Actual size";
  viewport.classList.toggle("actual", active);
  viewport.scrollTo(0, 0);
}
document.querySelectorAll(".framework").forEach((link, i) => {
  link.addEventListener("click", event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || !viewer.showModal) return;
    event.preventDefault();
    const image = link.querySelector("img");
    $("#large").src = image.src;
    $("#large").alt = image.alt;
    $("#figure-name").textContent = i === 0 ? "Figure 1 · MH-Matrix" : "Figure 2 · Method";
    zoom(false);
    viewer.showModal();
  });
});
$("#zoom").onclick = $("#large").onclick = () => zoom(!viewport.classList.contains("actual"));
$(".close").onclick = () => viewer.close();
viewer.onclick = event => { if (event.target === viewer) viewer.close(); };

// Each method has three metrics for hate, intent and stance, then mean accuracy.
const metric = $("#metric");
function updateScores() {
  const column = Number(metric.value);
  for (const row of document.querySelectorAll(".scores tbody tr")) {
    const methods = [...row.querySelectorAll("[data-scores]")];
    const scores = methods.map(td => Number(td.dataset.scores.split(" ")[column]));
    methods.forEach((td, index) => {
      td.textContent = scores[index].toFixed(1);
      td.classList.toggle("winner", scores[index] === Math.max(...scores));
    });
    const delta = scores[2] - scores[1];
    const cell = row.querySelector(".delta");
    cell.textContent = (delta > 0 ? "+" : "") + delta.toFixed(1);
    cell.classList.toggle("loss", delta < 0);
  }
  const notes = ["Accuracy is the percentage of correctly classified examples.", "Macro-F1 gives each class equal weight.", "Weighted-F1 weights each class by its frequency in the test split."];
  const description = column === 9 ? "Average accuracy is the mean of the three task accuracies." : notes[column % 3];
  $("#metric-note").textContent = description + " Δ compares MH-Matrix CoT with CoT and MARS-RL with GRPO, in percentage points.";
}
metric.addEventListener("change", updateScores);
updateScores();
function menu(open) {
  $("#toggle").setAttribute("aria-expanded", String(open));
  $("#nav").classList.toggle("open", open);
}
$("#toggle").onclick = () => menu(!$("#nav").classList.contains("open"));
document.addEventListener("click", event => { if (!event.target.closest("#toggle")) menu(false); });
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && $("#nav").classList.contains("open")) {menu(false); $("#toggle").focus();}
});
const links = [...document.querySelectorAll("nav a")];
function track() {
  const bottom = window.scrollY + innerHeight >= document.body.scrollHeight - 3;
  let active = links[0];
  for (const link of links) if ($(link.hash).getBoundingClientRect().top <= 125) active = link;
  if (bottom) active = links.at(-1);
  if (!active.hasAttribute("aria-current")) {
    links.forEach(link => link.removeAttribute("aria-current"));
    active.setAttribute("aria-current","location");
  }
}
addEventListener("scroll", track, {passive:true});
track();
let reset;
$("#copy").onclick = async () => {
  const bib = $("#bib");
  let copied = false;
  try {await navigator.clipboard.writeText(bib.textContent); copied = true;}
  catch {
    const selection = getSelection();
    selection.selectAllChildren(bib);
    try {copied = document.execCommand("copy");} catch {}
    if (copied) selection.removeAllRanges();
  }
  $("#copy span").textContent = copied ? "Copied!" : "Select & copy";
  clearTimeout(reset);
  reset = setTimeout(() => $("#copy span").textContent = "Copy BibTeX", 2200);
};

// The margin art repeats the nine-cell motif without putting it behind the title.
function draw() {
  const canvas = $("#field"), w = canvas.clientWidth, h = canvas.clientHeight;
  const ratio = Math.min(devicePixelRatio, 2);
  canvas.width = w * ratio; canvas.height = h * ratio;
  const ctx = canvas.getContext("2d");
  if (!ctx || w < 760) return;
  ctx.scale(ratio,ratio);
  const reach = Math.min(w * 0.265, 420);
  for (let side = 0; side < 2; side++) {
    ctx.save();
    if (side) {ctx.translate(w,h);ctx.rotate(Math.PI);}
    for (let col = 0; col < reach / 19; col++) {
      for (let row = 0; row < h/19; row++) {
        const x = 19 * col + 1, y = row * 19 + 8;
        const d = (y - h * (0.58 + 0.18 * Math.cos(x/75))) / (h * .33);
        const fade = Math.pow(1 - x/reach,1.6) * Math.exp(-d*d);
        const n = (col*83 + row*47 + col*row*97 + side*19) % 41;
        const s = n < 8 ? 13 : n < 16 ? 8 : 3;
        ctx.globalAlpha = fade * (n < 8 ? .26 : .42);
        ctx.fillStyle = n === 3 || n === 5 ? "#e8a145" : n < 10 ? "#54a4aa" : "#4489b9";
        ctx.beginPath();ctx.roundRect(x-s/2,y-s/2,s,s,Math.min(s/2,3));ctx.fill();
      }
    }
    ctx.restore();
  }
}
addEventListener("resize",draw);
draw();
