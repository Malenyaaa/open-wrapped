// Story-Ablauf: Rahmen skalieren, Seiten bauen, schieben, Auftritte, Zeitbalken,
// Knöpfe, Zähler, Körnung. Zeiten und Kurven nach der Design-Studie (siehe README).

(function () {
  "use strict";

  var SEITEN = [];
  var $ = function (id) { return document.getElementById(id); };
  var rahmen = $("rahmen"), seitenBox = $("seiten"), hinweis = $("hinweis");
  var zeitbalken = $("zeitbalken"), weiter = $("weiter"), teilen = $("teilen");
  var ruhig = matchMedia("(prefers-reduced-motion: reduce)").matches;

  var T = {
    push: 550, auftritt: 650, blende: 450, versatz: 100, versatzText: 900, vorlauf: 230,
    blitz: 83, zaehl: 1950, hoehe: 874, steigen: 48
  };
  var KURVE = {
    aus: "cubic-bezier(0.3, 0.95, 0.85, 1)",
    push: "cubic-bezier(0.5, 0, 0.2, 1)"
  };
  var zahlFormat = new Intl.NumberFormat("de-DE");

  // ---------- Rahmen auf das Fenster skalieren ----------
  function skalieren() {
    var m = Math.min(innerHeight * 0.96 / 874, innerWidth * 0.96 / 402);
    rahmen.style.setProperty("--mass", m.toFixed(4));
  }
  addEventListener("resize", skalieren);
  skalieren();

  // ---------- Kubische Bézier-Kurve für JS-Zähler ----------
  function bezier(x1, y1, x2, y2) {
    function a(p1, p2) { return 1 - 3 * p2 + 3 * p1; }
    function b(p1, p2) { return 3 * p2 - 6 * p1; }
    function c(p1) { return 3 * p1; }
    function kurve(t, p1, p2) { return ((a(p1, p2) * t + b(p1, p2)) * t + c(p1)) * t; }
    function steig(t, p1, p2) { return 3 * a(p1, p2) * t * t + 2 * b(p1, p2) * t + c(p1); }
    return function (x) {
      if (x <= 0) return 0;
      if (x >= 1) return 1;
      var t = x;
      for (var i = 0; i < 8; i++) {
        var d = steig(t, x1, x2);
        if (Math.abs(d) < 1e-6) break;
        t -= (kurve(t, x1, x2) - x) / d;
      }
      return kurve(Math.min(1, Math.max(0, t)), y1, y2);
    };
  }
  var zaehlKurve = bezier(0.45, 0, 0.4, 1);

  function zaehlen(el, von, bis, dauer, fertig) {
    if (ruhig || dauer <= 0) { el.textContent = zahlFormat.format(bis); if (fertig) fertig(); return; }
    var start = performance.now();
    (function schritt(jetzt) {
      if (!el.isConnected) return;
      var p = Math.min(1, (jetzt - start) / dauer);
      el.textContent = zahlFormat.format(Math.round(von + (bis - von) * zaehlKurve(p)));
      if (p < 1) requestAnimationFrame(schritt); else if (fertig) fertig();
    })(start);
  }

  // ---------- Text: **fett** und Zeilenumbrüche, sonst nur Text ----------
  function textHtml(s) {
    var sicher = String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    return sicher.replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/\n/g, "<br>");
  }
  function el(tag, klasse, html, auftritt) {
    var e = document.createElement(tag);
    if (klasse) e.className = klasse;
    if (html != null) e.innerHTML = html;
    if (auftritt) e.dataset.a = auftritt;
    return e;
  }

  // Werkzeuge für vorlagen.js
  var HILFE = {
    el: el, textHtml: textHtml, zahlFormat: zahlFormat, zaehlen: zaehlen,
    blende: blende, melden: melden, ruhig: ruhig, KURVE: KURVE, T: T,
    bild: window.coverBild,
    weiter: function () { vor(); },
    // Auftritt später auslösen (für Seiten mit Vorspiel): Element bleibt bis dahin unsichtbar
    verstecken: function (e) { e.style.opacity = "0"; },
    auftritt: function (e, verz) {
      if (ruhig) { e.style.opacity = "1"; return; }
      setTimeout(function () {
        e.style.opacity = "";
        e.animate([{ opacity: 0, transform: "translateY(" + T.steigen + "px)" }, { opacity: 1, transform: "none" }],
          { duration: T.auftritt, easing: KURVE.aus, fill: "backwards" });
      }, verz || 0);
    }
  };

  // ---------- Vorlagen ----------
  function bauen(s) {
    var seite = el("section", "seite");
    seite.dataset.thema = s.thema;
    var feld = el("div", "feld");
    seite.appendChild(feld);
    if (s.feld && s.feld.art !== "glut" && window.Feld) {
      feld.classList.add("mit-bild");
      window.Feld.starten(feld, s.feld.art, s.feld.skala || s.thema, ruhig);
    }
    var inhalt = el("div", "inhalt");
    seite.appendChild(inhalt);

    var V = window.VORLAGEN && window.VORLAGEN[s.vorlage];
    if (V) {
      var r = V(s, inhalt, seite, HILFE) || {};
      seite._start = r.start;
      seite._eigeneZeit = !!r.eigeneZeit;
    } else if (s.vorlage === "teaser") {
      inhalt.appendChild(el("h1", "titel" + (s.satz ? " satz" : ""), textHtml(s.titel), "held"));
      if (s.text) inhalt.appendChild(el("p", "text", textHtml(s.text), "text"));
    } else if (s.vorlage === "stat") {
      var z = el("p", "zahl " + (s.art || "stat"), zahlFormat.format(s.zahl - 114), "held");
      inhalt.appendChild(z);
      if (s.text) inhalt.appendChild(el("p", "text", textHtml(s.text), "text"));
      seite._start = function () { tickern(z, s.zahl - 114, s.zahl, s.dauer * 1000); };
    } else if (s.vorlage === "held") {
      // Aufnahme 44,9–46,6 s: die Zahl steigt mit 0 von unten in die Mitte, der Titel blendet nur ein
      var ht = el("h1", "titel satz", textHtml(s.ueber));
      inhalt.appendChild(ht);
      var h = el("p", "zahl held" + (String(s.zahl).length > 2 ? " drei" : ""), "0");   // ab drei Stellen kleiner, sonst zu breit
      inhalt.appendChild(h);
      var t = el("p", "text", textHtml(s.text));
      t.style.opacity = "0";
      inhalt.appendChild(t);
      seite._eigeneZeit = true;
      seite._start = function (fertig) {
        if (!ruhig) {
          h.animate([{ transform: "translateY(320px)", opacity: 0 }, { transform: "none", opacity: 1 }],
            { duration: 600, easing: KURVE.aus, fill: "backwards" });
          ht.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 600, delay: 100, fill: "backwards" });
        }
        // Körper blendet bei 73 % des Zählens ein; der Zähler ist der Zeitbalken
        setTimeout(function () { blende(t); }, ruhig ? 0 : 250 + T.zaehl * 0.73);
        setTimeout(function () { zaehlen(h, 0, s.zahl, T.zaehl, fertig); }, ruhig ? 0 : 250);
      };
    } else if (s.vorlage === "zaehler") {
      var box = el("div", "zaehler");
      var wort = el("p", "stufenwort", textHtml(s.stufen[0].label));
      var zahl = el("p", "zahl stat", "0");
      var einheit = el("p", "einheit", textHtml(s.einheit));
      box.appendChild(wort); box.appendChild(zahl); box.appendChild(einheit);
      inhalt.appendChild(box);
      var satz = s.text ? el("p", "text zaehler-satz", textHtml(s.text)) : null;
      if (satz) { satz.style.opacity = "0"; inhalt.appendChild(satz); }
      seite._eigeneZeit = true;
      seite._start = function (fertig) { stufenZaehlen(box, wort, zahl, satz, s, fertig); };
    }
    seite._daten = s;
    return seite;
  }

  // Weltzähler: tickt in kleinen, unregelmäßigen Schritten hoch
  function tickern(e, von, bis, dauer) {
    if (ruhig) { e.textContent = zahlFormat.format(bis); return; }
    // Wie in der Aufnahme (9,5–12,8 s): die Zahl springt etwa alle 0,7 s um einige Dutzend, nicht stetig
    var start = performance.now();
    (function schritt() {
      if (!e.isConnected) return;
      var p = Math.min(1, (performance.now() - start) / dauer);
      e.textContent = zahlFormat.format(Math.round(von + (bis - von) * p));
      if (p < 1) setTimeout(schritt, 600 + Math.random() * 300);
    })();
  }

  // Minutenzähler in Stufen (Aufnahme 27,0–36,5 s): die Zahl steigt von unten in die Mitte,
  // zählt in Abschnitten bis zu den Schwellen (erster 1,5 s, dann je 0,8 s, letzter 2,2 s, dazwischen
  // 0,2 s Halt). Die Farbe läuft mit dem Wert von Hellcyan über Türkis, Lila, Lime und Orange zu
  // Koralle; das Wort wechselt mit dem erreichten Wert. Danach kommt der Satz darunter.
  var ZAEHL_FARBEN = [[0, [181, 243, 238]], [500, [79, 201, 195]], [2000, [150, 142, 241]],
                      [10000, [201, 245, 108]], [50000, [255, 184, 107]], [100000, [235, 125, 129]]];
  function zaehlFarbe(w) {
    for (var i = 1; i < ZAEHL_FARBEN.length; i++) {
      var a = ZAEHL_FARBEN[i - 1], b = ZAEHL_FARBEN[i];
      if (w <= b[0]) {
        var p = (w - a[0]) / (b[0] - a[0]);
        return "rgb(" + a[1].map(function (c, k) { return Math.round(c + (b[1][k] - c) * p); }).join(",") + ")";
      }
    }
    return "rgb(" + ZAEHL_FARBEN[ZAEHL_FARBEN.length - 1][1].join(",") + ")";
  }
  function stufenZaehlen(box, wort, zahl, satz, s, fertig) {
    var ziele = (s.schwellen || []).filter(function (w) { return w < s.zahl; }).concat([s.zahl]);
    function wortFuer(w) {
      var l = s.stufen[0].label;
      s.stufen.forEach(function (st) { if (w >= st.ab) l = st.label; });
      return l;
    }
    function setzeWort(l) {
      if (wort.textContent === l) return;
      if (ruhig) { wort.textContent = l; return; }
      // Altes Wort in 100 ms aus, neues mit Blende und Skalierung ab 0,73 in 300 ms ein
      wort.getAnimations().forEach(function (a) { a.cancel(); });
      wort.animate([
        { opacity: 1, transform: "scale(1)", offset: 0 },
        { opacity: 0, transform: "scale(1)", offset: 0.25 },
        { opacity: 0, transform: "scale(0.73)", offset: 0.25, easing: KURVE.aus },
        { opacity: 1, transform: "scale(1)", offset: 1 }
      ], { duration: 400 });
      setTimeout(function () { wort.textContent = l; }, 100);
    }
    function setze(w) {
      zahl.textContent = zahlFormat.format(w);
      box.style.color = zaehlFarbe(w);
      setzeWort(wortFuer(w));
    }
    function satzZeigen() {
      if (!satz) { fertig(); return; }
      satz.style.color = box.style.color;     // in der Farbe der Zahl
      if (ruhig) { satz.style.opacity = "1"; fertig(); return; }
      satz.animate([{ opacity: 0 }, { opacity: 1 }], { duration: T.blende, delay: 1000, fill: "both" });
      setTimeout(fertig, 1000 + T.blende);
    }
    if (ruhig) { setze(s.zahl); satzZeigen(); return; }
    setze(0);
    // von unten in die Mitte
    box.animate([{ transform: "translateY(320px)", opacity: 0 }, { transform: "none", opacity: 1 }],
      { duration: 600, easing: KURVE.aus, fill: "backwards" });
    var i = 0, von = 0;
    function abschnitt() {
      var bis = ziele[i], dauer = i === 0 ? 1500 : (i === ziele.length - 1 ? 2200 : 800), t0 = performance.now();
      (function schritt(jetzt) {
        if (!zahl.isConnected) return;
        var p = Math.max(0, Math.min(1, (jetzt - t0) / dauer));
        setze(Math.round(von + (bis - von) * (1 - Math.pow(1 - p, 3))));
        if (p < 1) { requestAnimationFrame(schritt); return; }
        von = bis; i++;
        if (i < ziele.length) setTimeout(abschnitt, 200); else satzZeigen();
      })(t0);
    }
    setTimeout(abschnitt, 300);
  }

  // ---------- Auftritte ----------
  function blende(e) {
    if (ruhig) { e.style.opacity = "1"; return; }
    e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: T.blende, easing: "linear", fill: "forwards" });
  }
  function auftritte(seite) {
    var geschw = 0;
    seite.querySelectorAll("[data-a]").forEach(function (e) {
      var art = e.dataset.a;
      if (ruhig) { e.style.opacity = "1"; return; }
      if (art === "text") {
        e.style.opacity = "0";
        e.animate([{ opacity: 0 }, { opacity: 1 }],
          { duration: T.blende, delay: T.versatzText, easing: "linear", fill: "forwards" });
      } else if (art === "kachel") {
        // Cover und Kacheln: Blende und Skalierung 0,5 → 1 in 620 ms
        e.animate([{ opacity: 0, transform: "scale(0.5)" }, { opacity: 1, transform: "none" }],
          { duration: 620, delay: (+e.dataset.v || 0) * T.versatz, easing: KURVE.aus, fill: "backwards" });
      } else {
        var verz = T.vorlauf + (art === "geschw" ? (++geschw) * T.versatz : 0);   // Aufnahme 51,0 s: Titel 230 ms nach dem Wechsel
        e.animate([{ opacity: 0, transform: "translateY(" + T.steigen + "px)" },
                   { opacity: 1, transform: "none" }],
          { duration: T.auftritt, delay: verz, easing: KURVE.aus, fill: "backwards" });
      }
    });
  }

  // ---------- Bedienteile ----------
  var balkenAnim = null, steuerZeit = null;
  function steuerungWeg() {
    clearTimeout(steuerZeit);
    [weiter, teilen].forEach(function (k) { k.getAnimations().forEach(function (a) { a.cancel(); }); k.style.visibility = "hidden"; });
    if (balkenAnim) balkenAnim.cancel();
    zeitbalken.getAnimations().forEach(function (a) { a.cancel(); });
    zeitbalken.style.opacity = "1";
    zeitbalken.style.visibility = "hidden";
  }
  function steuerungHer(mitTeilen) {
    weiter.style.visibility = "visible";
    if (mitTeilen) teilen.style.visibility = "visible";
    if (ruhig) return;
    var knopf = weiter.querySelector("button"), wort = weiter.querySelector("span");
    wort.animate([{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }],
      { duration: 480, easing: KURVE.aus, fill: "backwards" });
    knopf.animate([{ opacity: 0, transform: "scale(0.75)" }, { opacity: 1, transform: "none" }],
      { duration: 480, delay: 150, easing: KURVE.aus, fill: "backwards" });
    if (mitTeilen) teilen.animate([{ opacity: 0, transform: "translateX(-50%) scale(0.8)" },
                                   { opacity: 1, transform: "translateX(-50%)" }],
      { duration: 600, easing: KURVE.aus, fill: "backwards" });
  }
  function zeitLaeuft(sek, fertig) {
    zeitbalken.style.visibility = "visible";
    var i = zeitbalken.firstElementChild;
    if (ruhig) { i.style.transform = "scaleX(1)"; fertig(); return; }
    balkenAnim = i.animate([{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }],
      { duration: sek * 1000, easing: "linear", fill: "forwards" });
    balkenAnim.onfinish = function () {
      // Balken endet: dünner werden und ausblenden, ~110 ms später kommen die Knöpfe
      zeitbalken.animate([{ opacity: 1, transform: "scaleY(1)" }, { opacity: 0, transform: "scaleY(0.4)" }],
        { duration: T.blitz, fill: "forwards" });
      steuerZeit = setTimeout(fertig, 110);
    };
  }

  // ---------- Seitenwechsel ----------
  var nr = -1, aktuell = null, schiebt = false;
  function ansagen(s) {
    var t = [s.ueber, s.titel, s.zahl != null ? zahlFormat.format(s.zahl) : "", s.einheit, s.text]
      .filter(Boolean).join(". ").replace(/\*\*/g, "");
    $("ansage").textContent = t;
  }
  function zeige(neu, richtung) {
    if (schiebt || neu < 0 || neu >= SEITEN.length) return;
    var s = SEITEN[neu], seite = bauen(s), alt = aktuell;
    nr = neu; aktuell = seite;
    // Die Knöpfe unten gehen beim Wechsel mit der alten Seite nach oben: als Bild mitnehmen
    var fussBild = null;
    if (alt && !ruhig) {
      fussBild = rahmen.querySelector(":scope > .fuss").cloneNode(true);
      fussBild.querySelector(".zeitbalken").style.visibility = "hidden";
      fussBild.setAttribute("aria-hidden", "true");
      fussBild.querySelectorAll("[id]").forEach(function (e) { e.removeAttribute("id"); });
    }
    rahmen.dataset.thema = s.thema;
    steuerungWeg();
    seitenBox.appendChild(seite);
    ansagen(s);

    function los() {
      auftritte(seite);
      if (s.feld && s.feld.wachsen && !ruhig) {
        // Feld wächst aus einem schmalen Streifen auf (Podcast-Teaser, Aufnahme 244–246 s)
        var w = s.feld.wachsen, f = seite.querySelector(".feld");
        f.style.transformOrigin = w.x + "px " + w.y + "px";
        f.animate([{ transform: "scale(0.04, 0.02) rotate(-28deg)", opacity: 0 },
                   { transform: "scale(0.3, 0.12) rotate(-14deg)", opacity: 1, offset: 0.3 },
                   { transform: "none", opacity: 1 }],
          { duration: w.dauer || 1700, delay: w.bei || 300, easing: KURVE.aus, fill: "backwards" });
      }
      var mitTeilen = s.teilen != null ? !!s.teilen : s.vorlage !== "teaser";
      if (seite._start && seite._eigeneZeit) {
        // Die Seite hat ihre eigene Uhr (Zähler, Jahresauswahl): kein Zeitbalken
        seite._start(function () { steuerZeit = setTimeout(function () { steuerungHer(mitTeilen); }, 400); });
      } else {
        if (seite._start) seite._start();
        zeitLaeuft(s.dauer || 3, function () { steuerungHer(mitTeilen); });
      }
    }

    if (!alt || ruhig) {
      if (alt) alt.remove();
      los();
      return;
    }
    schiebt = true;
    // Aufnahme 123,1 s: die alte Seite hebt sich als Ganzes ab – Bild, Text und die Knöpfe
    // unten – und gleitet nach oben weg (Original gut 200 ms, hier auf Wunsch langsamer: 550 ms).
    // Die neue liegt still darunter und wird hell.
    // Zurück: die vorige Seite fällt von oben wieder darüber.
    if (fussBild) alt.appendChild(fussBild);
    var h = T.hoehe, oben = richtung > 0 ? alt : seite, bewegung;
    oben.classList.add("hebt");
    if (richtung > 0) {
      bewegung = alt.animate([{ transform: "none" }, { transform: "translateY(" + (-h) + "px)" }],
        { duration: T.push, easing: KURVE.push, fill: "forwards" });
      var neuesFeld = seite.querySelector(".feld");
      if (neuesFeld) neuesFeld.animate([{ opacity: 0.35 }, { opacity: 1 }], { duration: 900, easing: "ease-out" });
    } else {
      bewegung = seite.animate([{ transform: "translateY(" + (-h) + "px)" }, { transform: "none" }],
        { duration: T.push, easing: KURVE.push });
    }
    var fertigGeschoben = function () {
      if (!schiebt) return;
      alt.remove(); seite.classList.remove("hebt"); schiebt = false;
    };
    bewegung.onfinish = fertigGeschoben;
    // Sicherung, falls der Browser das Ende der Animation nicht meldet (Hintergrund-Tab)
    setTimeout(fertigGeschoben, T.push + 80);
    los();
  }

  // ---------- Hinweise (Hausregel: kein Knopf bleibt still) ----------
  var hinweisZeit = null;
  function melden(text) {
    hinweis.textContent = text;
    hinweis.hidden = false;
    clearTimeout(hinweisZeit);
    hinweisZeit = setTimeout(function () { hinweis.hidden = true; }, 3200);
  }

  function vor() {
    if (nr >= SEITEN.length - 1) { melden("Das war die letzte Seite. Mit Zurück kannst du alles noch einmal ansehen."); return; }
    hinweis.hidden = true;
    zeige(nr + 1, 1);
  }
  function zurueck() {
    if (nr <= 0) { melden("Das ist die erste Seite."); return; }
    hinweis.hidden = true;
    zeige(nr - 1, -1);
  }

  $("weiterKnopf").addEventListener("click", vor);
  $("zurueck").addEventListener("click", zurueck);
  teilen.addEventListener("click", function () {
    melden("Teilen geht hier nur als Bildschirmfoto.");
  });

  var start = $("start");
  start.addEventListener("click", function () {
    SEITEN = window.seitenBauen(window.DATEN);
    start.remove();
    // Direkt zu einer Seite: index.html#seite=12 (zählt ab 0)
    var sprung = /seite=(\d+)/.exec(location.hash);
    zeige(sprung ? Math.min(SEITEN.length - 1, +sprung[1]) : 0, 1);
  });
  addEventListener("keydown", function (e) {
    if (start.isConnected) return;
    var k = e.key;
    if (k === " " || k === "ArrowDown" || k === "PageDown" || k === "ArrowRight") {
      if (k === " " && e.target.tagName === "BUTTON") return;
      e.preventDefault(); vor();
    } else if (k === "ArrowUp" || k === "PageUp" || k === "ArrowLeft") {
      e.preventDefault(); zurueck();
    }
  });

  // Wischen (hoch = weiter) und Mausrad
  var y0 = null;
  rahmen.addEventListener("pointerdown", function (e) { y0 = e.clientY; });
  rahmen.addEventListener("pointerup", function (e) {
    if (y0 == null || start.isConnected) return;
    var d = e.clientY - y0; y0 = null;
    if (Math.abs(d) > 60) { if (d < 0) vor(); else zurueck(); }
  });
  var radRuhe = 0;
  rahmen.addEventListener("wheel", function (e) {
    if (start.isConnected || Math.abs(e.deltaY) < 30) return;
    var jetzt = Date.now();
    if (jetzt - radRuhe < 600) return;
    radRuhe = jetzt;
    if (e.deltaY > 0) vor(); else zurueck();
  }, { passive: true });

  // ---------- Körnung: feines Filmkorn, gemessen am Original (07.12.2026) ----------
  // Korn 1 pt, Streuung etwa ±2,6 Graustufen auf dunklem und ±3 auf hellem Grund, wechselt alle 167 ms.
  // Jedes Korn ist ein weißer oder schwarzer Punkt mit kleiner Deckkraft (normale Mischung),
  // so wirkt es auf hellen und dunklen Flächen gleich stark. Sechs Bilder vorab, dann im Wechsel.
  var kc = $("koernung"), kx = kc.getContext("2d");
  var KORN_STREUUNG = 0.023, KORN_BILDER = 6, KORN_TAKT = 167;
  var kornBilder = [];
  function kornBild() {
    var b = kx.createImageData(kc.width, kc.height), d = b.data;
    for (var i = 0; i < d.length; i += 4) {
      // ungefähr normalverteilt (Summe von drei Gleichverteilungen)
      var n = (Math.random() + Math.random() + Math.random() - 1.5) * 2 * KORN_STREUUNG;
      var w = n > 0 ? 255 : 0;
      d[i] = d[i + 1] = d[i + 2] = w;
      d[i + 3] = Math.min(255, Math.abs(n) * 255 * 1.0 + 0.5);
    }
    return b;
  }
  for (var kb = 0; kb < (ruhig ? 1 : KORN_BILDER); kb++) kornBilder.push(kornBild());
  var kornNr = 0;
  function koernen() { kx.putImageData(kornBilder[kornNr], 0, 0); kornNr = (kornNr + 1) % kornBilder.length; }
  koernen();
  if (!ruhig) setInterval(koernen, KORN_TAKT);

  steuerungWeg();
})();
