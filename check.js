// node historcle/check.js  — validates the event data and the scoring rules
var assert = require("assert");
var H = require("./logic.js");
require("./data2.js");
var E = require("./data.js").map(H.parse);

var names = new Set();
E.forEach(function (e) {
  var where = "bad event: " + e.name;
  assert(!names.has(e.name), "duplicate: " + e.name); names.add(e.name);
  assert(Number.isInteger(e.year) && e.year !== 0 && e.year <= 2026, where);
  e.cont.forEach(function (c) { assert(H.CONT[c], where + " cont " + c); });
  assert(H.TYPES[e.type], where + " type " + e.type);
  assert(H.DRIVERS[e.driver], where + " driver " + e.driver);
  assert(e.impact >= 1 && e.impact <= 4 && e.len >= 1 && e.len <= 5 && e.deaths >= 0 && e.deaths <= 5, where + " ranges");
  assert(e.tier === "n" || e.tier === "h", where + " tier");
  assert(e.clue && e.clue.indexOf(e.name) < 0, where + " clue");
});

var byName = {}; E.forEach(function (e) { byName[e.name] = e; });
var self = H.compare(byName["Battle of Hastings"], byName["Battle of Hastings"]);
Object.keys(self).forEach(function (k) { assert.strictEqual(self[k].c, "hit", k); });
var r = H.compare(byName["Battle of Hastings"], byName["Magna Carta"]);
assert.deepStrictEqual(r.year, { c: "miss", arrow: "up" });
assert.strictEqual(r.cont.c, "hit");
assert.strictEqual(r.type.c, "miss");
r = H.compare(byName["Black Death reaches Europe"], byName["Battle of Agincourt"]);
assert.strictEqual(r.cont.c, "near");
assert.deepStrictEqual(r.year, { c: "near", arrow: "up" });
r = H.compare(byName["Battle of Plataea"], byName["Battle of Salamis"]);
assert.strictEqual(r.year.c, "hit"); // 479 and 480 BCE share the 480-461 BCE bin

["bce", "ce"].forEach(function (era) {
  ["n", "h"].forEach(function (t) {
    var n = E.filter(function (e) { return H.inEra(e, era) && e.tier === t; }).length;
    console.log(era, t, n);
    assert(n >= 25, era + " " + t + " pool too small");
  });
});
console.log("ok,", E.length, "events");
