const $ = (s) => document.querySelector(s);
const source = "https://www.youtube.com/watch?v=KO5hmXEx48I";
const creator = "https://www.youtube.com/watch?v=SRUtyfs-cD8&t=2s";
const repo = "https://github.com/az9713/gpt-6.3-astra-video-editing";
const pages = {
  "index.html": "Edit room",
  "selection.html": "How it was cut",
  "review.html": "Evaluation",
  "files.html": "Project files",
};
const page = location.pathname.split("/").pop() || "index.html";
$("header").innerHTML =
  `<div class="wrap nav"><a class="brand" href="./"><img src="assets/mark.svg" alt="" width="32" height="30">Astra <span>Cut Study</span></a>
<nav aria-label="Primary">${Object.entries(pages)
    .map(
      ([href, label]) =>
        '<a href="' + href + '" ' + (page === href ? 'aria-current="page"' : "") + ">" + label + "</a>",
    )
    .join("")}</nav>
<a class="git" href="${repo}">GitHub ↗</a></div>`;
$("footer").innerHTML =
  `<div class="wrap foot"><span>Source film by <a href="${source}&t=28s">Turing ↗</a> &nbsp;·&nbsp; Inspired by <a href="${creator}">Creator Magic ↗</a></span><a href="files.html#sources">Credits &amp; sources</a></div>`;
const num = (n) => String(n).padStart(2, "0");
const time = (t) => {
  const s = Math.round(t);
  return num(Math.floor(s / 60)) + ":" + num(s % 60);
};
const read = async (file) => {
  const r = await fetch(file);
  if (!r.ok) throw Error(file);
  return r.json();
};
