var H = (function () {
  var CONT = { EU: "Europe", AS: "Asia", AF: "Africa", NA: "N. America", SA: "S. America", OC: "Oceania" };
  // [label, family] - same family scores yellow
  var TYPES = {
    battle: ["Battle / attack", "conflict"], war: ["War", "conflict"], conquest: ["Conquest / sack", "conflict"],
    revolt: ["Revolt / revolution", "conflict"], massacre: ["Massacre / persecution", "conflict"],
    treaty: ["Treaty / pact", "politics"], reform: ["Law / reform", "politics"], founding: ["Founding / independence", "politics"],
    death: ["Death / assassination", "politics"], crisis: ["Crisis / collapse", "politics"],
    disaster: ["Disaster", "catastrophe"], epidemic: ["Epidemic", "catastrophe"], famine: ["Famine", "catastrophe"],
    discovery: ["Discovery / invention", "culture"], expedition: ["Expedition", "culture"], religion: ["Religious event", "culture"],
    construction: ["Construction", "culture"], culture: ["Culture / sport", "culture"]
  };
  var DRIVERS = { power: "Power & land", faith: "Religion", wealth: "Money & trade", ideas: "Ideas & rights", nature: "Nature & accident" };
  var IMPACT = ["", "Local", "Regional", "Continental", "Global"];
  var LENGTH = ["", "Days–weeks", "Months", "Years", "Decades", "50+ years"];
  var DEATHS = ["Under 100", "100–1k", "1k–10k", "10k–100k", "100k–1M", "1M+"];

  function parse(a) {
    return { name: a[0], year: a[1], cont: a[2].split("+"), type: a[3], impact: a[4], len: a[5], deaths: a[6], driver: a[7], tier: a[8], clue: a[9] };
  }
  function fmtYear(y) { return y < 0 ? -y + " BCE" : y < 1000 ? y + " CE" : String(y); }
  function fmtCont(c) { return c.length === 6 ? "Worldwide" : c.map(function (k) { return CONT[k]; }).join(" + "); }
  function ord(g, a) {
    if (g === a) return { c: "hit" };
    return { c: Math.abs(g - a) === 1 ? "near" : "miss", arrow: a > g ? "up" : "down" };
  }
  function compare(g, a) {
    var shared = g.cont.filter(function (k) { return a.cont.indexOf(k) >= 0; }).length;
    var sameSet = shared === g.cont.length && shared === a.cont.length;
    var year = Math.floor(g.year / 20) === Math.floor(a.year / 20) ? { c: "hit" }
      : { c: Math.abs(g.year - a.year) <= 100 ? "near" : "miss", arrow: a.year > g.year ? "up" : "down" };
    return {
      cont: { c: sameSet ? "hit" : shared ? "near" : "miss" },
      year: year,
      type: { c: g.type === a.type ? "hit" : TYPES[g.type][1] === TYPES[a.type][1] ? "near" : "miss" },
      impact: ord(g.impact, a.impact),
      len: ord(g.len, a.len),
      deaths: ord(g.deaths, a.deaths),
      driver: { c: g.driver === a.driver ? "hit" : "miss" }
    };
  }
  function inEra(e, era) { return era === "bce" ? e.year < 0 : era === "ce" ? e.year > 0 : true; }
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; }

  return { CONT: CONT, TYPES: TYPES, DRIVERS: DRIVERS, IMPACT: IMPACT, LENGTH: LENGTH, DEATHS: DEATHS,
    parse: parse, fmtYear: fmtYear, fmtCont: fmtCont, compare: compare, inEra: inEra, hash: hash };
})();
if (typeof module !== "undefined") module.exports = H;
