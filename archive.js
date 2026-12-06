// archive.html: solved events shelved by period
var SHELVES = [[-1e4, -500, "The ancient world"], [-500, 500, "Classical antiquity"], [500, 1500, "The medieval world"],
  [1500, 1800, "Early modern"], [1800, 1914, "Industry & empire"], [1914, 1946, "The world wars"], [1946, 1e4, "Since 1946"]];
var era = localStorage.hEra || "all";

function renderArchive() {
  var pool = ALL.filter(function (e) { return H.inEra(e, era); }), box = $("shelves"), got = 0;
  box.innerHTML = "";
  $("era").querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.v === era); });
  SHELVES.forEach(function (s) {
    var evs = pool.filter(function (e) { return e.year >= s[0] && e.year < s[1]; }).sort(function (a, b) { return a.year - b.year; });
    if (!evs.length) return;
    var have = evs.filter(function (e) { return solved.indexOf(e.name) >= 0; });
    got += have.length;
    var shelf = el("div", "shelf"), head = el("div", "shelf-head"), row = el("div", "shelf-row");
    head.append(el("b", "", s[2]), el("span", "", have.length + " / " + evs.length + " recovered"));
    // solved first, then the locked ones
    have.concat(evs.filter(function (e) { return have.indexOf(e) < 0; })).forEach(function (e) {
      var ok = have.indexOf(e) >= 0, c = el("div", "card " + (ok ? "got" : "locked"));
      c.append(el("small", "", ok ? H.fmtYear(e.year) + " · " + H.fmtCont(e.cont) : century(e.year)), el("b", "", ok ? e.name : "Unrecovered"));
      if (ok) c.title = e.clue;
      row.appendChild(c);
    });
    shelf.append(head, row); box.appendChild(shelf);
  });
  $("archCount").textContent = got + " of " + pool.length + " events recovered in " + ERA_LABEL[era] + ". Solve puzzles to fill the shelves.";
  $("archBar").style.width = (got / pool.length * 100) + "%";
  var pct = stats.played ? Math.round(stats.won / stats.played * 100) : 0;
  $("archStats").innerHTML = "";
  [[stats.played, "Played"], [pct + "%", "Won"], [stats.streak, "Streak"], [stats.best, "Best streak"]].forEach(function (n) {
    var d = el("div"); d.append(el("b", "", n[0]), el("span", "", n[1])); $("archStats").appendChild(d);
  });
}
$("era").addEventListener("click", function (ev) {
  var v = ev.target.dataset && ev.target.dataset.v;
  if (v) { era = v; renderArchive(); }
});
renderArchive();
