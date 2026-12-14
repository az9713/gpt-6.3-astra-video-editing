Promise.all([read("data/final-edit.json"), read("data/decisions.json")])
  .then(([f, d]) => {
    const choices = $("#choices");
    choices.innerHTML = f.clips
      .map(
        (c, i) =>
          '<label><input type="checkbox" value="' +
          c.frames +
          '"><span>' +
          num(i + 1) +
          " &nbsp;" +
          d.kept[i].title +
          "</span><code>" +
          (c.frames / f.fps).toFixed(2) +
          "s</code></label>",
      )
      .join("");
    function update() {
      const n = Array.from(choices.querySelectorAll(":checked")).reduce((v, el) => v + Number(el.value), 0);
      const delta = 58 * f.fps - n;
      $("#gauge").style.width = Math.min(100, (n / (58 * f.fps)) * 100) + "%";
      $("#budgettext").textContent =
        (n / f.fps).toFixed(2) +
        "s freed · " +
        (300 + delta / f.fps).toFixed(2) +
        "s total · " +
        (delta > 0
          ? (delta / f.fps).toFixed(2) + "s over budget"
          : delta === 0
            ? "Exactly five minutes"
            : (-delta / f.fps).toFixed(2) + "s to spare");
    }
    $("#clear").onclick = () => {
      choices.querySelectorAll("input").forEach((el) => (el.checked = false));
      update();
    };
    choices.onchange = update;
    update();
  })
  .catch(() => ($("#budgettext").textContent = "Unable to load the edit times. Please reload."));
