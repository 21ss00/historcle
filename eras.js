// eras.html: era picker + archive spotlight
document.querySelectorAll(".era-card").forEach(function (b) {
  b.onclick = function () { localStorage.hEra = b.dataset.era; location.href = "index.html#play"; };
});
document.querySelectorAll("[data-count]").forEach(function (i) {
  var v = i.dataset.count; i.textContent = ALL.filter(function (e) { return H.inEra(e, v); }).length + " events";
});

var spot;
function showSpot(e) {
  spot = e;
  $("spotClue").textContent = e.clue;
  $("spotEra").textContent = century(e.year) + " · " + H.fmtCont(e.cont);
  $("spotAns").hidden = true;
  $("spotReveal").hidden = false;
}
$("spotReveal").onclick = function () {
  $("spotAns").textContent = spot.name + ", " + H.fmtYear(spot.year);
  $("spotAns").hidden = false; $("spotReveal").hidden = true;
};
$("spotNext").onclick = function () {
  var pool = ALL.filter(function (e) { return e !== spot; });
  showSpot(pool[Math.floor(Math.random() * pool.length)]);
};
showSpot(ALL[H.hash(today() + ":spot") % ALL.length]);
