let kept = [],
  lost = [],
  all = [],
  current,
  mode = "kept";
const poster = $("#screen").innerHTML;
const range = (r) => time(r.source_in) + " – " + time(r.source_out);
const endInEdit = (r) => time(r.at + r.frames / 24);
const length = (r) => (r.source_out - r.source_in).toFixed(1) + "s";
const urlFor = (r) => source + "&t=" + Math.floor(r.source_in) + "s";
const moved = (r) => r.role === "Reordered";
const decision = (r) => (!r.kept ? "Cut" : moved(r) ? "Moved later" : "Kept");
const sceneNumber = (r) =>
  (r.kept ? "Scene " : "Cut scene ") + r.n + " of " + (r.kept ? kept : lost).length;
const shortLabel = (r) => (r.kept ? "Kept " : "Cut ") + num(r.n);
const info = (r) =>
  r.title +
  "  ·  Original " +
  time(r.source_in) +
  (r.kept ? "  →  Edit " + time(r.at) : "  ·  Left out of the edit") +
  "  ·  " +
  length(r);

function instructions(open) {
  $("#instructions").hidden = !open;
  $("#help").setAttribute("aria-expanded", open);
  $("#help").textContent = open ? "Close guide ×" : "How it works";
  $("#story").hidden = open;
  $(".panelbottom").hidden = open || $("#full").dataset.active === "yes";
}
function play(r) {
  instructions(false);
  const film = !r;
  const p = new URLSearchParams({
    autoplay: 1,
    playsinline: 1,
    rel: 0,
    start: film ? 0 : Math.floor(r.source_in),
  });
  if (r) p.set("end", Math.ceil(r.source_out));
  const player = document.createElement("iframe");
  player.title = film ? "Full documentary by Turing" : r.title + " • Turing on YouTube";
  player.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
  player.allowFullscreen = true;
  player.referrerPolicy = "strict-origin-when-cross-origin";
  player.src = "https://www.youtube-nocookie.com/embed/KO5hmXEx48I?" + p;
  $("#screen").replaceChildren(player);
  $("#external").href = film ? source : urlFor(r);
  $("#full").textContent = film ? "← Back to selected scene" : "Watch original film · 18:34";
  $("#full").dataset.active = film ? "yes" : "no";
  if (film) {
    $("#story").innerHTML =
      '<h2>Erik &amp; Martin Demaine</h2><div class="why">Full documentary · 18:34</div><p>You’re watching Turing’s original film from the beginning. Return to the selected scene to compare it with the shorter edit.</p><button class="link" id="back">← Back to ' +
      current.title +
      "</button>";
    $("#back").onclick = () => select(current);
    $("#kind").textContent = "Original";
    $("#kind").classList.remove("omit");
    $("#count").textContent = "Full film";
    $(".panelbottom").hidden = true;
  } else {
    $("#replay").hidden = false;
  }
}
function reset(r) {
  $("#screen").innerHTML = poster;
  $(".eyebrow").textContent = "TURING  /  " + time(r.source_in);
  $(".subject").textContent = r.title;
  const button = $("#watch");
  button.innerHTML = '<i class="play"></i>Play scene · ' + length(r);
  button.disabled = false;
  button.onclick = () => play(r);
  $("#full").disabled = false;
  $("#full").dataset.active = "no";
  $("#full").textContent = "Watch original film · 18:34";
  $("#external").href = urlFor(r);
}
function describe(r) {
  $("#kind").textContent = decision(r);
  $("#kind").classList.toggle("omit", !r.kept);
  $("#count").textContent = sceneNumber(r);
  const why = moved(r) ? "Why move it later?" : r.kept ? "Why keep this scene?" : "Why leave it out?";
  $("#story").innerHTML = `<h2>${r.title}</h2>
 <div class="positions"><div><small>Original film</small>${range(r)}</div><span aria-hidden="true">→</span>
 <div class="${r.kept ? "mint" : "coral"}"><small>Astra edit</small>${r.kept ? time(r.at) + " – " + endInEdit(r) : "Left out"}</div></div>
 <div class="why">${why}</div><p>${r.note}</p>
 <button class="link" id="replay" hidden>Replay scene · ${length(r)}</button>`;
  $("#replay").onclick = () => {
    play(r);
    reveal();
  };
  const n = r.kept ? kept.length : lost.length;
  $(".panelbottom").hidden = false;
  $("#prev").disabled = r.n === 1;
  $("#next").disabled = false;
  $("#prev").textContent = "← Previous";
  $("#next").textContent = r.n === n ? "Start over ↻" : r.kept ? "Next scene →" : "Next cut scene →";
}
function reveal() {
  const desk = $("#desk"),
    rect = desk.getBoundingClientRect();
  if (rect.top < 0 || rect.bottom > innerHeight) desk.scrollIntoView({ block: "start" });
}
function select(r, { scroll = false, watch = false, write = true } = {}) {
  instructions(false);
  current = r;
  if (write) history.replaceState(null, "", "#" + r.id);
  if (mode !== "all" && r.kept !== (mode === "kept")) show(r.kept ? "kept" : "lost");
  describe(r);
  document.querySelectorAll("[data-id]").forEach((el) => {
    const active = el.dataset.id === r.id;
    el.classList.toggle("active", active);
    if (el.matches("button")) el.setAttribute("aria-pressed", active);
  });
  document
    .querySelectorAll("[data-example]")
    .forEach((el) => el.setAttribute("aria-pressed", el.dataset.example === r.id));
  reset(r);
  if (watch) play(r);
  highlight(r);
  if (scroll) reveal();
}
function highlight(r) {
  $("#hint").textContent = info(r);
  document
    .querySelectorAll(".block[data-id]")
    .forEach((el) => el.classList.toggle("preview", r !== current && el.dataset.id === r.id));
  const path = $("#bridge path");
  if (!r.kept) {
    path.removeAttribute("d");
    return;
  }
  const box = $("#bridge").getBoundingClientRect();
  const a = $('#original [data-id="' + r.id + '"]').getBoundingClientRect();
  const b = $('#cut [data-id="' + r.id + '"]').getBoundingClientRect();
  const y = a.bottom - box.top + 3,
    z = b.top - box.top - 3;
  const join = (x1, x2) =>
    " C " + x1 + " " + (y + z) / 2 + " " + x2 + " " + (y + z) / 2 + " " + x2 + " " + z;
  const l = a.left - box.left,
    h = b.left - box.left;
  path.setAttribute(
    "d",
    "M " +
      l +
      " " +
      y +
      join(l, h) +
      " L " +
      (h + b.width) +
      " " +
      z +
      " C " +
      (h + b.width) +
      " " +
      (y + z) / 2 +
      " " +
      (l + a.width) +
      " " +
      (y + z) / 2 +
      " " +
      (l + a.width) +
      " " +
      y +
      " Z",
  );
}
function track(q, items, scale) {
  const node = $(q);
  items.forEach((r) => {
    const w = q === "#cut" ? r.frames : r.source_out - r.source_in;
    const btn = document.createElement("button");
    btn.style.width = (w / scale) * 100 + "%";
    btn.className = "block " + (r.kept ? "keep" : "drop");
    btn.dataset.id = r.id;
    btn.setAttribute("aria-label", shortLabel(r) + " · " + info(r));
    btn.onclick = () => select(r, { scroll: true });
    btn.onfocus = () => highlight(r);
    btn.onpointerenter = (e) => {
      if (e.pointerType === "mouse") highlight(r);
    };
    btn.onblur = btn.onpointerleave = () => highlight(current);
    if (q === "#cut") btn.innerHTML = "<span>" + num(r.n) + "</span>";
    node.append(btn);
  });
}
function show(which) {
  mode = which;
  document
    .querySelectorAll("[data-mode]")
    .forEach((el) => el.setAttribute("aria-pressed", el.dataset.mode === mode));
  const rows = $("#rows");
  rows.replaceChildren();
  for (const r of mode === "kept" ? kept : mode === "lost" ? lost : all) {
    const row = document.createElement("div");
    row.className = "row" + (current === r ? " active" : "");
    row.dataset.id = r.id;
    row.innerHTML = `<span class="${r.kept ? "mint" : "coral"}">${shortLabel(r)}</span><button class="inspect">${r.title}</button><span>${range(r)}</span><span>${r.kept ? time(r.at) : "—"}</span><span>${length(r)}</span><button class="listen" aria-label="Play ${r.title}"><i class="play"></i></button>`;
    row.querySelector(".inspect").onclick = () => select(r, { scroll: true });
    row.querySelector(".listen").onclick = () => select(r, { scroll: true, watch: true });
    rows.append(row);
  }
}
function route() {
  if (location.hash === "#list" && current) {
    $("#list").scrollIntoView();
    return;
  }
  const r = all.find((item) => "#" + item.id === location.hash) || kept[0];
  show(r.kept ? "kept" : "lost");
  select(r, { write: false, scroll: !!current && location.hash !== "#list" });
  if (location.hash === "#list") $("#list").scrollIntoView();
}
async function init() {
  const [d, f] = await Promise.all([read("data/decisions.json"), read("data/final-edit.json")]);
  kept = f.clips.map((c, i) => ({ ...c, ...d.kept[i], kept: true, id: "keep-" + (i + 1), n: i + 1 }));
  const sorted = [...kept].sort((a, b) => a.source_in - b.source_in);
  const cuts = sorted
    .map((r) => r.source_out)
    .concat(d.omitted.filter((x) => x.start).map((x) => x.start))
    .sort((a, b) => a - b);
  lost = cuts.map((a, i) => ({
    ...d.omitted[i],
    source_in: a,
    source_out: Math.min(
      sorted.find((x) => x.source_in > a)?.source_in ?? d.duration,
      cuts[i + 1] ?? d.duration,
    ),
    kept: false,
    id: "omit-" + (i + 1),
    n: i + 1,
  }));
  all = kept.concat(lost).sort((a, b) => a.source_in - b.source_in);
  track("#original", all, d.duration);
  track("#cut", kept, 7200);
  const credit = document.createElement("a");
  credit.href = "selection.html#finish";
  credit.className = "block credit";
  credit.title = "Closing credits · 5.75s";
  credit.setAttribute("aria-label", credit.title);
  credit.style.width = f.credit_frames / 72 + "%";
  $("#cut").append(credit);

  $("#help").onclick = () => instructions($("#instructions").hidden);
  $("#try-example").onclick = () => select(kept[11], { scroll: true });
  $("#instructions a").onclick = () => instructions(false);
  $("#full").onclick = () => ($("#full").dataset.active === "yes" ? select(current) : play(null));
  document.querySelectorAll("[data-example]").forEach((button) => {
    button.onclick = () =>
      select(
        all.find((r) => r.id === button.dataset.example),
        { scroll: true },
      );
  });
  for (const [id, dir] of [
    ["#prev", -1],
    ["#next", 1],
  ])
    $(id).onclick = () => {
      const arr = current.kept ? kept : lost;
      select(arr[(arr.indexOf(current) + dir + arr.length) % arr.length], { scroll: true });
    };
  document.querySelectorAll("[data-mode]").forEach((el) => (el.onclick = () => show(el.dataset.mode)));
  window.addEventListener("hashchange", route);
  route();
  new ResizeObserver(() => highlight(current)).observe($(".lanes"));
}
init().catch((e) => {
  $("#story").textContent =
    "Could not load the timelines. Refresh this page or open the source on YouTube.";
  console.error(e);
});
