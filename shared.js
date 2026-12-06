// helpers and decoration shared by index.html, eras.html and archive.html
var ALL = EVENTS.map(H.parse);
var ERA_LABEL = { bce: "BCE", ce: "CE", all: "All of history" };
var stats = JSON.parse(localStorage.hStats || '{"played":0,"won":0,"streak":0,"best":0,"dist":[0,0,0,0,0,0,0,0]}');
var solved = JSON.parse(localStorage.hSolved || "[]");
var $ = function (id) { return document.getElementById(id); };

function el(tag, cls, text) { var d = document.createElement(tag); if (cls) d.className = cls; if (text != null) d.textContent = text; return d; }
function today() { var d = new Date(); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); }
function puzzleNo() { var d = new Date(); d.setHours(0, 0, 0, 0); return Math.round((d - new Date(2026, 0, 1)) / 864e5) + 1; }
function century(y) {
  var n = y < 0 ? Math.ceil(-y / 100) : Math.floor(y / 100) + 1;
  var suf = n % 100 > 10 && n % 100 < 14 ? "th" : ["th", "st", "nd", "rd"][n % 10] || "th";
  return n + suf + " century" + (y < 0 ? " BCE" : "");
}

function embers(c, count) {
  var ctx = c.getContext("2d"), ps = [], w, h;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  function size() { w = c.width = c.offsetWidth * devicePixelRatio; h = c.height = c.offsetHeight * devicePixelRatio; }
  size(); addEventListener("resize", size);
  for (var i = 0; i < count; i++) ps.push({ x: Math.random(), y: Math.random(), r: Math.random() * 1.8 + .4, v: Math.random() * .0006 + .0002, p: Math.random() * 6 });
  (function frame(t) {
    ctx.clearRect(0, 0, w, h);
    ps.forEach(function (p) {
      p.y -= p.v; if (p.y < -.02) { p.y = 1.02; p.x = Math.random(); }
      var x = (p.x + Math.sin(t / 3000 + p.p) * .01) * w, y = p.y * h, a = .35 + .35 * Math.sin(t / 600 + p.p);
      var g = ctx.createRadialGradient(x, y, 0, x, y, p.r * 6 * devicePixelRatio);
      g.addColorStop(0, "rgba(255,206,130," + a + ")"); g.addColorStop(1, "rgba(255,170,80,0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, p.r * 6 * devicePixelRatio, 0, 7); ctx.fill();
    });
    requestAnimationFrame(frame);
  })(0);
}

(function decorate() {
  document.querySelectorAll("canvas.embers").forEach(function (c) { embers(c, c.dataset.n ? +c.dataset.n : 40); });
  document.querySelectorAll(".puzzle-no").forEach(function (s) { s.textContent = "No. " + puzzleNo(); });
  if ($("puzzleDate")) $("puzzleDate").textContent = new Date().toLocaleDateString(undefined, { month: "short", day: "numeric" });
  var R = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"], ns = "http://www.w3.org/2000/svg";
  document.querySelectorAll(".astro-text").forEach(function (g) {
    R.forEach(function (n, i) {
      var a = i / 12 * Math.PI * 2, x = Math.sin(a) * 163, y = -Math.cos(a) * 163, t = document.createElementNS(ns, "text");
      t.setAttribute("x", x); t.setAttribute("y", y + 4); t.setAttribute("transform", "rotate(" + i * 30 + " " + x + " " + y + ")");
      t.textContent = n; g.appendChild(t);
    });
  });
  if ($("announceX")) $("announceX").onclick = function () { $("announce").remove(); };
  if ($("countdown")) (function tick() {
    var n = new Date(), mid = new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1), s = Math.max(0, Math.floor((mid - n) / 1000));
    var pad = function (x) { return String(x).padStart(2, "0"); };
    $("countdown").textContent = pad(Math.floor(s / 3600)) + ":" + pad(Math.floor(s / 60) % 60) + ":" + pad(s % 60);
    setTimeout(tick, 1000);
  })();
})();
