let kept = [],
  lost = [],
  all = [],
  current,
  mode = "kept";
const poster = $("#screen").innerHTML;
const hint = $("#hint").textContent;
const range = (r) => time(r.source_in) + " – " + time(r.source_out);
const idFor = (r) => (r.kept ? "K" : "O") + num(r.n);
const urlFor = (r) => source + "&t=" + Math.floor(r.source_in) + "s";
const length = (r) => (r.source_out - r.source_in).toFixed(1) + "s";
function play(r) {
  const film = !r,
    s = film ? 0 : Math.floor(r.source_in),
    e = film ? null : Math.ceil(r.source_out);
  const p = new URLSearchParams({ autoplay: 1, playsinline: 1, rel: 0, start: s });
  if (e) p.set("end", e);
  const player = document.createElement("iframe");
  player.title = film ? "Full documentary by Turing" : r.title + " • Turing on YouTube";
  player.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
  player.allowFullscreen = true;
  player.referrerPolicy = "strict-origin-when-cross-origin";
  player.src = "https://www.youtube-nocookie.com/embed/KO5hmXEx48I?" + p;
  $("#screen").replaceChildren(player);
  $("#external").href = film ? source : urlFor(r);
  $("#full").innerHTML = film ? "← Exit full film" : '<i class="play"></i>Full film <span>18:34</span>';
  $("#full").dataset.active = film ? "yes" : "no";
  $("#playnow").textContent = film ? "Play excerpt" : "Replay excerpt";
}
function reset() {
  $("#screen").innerHTML = poster;
  $("#watch").disabled = false;
  $("#watch").onclick = () => play(current);
  $("#external").href = urlFor(current);
  $("#full").dataset.active = "no";
  $("#full").innerHTML = '<i class="play"></i>Full film <span>18:34</span>';
  $("#playnow").textContent = "Play excerpt";
}
function select(r, { scroll = false, watch = false, write = true } = {}) {
  current = r;
  if (write) history.replaceState(null, "", "#" + r.id);
  $("#kind").textContent = r.kept ? "Kept" : "Omitted";
  $("#kind").classList.toggle("omit", !r.kept);
  $("#count").textContent = num(r.n) + " / " + num((r.kept ? kept : lost).length);
  $("#story").innerHTML =
    `<h2>${r.title}</h2><div class="meta"><span>Source ${range(r)}</span><span>${length(r)}</span></div>
 <div class="why">${r.kept ? "Why keep it?" : "Why leave it out?"}${r.role ? " &nbsp; / &nbsp; " + r.role : ""}</div><p>${r.note}</p>`;
  document
    .querySelectorAll("[data-id]")
    .forEach((el) => el.classList.toggle("active", el.dataset.id === r.id));
  reset();
  if (watch) play(r);
  if (scroll || $("#desk").getBoundingClientRect().top < -70) $("#desk").scrollIntoView({ block: "start" });
}
function track(q, items, scale) {
  const node = $(q);
  items.forEach((r) => {
    const a = q === "#cut" ? r.first_frame : r.source_in;
    const w = q === "#cut" ? r.frames : r.source_out - a;
    const btn = document.createElement("button");
    btn.style.width = (w / scale) * 100 + "%";
    btn.className = "block " + (r.kept ? "keep" : "drop");
    btn.dataset.id = r.id;
    const label = (r.kept ? "Kept " : "Omitted ") + num(r.n) + " · " + r.title + " · " + range(r);
    btn.setAttribute("aria-label", label);
    btn.onclick = () => {
      if (mode !== "all" && r.kept !== (mode === "kept")) show(r.kept ? "kept" : "lost");
      select(r);
    };
    btn.onfocus = btn.onmouseenter = () => ($("#hint").textContent = label);
    btn.onblur = btn.onmouseleave = () => ($("#hint").textContent = hint);
    if (q === "#cut" && w > 205) btn.innerHTML = "<span>" + num(r.n) + "</span>";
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
    row.innerHTML = `<span class="${r.kept ? "mint" : "coral"}">${idFor(r)}</span><button class="inspect">${r.title}</button><span>${range(r)}</span><span>${r.kept ? time(r.at) : "—"}</span><span>${length(r)}</span><button class="listen" aria-label="Play ${r.title}"><i class="play"></i></button>`;
    row.querySelector(".inspect").onclick = () => select(r, { scroll: true });
    row.querySelector(".listen").onclick = () => select(r, { scroll: true, watch: true });
    rows.append(row);
  }
}
function route() {
  const r = all.find((item) => "#" + item.id === location.hash) || kept[0];
  show(r.kept ? "kept" : "lost");
  select(r, { write: false });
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
  $("#full").onclick = () => ($("#full").dataset.active === "yes" ? reset() : play(null));
  $("#playnow").onclick = () => {
    play(current);
    if ($("#screen").getBoundingClientRect().top < 0) $("#desk").scrollIntoView();
  };
  for (const [id, dir] of [
    ["#prev", -1],
    ["#next", 1],
  ])
    $(id).onclick = () => {
      const arr = current.kept ? kept : lost;
      select(arr[(arr.indexOf(current) + dir + arr.length) % arr.length]);
    };
  document.querySelectorAll("[data-mode]").forEach((el) => (el.onclick = () => show(el.dataset.mode)));
  window.addEventListener("hashchange", route);
  route();
}
init().catch((e) => {
  $("#story").textContent =
    "Could not load the timelines. Refresh this page or open the source on YouTube.";
  console.error(e);
});
