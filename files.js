const entries = {
  final: [
    "data/final-edit.json",
    "Source times and “at” are seconds. The end is exclusive. First frame counts from zero at 24 fps. The credit duration is in frames.",
  ],
  draft: ["data/draft.json", "First proposal in viewing order. Only the numeric boundaries are included."],
  decisions: [
    "data/decisions.json",
    "Kept notes follow the final cut. Omitted notes follow source order. Extra starts subdivide a long omitted interval into topics.",
  ],
  fold: ["assets/fold.png", "The original illustrated example added to the local edit."],
  crane: ["assets/crane.svg", "Original vector artwork for the study, separate from the documentary."],
};
for (const opt of $("#pick").options)
  entries[opt.value] ??= ["pipeline/" + opt.value + ".py", "Python source for the local editing workflow."];
let revision = 0;
async function loadFile() {
  const hash = location.hash.slice(1);
  const selected = Object.hasOwn(entries, hash) ? hash : "final";
  const [url, description] = entries[selected],
    seq = ++revision;
  $("#pick").value = selected;
  $("#raw").href = url;
  $("#desc").textContent = description;
  if (Object.hasOwn(entries, hash)) $("#viewer").scrollIntoView();
  const holder = $("#file");
  holder.replaceChildren();
  if (url.startsWith("assets/")) {
    const img = new Image();
    img.alt = description;
    img.src = url;
    holder.append(img);
    return;
  }
  const pre = document.createElement("pre");
  pre.tabIndex = 0;
  pre.textContent = "Loading…";
  holder.append(pre);
  try {
    const resp = await fetch(url);
    if (!resp.ok) throw Error(url);
    const text = await resp.text();
    if (seq === revision) {
      pre.textContent = text;
      if (["sources", "pipeline"].includes(hash)) document.getElementById(hash).scrollIntoView();
    }
  } catch {
    pre.textContent = "The file could not be loaded. Use the direct link above.";
  }
}
$("#pick").onchange = () => (location.hash = $("#pick").value);
window.addEventListener("hashchange", loadFile);
loadFile();
