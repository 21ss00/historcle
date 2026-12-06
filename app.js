// the game page (index.html); needs data.js, logic.js, shared.js
var MAX = 8, CLUE_AT = 4;
var S = { era: localStorage.hEra || "all", tier: localStorage.hTier || "n", kind: "daily" };
var answer, guesses, over, sel = 0, matches = [];

function dailyKey() { return "h:" + today() + ":" + S.era + ":" + S.tier; }
function guessPool() { return ALL.filter(function (e) { return H.inEra(e, S.era); }); }
function answerPool() { return guessPool().filter(function (e) { return e.tier === S.tier; }); }
function byName(n) { return ALL.find(function (x) { return x.name === n; }); }

function newGame() {
  var pool = answerPool();
  answer = S.kind === "daily" ? pool[H.hash(dailyKey()) % pool.length] : pool[Math.floor(Math.random() * pool.length)];
  guesses = []; over = false;
  document.querySelectorAll("#grid .cell").forEach(function (c) { c.remove(); });
  $("end").hidden = true; $("clue").hidden = true; $("q").value = ""; closeList();
  if (S.kind === "daily") {
    var saved = JSON.parse(localStorage[dailyKey()] || "{}");
    if (Array.isArray(saved)) saved = { g: saved }; // older save format
    (saved.g || []).forEach(function (n) { var e = byName(n); if (e) submit(e, true); });
  }
  $("roomTitle").textContent = S.kind === "daily" ? "Puzzle No. " + puzzleNo() : "Endless round";
  $("roomLede").textContent = ERA_LABEL[S.era] + " · " + (S.tier === "h" ? "Hard, the deep cuts" : "Normal") + " · " +
    answerPool().length + " possible answers";
  refresh();
}

function save() {
  if (S.kind === "daily") localStorage[dailyKey()] = JSON.stringify({ g: guesses.map(function (g) { return g.name; }) });
}

function refresh() {
  ["era", "tier", "kind"].forEach(function (k) {
    $(k).querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.v === S[k]); });
  });
  $("count").textContent = over ? (guesses.indexOf(answer) >= 0 ? "Solved" : "Revealed") : "Guess " + (guesses.length + 1) + " of " + MAX;
  var left = CLUE_AT - guesses.length;
  $("hint").hidden = over;
  $("hint").disabled = left > 0;
  $("hint").textContent = left > 0 ? "Clue unlocks in " + left : "Read the clue";
  $("q").disabled = over;
  $("empty").hidden = guesses.length > 0;
  $("pips").innerHTML = "";
  for (var i = 0; i < MAX; i++) $("pips").appendChild(el("i", i < guesses.length ? "used" : ""));
}

function tile(text, r) {
  var d = el("div", "cell " + (r ? r.c : "name"), text);
  if (r && r.arrow) d.appendChild(el("span", "ar", r.arrow === "up" ? "↑" : "↓"));
  return d;
}

function submit(e, restoring) {
  if (over || guesses.indexOf(e) >= 0) return;
  guesses.push(e);
  var r = H.compare(e, answer), grid = $("grid");
  var row = [tile(e.name), tile(H.fmtCont(e.cont), r.cont), tile(H.fmtYear(e.year), r.year), tile(H.TYPES[e.type][0], r.type),
    tile(H.IMPACT[e.impact], r.impact), tile(H.LENGTH[e.len], r.len), tile(H.DEATHS[e.deaths], r.deaths), tile(H.DRIVERS[e.driver], r.driver)];
  var first = grid.children[8] || null; // newest guess on top, under the 8 headers
  row.forEach(function (c, i) { if (!restoring) c.style.animationDelay = i * 80 + "ms"; grid.insertBefore(c, first); });
  if (!restoring) save();
  if (e === answer || guesses.length >= MAX) finish(e === answer, restoring);
  refresh();
}

function record(won) {
  stats.played++;
  if (won) {
    stats.won++; stats.streak++; stats.best = Math.max(stats.best, stats.streak); stats.dist[guesses.length - 1]++;
    if (solved.indexOf(answer.name) < 0) solved.push(answer.name);
  } else stats.streak = 0;
  localStorage.hStats = JSON.stringify(stats);
  localStorage.hSolved = JSON.stringify(solved);
}

function finish(won, restoring) {
  over = true;
  if (!restoring) record(won);
  var end = $("end"); end.innerHTML = "";
  end.appendChild(el("p", "eyebrow", won ? "Recovered from the archive" : "The answer was"));
  end.appendChild(el("h3", "", won ? (guesses.length === 1 ? "First try. Show-off." : "Got it in " + guesses.length + ".") : "Lost to time."));
  end.appendChild(el("p", "ans", answer.name + ", " + H.fmtYear(answer.year)));
  end.appendChild(el("p", "clue2", answer.clue));
  end.appendChild(timeline());
  var share = el("button", "btn", "Copy result");
  share.onclick = function () {
    var em = { hit: "🟩", near: "🟨", miss: "⬛" };
    var lines = guesses.map(function (g) {
      var r = H.compare(g, answer);
      return ["cont", "year", "type", "impact", "len", "deaths", "driver"].map(function (k) { return em[r[k].c]; }).join("");
    });
    var label = (S.era === "all" ? "All" : ERA_LABEL[S.era]) + (S.tier === "h" ? " Hard" : "");
    var txt = "Historcle " + (S.kind === "daily" ? "No. " + puzzleNo() + " " : "") + label + " " + (won ? guesses.length : "X") + "/" + MAX + "\n" + lines.join("\n");
    navigator.clipboard.writeText(txt).then(function () { share.textContent = "Copied"; });
  };
  var again = el("button", "btn alt", "Play an endless round");
  again.onclick = function () { S.kind = "free"; newGame(); $("play").scrollIntoView(); };
  var st = el("button", "btn alt", "See stats");
  st.onclick = function () { openDialog("stats"); };
  end.append(share, again, st);
  end.hidden = false;
}

// guesses placed on a time axis, answer marked in brass
function timeline() {
  var ys = guesses.map(function (g) { return g.year; }).concat(answer.year);
  var lo0 = Math.min.apply(null, ys), hi0 = Math.max.apply(null, ys), pad = Math.max(10, (hi0 - lo0) * 0.06);
  var lo = lo0 - pad, hi = hi0 + pad;
  var pos = function (y) { return ((y - lo) / (hi - lo) * 100) + "%"; };
  var t = el("div", "timeline");
  t.appendChild(el("div", "axis"));
  var a = el("div", "ansm"); a.style.left = pos(answer.year); a.appendChild(el("span", "", H.fmtYear(answer.year))); t.appendChild(a);
  guesses.forEach(function (g) {
    if (g === answer) return;
    var d = el("div", "dot " + H.compare(g, answer).year.c); d.style.left = pos(g.year); d.title = g.name + " (" + H.fmtYear(g.year) + ")";
    t.appendChild(d);
  });
  var l = el("span", "end", H.fmtYear(lo0)); l.style.left = "0"; t.appendChild(l);
  var r = el("span", "end", H.fmtYear(hi0)); r.style.right = "0"; t.appendChild(r);
  return t;
}

// ---------- autocomplete ----------
function closeList() { $("list").hidden = true; $("q").setAttribute("aria-expanded", "false"); }
function renderList() {
  var v = $("q").value.trim().toLowerCase(), list = $("list");
  list.innerHTML = "";
  if (!v) return closeList();
  matches = guessPool().filter(function (e) { return guesses.indexOf(e) < 0 && e.name.toLowerCase().indexOf(v) >= 0; })
    .sort(function (a, b) { return a.name.toLowerCase().indexOf(v) - b.name.toLowerCase().indexOf(v) || a.name.localeCompare(b.name); })
    .slice(0, 12);
  if (!matches.length) return closeList();
  sel = Math.min(sel, matches.length - 1);
  matches.forEach(function (e, i) {
    var li = el("li", "", e.name);
    li.setAttribute("role", "option"); li.setAttribute("aria-selected", i === sel);
    li.appendChild(el("small", "", H.fmtYear(e.year)));
    li.onmousedown = function (ev) { ev.preventDefault(); pick(e); };
    list.appendChild(li);
  });
  list.hidden = false; $("q").setAttribute("aria-expanded", "true");
}
function pick(e) { $("q").value = ""; sel = 0; closeList(); submit(e); }

$("q").addEventListener("input", function () { sel = 0; renderList(); });
$("q").addEventListener("blur", closeList);
$("q").addEventListener("keydown", function (ev) {
  if ($("list").hidden) return;
  if (ev.key === "ArrowDown") { sel = (sel + 1) % matches.length; renderList(); ev.preventDefault(); }
  else if (ev.key === "ArrowUp") { sel = (sel - 1 + matches.length) % matches.length; renderList(); ev.preventDefault(); }
  else if (ev.key === "Enter") pick(matches[sel]);
  else if (ev.key === "Escape") closeList();
});
$("hint").onclick = function () { $("clue").textContent = "“" + answer.clue + "”"; $("clue").hidden = false; };

["era", "tier", "kind"].forEach(function (k) {
  $(k).addEventListener("click", function (ev) {
    var v = ev.target.dataset && ev.target.dataset.v;
    if (!v || v === S[k]) return;
    S[k] = v;
    if (k !== "kind") localStorage["h" + k[0].toUpperCase() + k.slice(1)] = v;
    newGame();
  });
});

// ---------- dialogs ----------
function openDialog(id) {
  if (id === "stats") {
    var pct = stats.played ? Math.round(stats.won / stats.played * 100) : 0;
    $("nums").innerHTML = "";
    [[stats.played, "Played"], [pct + "%", "Won"], [stats.streak, "Streak"], [stats.best, "Best streak"]].forEach(function (n) {
      var d = el("div"); d.appendChild(el("b", "", n[0])); d.appendChild(el("span", "", n[1])); $("nums").appendChild(d);
    });
    var top = Math.max.apply(null, stats.dist) || 1, last = over && guesses.indexOf(answer) >= 0 ? guesses.length : 0;
    $("dist").innerHTML = "";
    stats.dist.forEach(function (n, i) {
      var row = el("div"); row.appendChild(el("span", "", i + 1));
      var bar = el("i", i + 1 === last ? "top" : "", n); bar.style.width = Math.max(6, n / top * 100) + "%";
      row.appendChild(bar); $("dist").appendChild(row);
    });
  }
  $(id).showModal();
}
document.querySelectorAll("[data-open]").forEach(function (b) { b.onclick = function () { openDialog(b.dataset.open); }; });
document.querySelectorAll("dialog").forEach(function (d) {
  d.addEventListener("click", function (ev) { if (ev.target === d || ev.target.hasAttribute("data-close")) d.close(); });
});

(function ticker() {
  var names = ALL.map(function (e) { return e.name; }).sort(function (a, b) { return H.hash(a) - H.hash(b); }).slice(0, 40);
  var t = $("ticker");
  names.concat(names).forEach(function (n) { t.appendChild(el("span", "", n)); }); // doubled so the -50% loop is seamless
})();

newGame();
