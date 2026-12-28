// Platzhalter statt echter Cover und Fotos: Diese Datei zeichnet zu jedem Namen ein eigenes Bild, gleiche Namen bekommen immer die gleichen Farben und Formen.
(function () {
  "use strict";
  var PAARE = [["#2b1d6b", "#968ef1", "#c9f56c"], ["#7a1f2b", "#eb7d81", "#ffd0a8"], ["#0f4b4a", "#4fc9c3", "#dffaf6"],
    ["#33480f", "#c9f56c", "#1c1c1c"], ["#5a2a0c", "#ffb86b", "#7a1f2b"], ["#1a2f6e", "#7fa6ff", "#ffb5c5"]];
  var ablage = {};
  function streu(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; }
  function sicher(s) { return s.replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function kuerzen(s, n) { var z = Array.from(s); return z.length > n ? z.slice(0, n - 1).join("") + "…" : s; }
  function umbrechen(s) {
    var zeilen = [""];
    s.split(/\s+/).forEach(function (w) {
      var l = zeilen.length - 1;
      if (zeilen[l] && (zeilen[l] + " " + w).length > 12) zeilen.push(w); else zeilen[l] = (zeilen[l] + " " + w).trim();
    });
    if (zeilen.length > 3) zeilen = [zeilen[0], zeilen[1], zeilen[2] + " …"];
    return zeilen.map(function (z) { return kuerzen(z, 14); });
  }

  window.coverBild = function (name) {
    var e = (window.DATEN.bilder || {})[name] || ["", ""], person = !e[1];
    var k = e.join("\n") + (e[0] ? "" : name);
    if (ablage[k]) return ablage[k];
    var h = streu(k), f = PAARE[h % PAARE.length], r = 70 + (h >>> 4) % 90, x = 60 + (h >>> 9) % 280, y = 40 + (h >>> 14) % 170, form = "";
    if ((h >>> 20) % 3 === 0) for (var i = 4; i > 0; i--) form += '<circle cx="' + x + '" cy="' + y + '" r="' + r * i * 0.45 + '" fill="none" stroke="' + f[1] + '" stroke-width="16"/>';
    else if ((h >>> 20) % 3 === 1) form = '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + f[1] + '"/><circle cx="' + (x + r * 0.6) + '" cy="' + (y + r * 0.4) + '" r="' + r * 0.55 + '" fill="' + f[2] + '"/>';
    else for (var b = 0; b < 6; b++) form += '<rect x="' + b * 70 + '" y="' + (streu(k + b) % 170) + '" width="42" height="400" fill="' + (b % 3 ? f[1] : f[2]) + '" opacity=".8"/>';
    var schrift = ' font-family="Unbounded, Archivo, sans-serif" fill="#fff"', text = "";
    if (e[0] && person) {
      var kz = e[0].split(/\s+/).map(function (w) { return Array.from(w)[0]; }).filter(Boolean).slice(0, 2).join("").toUpperCase();
      text = '<rect width="400" height="400" fill="' + f[0] + '" opacity=".45"/><text x="200" y="252" font-size="150" font-weight="800" text-anchor="middle"' + schrift + ">" + sicher(kz) + "</text>";
    } else if (e[0]) {
      var zl = umbrechen(e[0]);
      text = '<rect y="190" width="400" height="210" fill="' + f[0] + '" opacity=".82"/>' + zl.map(function (z, n) {
        return '<text x="24" y="' + (354 - (zl.length - 1 - n) * 44) + '" font-size="36" font-weight="800"' + schrift + ">" + sicher(z) + "</text>";
      }).join("") + '<text x="24" y="384" font-size="20"' + schrift + ">" + sicher(kuerzen(e[1], 30)) + "</text>";
    }
    return ablage[k] = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400"><rect width="400" height="400" fill="' +
      f[0] + '"/>' + form + text + "</svg>");
  };
})();
