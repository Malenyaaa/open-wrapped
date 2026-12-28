// Hintergrundfelder: ein weiches Intensitätsfeld 0..1, gerechnet auf einem groben Raster,
// über die 8-stufige Farbskala des Themas eingefärbt und weich hochskaliert. So entstehen
// die Konturbänder wie bei einem Wärmebild. Fünf Arten nach der Design-Studie (siehe README),
// abgeglichen an Standbildern der eigenen Aufnahme. Eigene Formeln.
//
//   window.Feld.starten(behaelter, art, skala, ruhig)
//     art:   "boegen" | "ringe" | "blasen" | "faecher" | "portal"
//     skala: "lilac" | "coral" | "lime" (Farbskala, kann vom Textthema abweichen)

(function () {
  "use strict";

  var B = 402, H = 874;          // Rahmen in pt
  var RB = 101, RH = 220;        // Raster (etwa 4 pt je Zelle)
  var SX = B / RB, SY = H / RH;
  var SCHLEIFE = 5400;           // loop-field

  function glatt(a, b, x) { var t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }
  function gauss(d, w) { return Math.exp(-(d * d) / (w * w)); }
  var TAU = Math.PI * 2;

  // Mitte frei halten: Band y 300–600 auf 12 %
  function mitte(y) { return 1 - 0.88 * glatt(250, 320, y) * (1 - glatt(580, 650, y)); }

  // ---------- Feldarten: f(x, y, t) mit t = Phase 0..1 der Schleife ----------

  // Bögen: Kuppeln oben, Schalen unten; laufen vom Rand zur Mitte, schrumpfen, verblassen
  function boegen(x, y, t) {
    var dx = x - B / 2, summe = 0;
    for (var k = 0; k < 5; k++) {
      var s = ((k + t) / 5) % 1;                    // Alter des Bogens
      var rx = 235 * (1 - 0.74 * s);
      var u = dx / rx;
      if (u * u >= 1) continue;
      var kante = Math.pow(1 - u * u, 0.7);         // an den Enden dünner und blasser
      var bogen = 42 * (1 - 0.5 * s) * u * u;       // Durchhang zu den Seiten
      var dicke = 17 * (1 - 0.4 * s) * (0.6 + 0.4 * kante);
      var staerke = 1.25 * Math.pow(1 - s, 0.8) * glatt(0, 0.1, s) * kante;
      var yo = 34 + 215 * s + bogen;                // oben: Kuppel
      var yu = H - 34 - 215 * s - bogen;            // unten: Schale
      // Kern als schmales Band, dazu ein breiter violetter Hof
      var o = Math.max(gauss(y - yo, dicke), 0.45 * gauss(y - yo, dicke * 2.4));
      var un = Math.max(gauss(y - yu, dicke), 0.45 * gauss(y - yu, dicke * 2.4));
      summe = Math.max(summe, staerke * Math.max(o, un));   // Maximum: Bögen bleiben getrennt
    }
    return summe;
  }

  // Ringe: ein großer Ring quer über den oberen Rand, unten rechts eine Scheibe,
  // deren Bänder sich langsam zusammenziehen
  function ringe(x, y, t) {
    // Band aus mehreren Streifen: breite Hülle mal Welle quer zum Band
    function band(d, r, breite, phase) {
      var q = d - r;
      return gauss(q, breite) * (0.66 + 0.34 * Math.cos(TAU * (q / 34 - phase)));
    }
    var d1 = Math.hypot(x + 160, y + 420);
    var oben = band(d1, 560 + 12 * Math.sin(TAU * t), 80, t);
    var d2 = Math.hypot(x - 560, y - 1040);
    var unten = band(d2, 430 + 14 * Math.sin(TAU * t + 1.3), 70, -t);
    return Math.max(oben, unten);
  }

  // Blasen: verschachtelte Kontur-„Augen“ entlang einer Diagonale, wogend
  var BLASEN = [
    [-20, 70, 120, 62], [190, 10, 95, 50], [370, 140, 115, 58], [120, 250, 80, 40],
    [40, 780, 110, 56], [300, 840, 125, 62], [440, 600, 95, 48], [250, 660, 70, 36]
  ];
  function blasen(x, y, t) {
    var summe = 0, w = TAU * t;
    for (var i = 0; i < BLASEN.length; i++) {
      var b = BLASEN[i];
      var cx = b[0] + 16 * Math.sin(w + i * 1.7), cy = b[1] + 12 * Math.cos(w + i * 2.3);
      var dx = x - cx, dy = y - cy;
      var u = dx * 0.906 + dy * 0.423, v = -dx * 0.423 + dy * 0.906; // um 25° gedreht
      summe += Math.exp(-(u * u) / (b[2] * b[2]) - (v * v) / (b[3] * b[3]));
    }
    return summe * 1.05;
  }

  // Fächer: geneigte Blütenblätter im unteren Band, Abstand etwa 90 pt
  function faecher(x, y, t) {
    var summe = 0;
    for (var k = -1; k < 5; k++) {
      var cx = k * 100 + 30 + 10 * Math.sin(TAU * t + k);
      var winkel = 0.38 + 0.05 * Math.sin(TAU * t + k * 0.9);
      var dx = x - cx, dy = y - (H + 30);
      var c = Math.cos(winkel), s = Math.sin(winkel);
      var u = dx * c + dy * s, v = -dx * s + dy * c;
      summe = Math.max(summe, Math.exp(-(u * u) / (30 * 30) - (v * v) / (330 * 330)));
    }
    return summe * 1.02;
  }

  // Portal: Stadionform 315 × 607, Bänder folgen der Kontur, eine Farbwelle läuft herum
  function portal(x, y, t) {
    var hw = 157.5, hh = 303.5, r = hw;
    var px = Math.abs(x - B / 2), py = Math.abs(y - 470);
    var qy = Math.max(py - (hh - r), 0);
    var sd = Math.hypot(px, qy) - r;                      // < 0 innen
    var winkel = Math.atan2(y - 470, x - B / 2);
    var welle = 0.82 + 0.18 * Math.sin(2 * winkel - TAU * t);
    var kontur = gauss(sd, 7) * 0.62;
    if (sd < 0) return kontur * welle;
    var aussen = Math.exp(-sd / 75) * 0.82 * (0.72 + 0.28 * Math.cos(TAU * (sd / 48 - t))) * glatt(0, 14, sd);
    return Math.max(kontur, aussen) * welle;
  }

  // Warp: Lichtstreifen schießen aus der Mitte nach außen und werden dabei länger (Aufnahme 330–337 s).
  // Jeder Streifen braucht etwa 1,5 s vom Kern bis über den Rand.
  var STREIFEN = [];
  (function () {
    var z = 7;
    function zufall() { z = (z * 16807) % 2147483647; return z / 2147483647; }
    for (var k = 0; k < 34; k++) STREIFEN.push([zufall() * TAU, zufall(), 0.75 + zufall() * 0.5]);
  })();
  function warp(x, y, t) {
    var dx = x - B / 2, dy = y - 437, rho = Math.hypot(dx, dy), phi = Math.atan2(dy, dx), summe = 0;
    for (var k = 0; k < STREIFEN.length; k++) {
      var s = STREIFEN[k], f = (t * 3.6 * s[2] + s[1]) % 1;
      var r = Math.pow(f, 1.7) * 720, laenge = 14 + r * 0.32, breite = 4 + r * 0.03;
      var dp = phi - s[0];
      var c = Math.cos(dp);
      if (c <= 0) continue;
      var u = rho * c - r, v = rho * Math.sin(dp);
      if (u > laenge * 2.5 || u < -laenge * 2.5) continue;
      summe = Math.max(summe, gauss(u, laenge) * gauss(v, breite) * glatt(0, 0.12, f) * 1.15);
    }
    return summe;
  }

  var ARTEN = { boegen: boegen, ringe: ringe, blasen: blasen, faecher: faecher, portal: portal, warp: warp };

  // ---------- Farbskala aus den CSS-Variablen des Themas ----------
  var skalen = {};
  function hex(s) {
    s = s.trim().replace("#", "");
    return [parseInt(s.slice(0, 2), 16), parseInt(s.slice(2, 4), 16), parseInt(s.slice(4, 6), 16)];
  }
  function skala(name) {
    if (skalen[name]) return skalen[name];
    var probe = document.createElement("span");
    probe.dataset.thema = name;
    probe.style.display = "none";
    document.body.appendChild(probe);
    var cs = getComputedStyle(probe), stopps = [];
    for (var i = 1; i <= 8; i++) stopps.push(hex(cs.getPropertyValue("--r" + i)));
    probe.remove();
    // 256 Einträge: unten transparent (Grund scheint durch), dann r1 … r8
    var lut = new Uint8ClampedArray(256 * 4), boden = 0.07;
    for (var j = 0; j < 256; j++) {
      var v = j / 255, a = glatt(boden, boden + 0.16, v);
      var p = Math.max(0, (v - boden) / (1 - boden)) * 7, n = Math.min(6, Math.floor(p)), f = p - n;
      var c0 = stopps[n], c1 = stopps[n + 1];
      lut[j * 4] = c0[0] + (c1[0] - c0[0]) * f;
      lut[j * 4 + 1] = c0[1] + (c1[1] - c0[1]) * f;
      lut[j * 4 + 2] = c0[2] + (c1[2] - c0[2]) * f;
      lut[j * 4 + 3] = 255 * a;
    }
    return (skalen[name] = lut);
  }

  // ---------- Zeichnen ----------
  function starten(behaelter, art, skalaName, ruhig) {
    var f = ARTEN[art];
    if (!f) return;
    var lut = skala(skalaName);
    var cv = document.createElement("canvas");
    cv.width = RB; cv.height = RH;
    cv.className = "feld-bild";
    behaelter.appendChild(cv);
    var cx = cv.getContext("2d"), bild = cx.createImageData(RB, RH), d = bild.data;
    var mitMitte = art !== "portal" && art !== "warp";
    var start = performance.now();

    function zeichnen(jetzt) {
      var t = ((jetzt - start) % SCHLEIFE) / SCHLEIFE;
      for (var j = 0, o = 0; j < RH; j++) {
        var y = (j + 0.5) * SY, m = mitMitte ? mitte(y) : 1;
        for (var i = 0; i < RB; i++, o += 4) {
          var v = f((i + 0.5) * SX, y, t) * m;
          var k = (v >= 1 ? 255 : v <= 0 ? 0 : (v * 255) | 0) * 4;
          d[o] = lut[k]; d[o + 1] = lut[k + 1]; d[o + 2] = lut[k + 2]; d[o + 3] = lut[k + 3];
        }
      }
      cx.putImageData(bild, 0, 0);
    }

    zeichnen(start + SCHLEIFE * 0.3);
    if (ruhig) return;
    var zuletzt = 0;
    var gesehen = false;
    (function schleife(jetzt) {
      // erst anhalten, wenn das Bild einmal auf der Seite hing und jetzt weg ist (Seite gewechselt)
      if (cv.isConnected) gesehen = true; else if (gesehen) return;
      if (jetzt - zuletzt >= 32) { zeichnen(jetzt); zuletzt = jetzt; } // etwa 30 Bilder/s genügen
      requestAnimationFrame(schleife);
    })(performance.now());
  }

  window.Feld = { starten: starten, arten: Object.keys(ARTEN) };
})();
