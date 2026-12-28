// Vorlagen für Schritt 3: jede baut ihren Inhalt in "inhalt" und gibt optional
//   { start: function (fertig) {…}, eigeneZeit: true }
// zurück. Ohne eigeneZeit läuft der Zeitbalken mit s.dauer.
// Maße und Zeiten nach der Design-Studie (siehe README) und einer eigenen Bildschirmaufnahme.

(function () {
  "use strict";

  var V = {};

  function bildEl(H, name, klasse, verz) {
    var img = H.el("img", klasse);
    img.src = H.bild(name);
    img.alt = "";
    img.decoding = "async";
    img.dataset.a = "kachel";
    if (verz) img.dataset.v = verz;
    return img;
  }

  // ---------- Medienkarte: Cover/Foto, Überzeile, Titel, Künstler, Text ----------
  // s.bild, s.rund, s.rang, s.datum, s.ueber, s.titel, s.kuenstler, s.text, s.titelZuerst, s.stapel
  V.medien = function (s, inhalt, seite, H) {
    inhalt.className = "inhalt medien" + (s.titelZuerst ? " titel-zuerst" : "") + (s.grossTitel ? " gross-titel" : "");
    var kopf = H.el("div", "medien-kopf");
    if (s.datum) kopf.appendChild(H.el("p", "medien-datum", H.textHtml(s.datum), "held"));
    if (s.rang) kopf.appendChild(H.el("p", "medien-rang", String(s.rang), "held"));
    if (s.ueber) kopf.appendChild(H.el("p", "ueber", H.textHtml(s.ueber), "geschw"));
    kopf.appendChild(H.el("h1", "titel medien-titel", H.textHtml(s.titel), "geschw"));
    if (s.kuenstler) kopf.appendChild(H.el("p", "medien-kuenstler", H.textHtml(s.kuenstler), "geschw"));

    var bildBox = null;
    if (s.bild) {
      bildBox = H.el("div", "medien-bild" + (s.rund ? " rund" : "") + (s.stapel ? " stapel" : "") + (s.gross ? " gross" : ""));
      bildBox.appendChild(bildEl(H, s.bild));
    }
    // Hörbuch: gesetztes Cover aus Titel und Autor*in
    if (s.buch) {
      bildBox = H.el("div", "medien-bild buch");
      bildBox.innerHTML = '<span class="buch-cover"><b>' + H.textHtml(s.buch.titel) + "</b><i>" + H.textHtml(s.buch.autor) + "</i></span>";
      bildBox.dataset.a = "kachel";
    }
    // Verbindung: Avatar und Twin-Zeichen statt eines Covers
    if (s.verbunden) {
      bildBox = H.el("div", "verbunden");
      bildBox.innerHTML = '<img alt="" src="' + H.bild(s.verbunden) + '"><span class="twin-zeichen"><span></span><span></span></span>';
      bildBox.dataset.a = "kachel";
    }
    // Countdown: kein Cover im Text, sondern Suche über die Cover-Wand und der Song als Hintergrund
    if (s.vorspiel === "suche") {
      inhalt.classList.add("countdown");
      inhalt.appendChild(kopf);
      var textC = s.text ? H.el("p", "text", H.textHtml(s.text)) : null;
      if (textC) inhalt.appendChild(textC);
      var teileC = Array.prototype.slice.call(kopf.children);
      teileC.forEach(function (e) { delete e.dataset.a; });
      if (textC) teileC.push(textC);
      sucheVorspiel(s, inhalt, seite, H, teileC);
      return;
    }
    // Überschrift über dem Bild, Titel und Künstler darunter (Bibliothek des Zwillings)
    if (s.oben) inhalt.appendChild(H.el("h1", "titel", H.textHtml(s.oben), "held"));
    if (s.titelZuerst) {
      inhalt.appendChild(kopf);
      if (bildBox) inhalt.appendChild(bildBox);
    } else {
      if (bildBox) inhalt.appendChild(bildBox);
      inhalt.appendChild(kopf);
    }
    var textEl = null;
    if (s.text) { textEl = H.el("p", "text", H.textHtml(s.text), s.vorspiel ? null : "text"); inhalt.appendChild(textEl); }
    if (s.uhr && bildBox) {
      var teileU = Array.prototype.slice.call(kopf.children);
      if (textEl) teileU.push(textEl);
      teileU.forEach(function (e) { delete e.dataset.a; });
      bildBox.querySelectorAll("[data-a]").forEach(function (x) { delete x.dataset.a; });
      return { start: uhrVorspiel(s, seite, H, bildBox, teileU) };
    }
    if (s.vorspiel === "herz") {
      [kopf, bildBox].forEach(function (e) { if (e) e.querySelectorAll("[data-a]").forEach(function (x) { delete x.dataset.a; }); });
      return herzVorspiel(inhalt, seite, H, [bildBox, kopf, textEl].filter(Boolean));
    }
  };

  // ---------- Erster Song: Vorspann mit Uhr (Aufnahme 14,7–19,0 s) ----------
  // Das Cover füllt oben die Seite, darunter „Fangen wir ganz von vorne an“, Datum und 00:00.
  // Bei 1,6 s läuft die Uhr in 0,5 s auf die Startzeit, hält, bei 3,3 s schrumpft das Cover an
  // seinen Platz und die Texte der Seite kommen.
  function uhrVorspiel(s, seite, H, bildBox, teile) {
    var u = s.uhr;
    var voll = H.el("img", "uhr-voll"); voll.alt = ""; voll.src = H.bild(s.bild);
    var block = H.el("div", "uhr-vorspann");
    block.innerHTML = '<p class="uhr-text">' + H.textHtml(u.text) + '</p><p class="uhr-datum">' + H.textHtml(u.datum) +
      '</p><p class="uhr-zeit">' + u.uhrVon + "</p>";
    seite.appendChild(voll); seite.appendChild(block);
    var zeit = block.querySelector(".uhr-zeit");
    bildBox.style.visibility = "hidden";
    bildBox.classList.add("uhr-ziel");   // gleicher Schatten unten wie das schrumpfende Bild, damit er bleibt statt zu springen
    teile.forEach(function (e) { H.verstecken(e); });
    function minuten(hhmm) { var p = hhmm.split(":"); return +p[0] * 60 + +p[1]; }
    function hhmm(m) { return String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0"); }
    var von = minuten(u.uhrVon), bis = minuten(u.uhrBis);
    var fertig = false;
    function ende() {
      if (fertig) return;
      fertig = true;
      voll.remove(); block.remove();
      bildBox.style.visibility = "";
      teile.forEach(function (e, i) { H.auftritt(e, 150 + i * H.T.versatz); });
    }
    return function () {
      if (H.ruhig) { zeit.textContent = u.uhrBis; ende(); return; }
      block.animate([{ opacity: 0, transform: "translateY(" + H.T.steigen / 2 + "px)" }, { opacity: 1, transform: "none" }],
        { duration: H.T.auftritt, delay: 200, easing: H.KURVE.aus, fill: "backwards" });
      setTimeout(function () {
        var t0 = performance.now();
        (function ticken(jetzt) {
          if (!seite.isConnected) return;
          var p = Math.max(0, Math.min(1, (jetzt - t0) / 500));
          zeit.textContent = hhmm(Math.round(von + (bis - von) * (1 - Math.pow(1 - p, 3))));
          if (p < 1) requestAnimationFrame(ticken);
        })(t0);
      }, 1600);
      setTimeout(function () {
        if (!seite.isConnected) return;
        // Cover vom vollen Bild auf seinen Platz (Lage erst jetzt messen, die Seite ist eingehängt)
        var r = seite.getBoundingClientRect(), z = bildBox.getBoundingClientRect(), k = r.width / 402;
        var ziel = { left: (z.left - r.left) / k + "px", top: (z.top - r.top) / k + "px",
                     width: z.width / k + "px", height: z.height / k + "px" };
        block.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: "forwards" });
        voll.animate([{ left: "0px", top: "0px", width: "402px", height: "620px" }, ziel],
          { duration: 450, easing: "cubic-bezier(0.45, 0, 0.2, 1)", fill: "forwards" }).onfinish = ende;
        setTimeout(ende, 520);   // Sicherung, falls das Ende der Animation nicht gemeldet wird
      }, 3300);
    };
  }

  // ---------- Countdown-Vorspiel „Suche“ (Aufnahme 97,8–100,6 s, 108,5 s und 116,5 s) ----------
  // Eine dunkle Wand aus kleinen Covern, ein heller Fleck sucht darüber (0–2,6 s), läuft in der
  // Mitte zusammen, das Cover des Songs wächst (2,6–3,25 s) und hält gut 1 s. Dann füllt der Song den
  // Hintergrund (im Original sein Video, hier das Cover groß und dunkel) und der Text steigt auf.
  var WAND_ZELLE = 36, WAND_KACHEL = 26;
  function sucheVorspiel(s, inhalt, seite, H, teile) {
    var B = 402, HO = 874, MX = B / 2, MY = 400;
    var grund = H.el("div", "song-grund");
    var gImg = H.el("img"); gImg.alt = ""; gImg.src = H.bild(s.bild);
    grund.appendChild(gImg);
    seite.insertBefore(grund, inhalt);
    var ebene = H.el("div", "suche");
    var cv = H.el("canvas"); cv.width = B; cv.height = HO;
    var ziel = H.el("img", "suche-ziel"); ziel.alt = ""; ziel.src = H.bild(s.bild);
    ebene.appendChild(cv); ebene.appendChild(ziel);
    seite.insertBefore(ebene, inhalt);
    teile.forEach(function (e) { H.verstecken(e); });

    function zeigen() {
      grund.style.opacity = "1";
      teile.forEach(function (e, i) { H.auftritt(e, i * H.T.versatz); });
    }
    if (H.ruhig) { ebene.remove(); zeigen(); return; }

    // Kacheln: jede mit einem zufälligen Cover aus Songs und Alben
    var namen = [];
    for (var n = 1; n <= 20; n++) namen.push("song-" + n, "album-" + n);
    var bilder = namen.map(function (nm) { var im = new Image(); im.src = H.bild(nm); return im; });
    var kacheln = [];
    for (var y = -WAND_ZELLE / 2; y < HO + WAND_ZELLE; y += WAND_ZELLE) {
      for (var x = -WAND_ZELLE / 3; x < B + WAND_ZELLE; x += WAND_ZELLE) {
        kacheln.push({ x: x, y: y, b: bilder[Math.floor(Math.random() * bilder.length)] });
      }
    }
    // Weg des Flecks: unten links, nach oben, nach rechts, in die Mitte
    var weg = [[110, 600], [150, 300], [290, 260], [300, 470], [MX, MY]];
    function fleck(p) {
      var k = Math.min(weg.length - 2, Math.floor(p * (weg.length - 1)));
      var f = p * (weg.length - 1) - k, e = f * f * (3 - 2 * f);
      return [weg[k][0] + (weg[k + 1][0] - weg[k][0]) * e, weg[k][1] + (weg[k + 1][1] - weg[k][1]) * e];
    }
    var cx = cv.getContext("2d"), t0 = performance.now(), gesehen = false;
    var SUCHE = 2600, ZUSAMMEN = 650, HALTEN = 1100;
    (function malen(jetzt) {
      // Die Seite hängt beim ersten Aufruf noch nicht im Dokument: erst nach dem Einhängen abbrechen
      if (seite.isConnected) gesehen = true; else if (gesehen) return;
      // Der Zeitstempel des ersten Bildes kann vor t0 liegen: nie negativ rechnen, sonst greift fleck() vor den Weg
      var t = Math.max(0, jetzt - t0);
      var p = Math.min(1, t / SUCHE);
      var z = Math.max(0, Math.min(1, (t - SUCHE) / ZUSAMMEN));   // 0 → 1 beim Zusammenlaufen
      var pos = fleck(p), r = 95 * (1 - z) + 20;
      cx.clearRect(0, 0, B, HO);
      for (var i = 0; i < kacheln.length; i++) {
        var kc = kacheln[i];
        var dx = kc.x + WAND_ZELLE / 2 - pos[0], dy = kc.y + WAND_ZELLE / 2 - pos[1];
        var d = Math.sqrt(dx * dx + dy * dy), nah = Math.max(0, 1 - d / r);
        var a = 0.05 + 0.95 * nah * nah * (1 - z), g = WAND_KACHEL * (1 + 0.3 * nah * (1 - z));
        if (!kc.b.complete || !kc.b.naturalWidth) { cx.globalAlpha = 0.06; cx.fillStyle = "#888"; cx.fillRect(kc.x, kc.y, WAND_KACHEL, WAND_KACHEL); continue; }
        cx.globalAlpha = a;
        cx.drawImage(kc.b, kc.x + (WAND_KACHEL - g) / 2, kc.y + (WAND_KACHEL - g) / 2, g, g);
      }
      cx.globalAlpha = 1;
      if (t < SUCHE + ZUSAMMEN + HALTEN) requestAnimationFrame(malen);
    })(t0);
    // Das Ziel-Cover wächst in der Mitte aus Kachelgröße
    ziel.animate([{ transform: "scale(0.18)", opacity: 0 }, { transform: "scale(0.25)", opacity: 1, offset: 0.2 }, { transform: "none", opacity: 1 }],
      { duration: ZUSAMMEN + 150, delay: SUCHE - 150, easing: H.KURVE.aus, fill: "backwards" });
    var aus = SUCHE + ZUSAMMEN + HALTEN;
    ebene.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 600, delay: aus, fill: "forwards" })
      .onfinish = function () { ebene.remove(); };
    grund.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 800, delay: aus, fill: "backwards" });
    setTimeout(function () { if (seite.isConnected) zeigen(); }, aus + 300);
  }

  // ---------- Rangliste (Top-Genres): Platz 1 spielt von selbst, die anderen tippt man an ----------
  // Aufnahme 59–77 s: die spielende Zeile ist weiß mit kleinem Pegel, die anderen zeigen ein
  // Dreieck. Jedes Tippen spielt den nächsten Song des Genres (oben in der Pille) und wechselt
  // die Farbe. Ton gibt es hier nicht – nur die Anzeige, was laufen würde.
  var FARBFOLGE = ["lime", "coral", "lilac"];
  V.rangliste = function (s, inhalt, seite, H) {
    inhalt.className = "inhalt rangliste";
    inhalt.appendChild(H.el("h1", "titel", H.textHtml(s.titel), "held"));
    var pille = null;
    if (s.songs) {
      pille = H.el("p", "laeuft-pille", "", "text");
      pille.setAttribute("aria-live", "polite");
      seite.appendChild(pille);
    }
    var ol = H.el("ol", "rang-zeilen");
    var naechster = s.liste.map(function () { return 0; });
    var zeilen = s.liste.map(function (name, i) {
      var li = H.el("li", "rang-zeile");
      li.dataset.a = "geschw";
      var knopf = H.el("button", "rang-knopf");
      knopf.type = "button";
      knopf.innerHTML = '<span class="rang-nr">' + (i + 1) + '</span><span class="rang-name">' +
        H.textHtml(name) + '</span><span class="rang-zeichen" aria-hidden="true"><i></i><i></i><i></i></span>';
      knopf.appendChild(H.el("span", "rang-hinweis", H.textHtml(s.hinweis || "")));
      li.appendChild(knopf);
      ol.appendChild(li);
      knopf.addEventListener("click", function (e) { e.stopPropagation(); spielen(i, true); });
      return li;
    });
    inhalt.appendChild(ol);
    var farbe = FARBFOLGE.indexOf(s.thema);
    function spielen(i, vonHand) {
      zeilen.forEach(function (z, k) {
        z.classList.toggle("aktiv", k === i);
        z.querySelector(".rang-knopf").setAttribute("aria-label", s.liste[k] + (k === i ? ", läuft – für einen anderen Song tippen" : ", abspielen"));
      });
      if (vonHand) {
        // Jedes Genre hat seine feste Farbe (s.farben, auf Wunsch statt Zufall wie in der Aufnahme);
        // ohne Angabe reihum durch die Themen
        var neu = (s.farben && s.farben[i]) || FARBFOLGE[(farbe + 1) % FARBFOLGE.length];
        farbe = FARBFOLGE.indexOf(neu);
        seite.dataset.thema = neu;
        var r = seite.closest(".rahmen"); if (r) r.dataset.thema = neu;
      }
      var liste = s.songs && s.songs[i];
      if (!pille) return;
      if (!liste || !liste.length) { pille.textContent = s.liste[i]; return; }
      var song = liste[naechster[i] % liste.length];
      naechster[i]++;                                 // beim nächsten Tippen kommt der nächste
      pille.innerHTML = '<span class="pegel" aria-hidden="true"><i></i><i></i><i></i></span><b>' +
        H.textHtml(song[0]) + "</b> · " + H.textHtml(song[1]);
    }
    spielen(0, false);
  };

  // ---------- Eigene Seite: Top-Artist Monat für Monat (nicht im Original) ----------
  // Ein Daumenkino durchs Jahr: großes rundes Foto wie in der Artist-Collage, darüber der Monat
  // (wie das Stufenwort beim Minutenzähler), darunter der Name; alle 1,1 s der nächste Monat.
  // Danach eine Leiste aller Monate und wer am längsten vorne war. s.monate = [{ monat, name, bild }]
  var MONAT_TAKT = 1100;
  V.monate = function (s, inhalt, seite, H) {
    inhalt.className = "inhalt monate";
    inhalt.appendChild(H.el("h1", "titel", H.textHtml(s.titel), "held"));
    var buehne = H.el("div", "monat-buehne", null, "geschw");
    var wort = H.el("p", "stufenwort monat-wort");
    var bild = H.el("img", "monat-gross"); bild.alt = ""; bild.decoding = "async";
    var name = H.el("p", "titel monat-titel");
    var flug = H.el("div", "monat-flug");          // Foto und Name fliegen zusammen seitlich
    flug.appendChild(bild); flug.appendChild(name);
    buehne.appendChild(wort); buehne.appendChild(flug);
    inhalt.appendChild(buehne);
    s.monate.forEach(function (m) { var v = new Image(); v.src = H.bild(m.bild); });   // vorladen, sonst flackert es

    // Leiste aller Monate; hervorgehoben, wer die meisten Monate vorne war
    var zaehl = {}, vorne = null;
    s.monate.forEach(function (m) {
      zaehl[m.name] = (zaehl[m.name] || 0) + 1;
      if (!vorne || zaehl[m.name] > zaehl[vorne]) vorne = m.name;
    });
    var leiste = H.el("ol", "monate-leiste");
    leiste.setAttribute("aria-label", s.monate.map(function (m) { return m.monat + ": " + m.name; }).join(", "));
    s.monate.forEach(function (m) {
      var li = H.el("li", m.name === vorne ? "vorne" : "");
      var mini = H.el("img"); mini.alt = ""; mini.src = H.bild(m.bild);
      mini.onerror = function () { mini.replaceWith(H.el("span", "leer")); };
      li.appendChild(mini);
      li.appendChild(H.el("small", "", H.textHtml(m.monat.charAt(0))));
      leiste.appendChild(li);
    });
    var monateWort = zaehl[vorne] === 1 ? "Monat" : "Monate";
    var satz = H.el("p", "text monate-satz", "Am längsten vorne: <b>" + H.textHtml(vorne) + "</b> – " + zaehl[vorne] + " " + monateWort + ".");
    inhalt.appendChild(leiste);
    inhalt.appendChild(satz);
    leiste.style.opacity = "0"; satz.style.opacity = "0";

    // Wechsel: der alte Monat fliegt nach links raus (leicht gekippt), der neue von rechts rein
    var RAUS = 260, REIN = 420;
    function setzen(m) {
      wort.textContent = m.monat;
      bild.src = H.bild(m.bild);
      name.textContent = m.name;
    }
    function zeige(i, bewegt) {
      var m = s.monate[i];
      if (!bewegt || H.ruhig) { setzen(m); return; }
      flug.animate([{ transform: "none", opacity: 1 }, { transform: "translateX(-130%) rotate(-8deg)", opacity: 0 }],
        { duration: RAUS, easing: "cubic-bezier(0.5, 0, 0.9, 0.6)", fill: "forwards" });
      wort.animate([{ opacity: 1 }, { opacity: 0 }], { duration: RAUS, fill: "forwards" });
      setTimeout(function () {
        if (!seite.isConnected) return;
        setzen(m);
        flug.getAnimations().forEach(function (a) { a.cancel(); });
        wort.getAnimations().forEach(function (a) { a.cancel(); });
        flug.animate([{ transform: "translateX(130%) rotate(8deg)", opacity: 0 }, { transform: "none", opacity: 1 }],
          { duration: REIN, easing: H.KURVE.aus });
        wort.animate([{ opacity: 0 }, { opacity: 1 }], { duration: REIN });
      }, RAUS);
    }
    function zusammenfassung() {
      leiste.style.opacity = ""; satz.style.opacity = "";
      if (H.ruhig) return;
      leiste.querySelectorAll("li").forEach(function (li, k) {
        li.animate([{ opacity: 0, transform: "scale(0.5)" }, { opacity: 1, transform: "none" }],
          { duration: 420, delay: k * 50, easing: H.KURVE.aus, fill: "backwards" });
      });
      satz.animate([{ opacity: 0 }, { opacity: 1 }], { duration: H.T.blende, delay: 600, fill: "backwards" });
    }
    zeige(0, false);
    return {
      eigeneZeit: true,
      start: function (fertig) {
        if (H.ruhig) { zeige(s.monate.length - 1, false); zusammenfassung(); fertig(); return; }
        var i = 0;
        function weiter() {
          if (!seite.isConnected) return;
          if (++i < s.monate.length) { zeige(i, true); setTimeout(weiter, MONAT_TAKT); return; }
          zusammenfassung();
          setTimeout(function () { if (seite.isConnected) fertig(); }, 3500);
        }
        setTimeout(weiter, 1600);   // erst nach dem Auftritt von Titel und Bühne losblättern
      }
    };
  };

  // ---------- Eigene Seite: Tageszeit (nicht im Original) ----------
  // 24 Balken wie die Monatswerte im TOP-20-Blatt, die Spitze in der Themenfarbe mit Uhrzeit.
  // Der Titel nennt den Typ nach der Stunde mit den meisten Minuten. s.stunden = 24 Werte (0–23 Uhr)
  V.tageszeit = function (s, inhalt, seite, H) {
    inhalt.className = "inhalt tageszeit";
    var w = s.stunden, max = Math.max.apply(null, w), spitze = w.indexOf(max);
    var summe = w.reduce(function (a, b) { return a + b; }, 0);
    var typ = s.typ;   // aus seiten.js (hoerzeitTyp)
    inhalt.appendChild(H.el("h1", "titel satz", "Du bist " + (typ === "Tagmensch" ? "ein" : "eine") + " <b>" + H.textHtml(typ) + "</b>", "held"));
    var html = '<div class="verlauf-balken stunden" role="img" aria-label="Minuten je Stunde, am meisten um ' + spitze + ' Uhr">';
    w.forEach(function (x, i) {
      html += "<span" + (i === spitze ? ' class="spitze"' : "") + '><i style="height:' + Math.round(6 + x / max * 150) + 'px"></i>' +
        (i === spitze ? "<em>" + spitze + " Uhr</em>" : "") + "</span>";
    });
    html += '</div><div class="stunden-achse" aria-hidden="true"><span>0</span><span>6</span><span>12</span><span>18</span><span>24</span></div>';
    var box = H.el("div", "stunden-box", html, "geschw");
    inhalt.appendChild(box);
    var anteil = Math.round(max / summe * 100);
    inhalt.appendChild(H.el("p", "text", "Am meisten Musik läuft bei dir um <b>" + spitze + " Uhr</b> – allein in dieser Stunde <b>" +
      anteil + " %</b> deiner Minuten.", "text"));
    return {
      start: function () {
        if (H.ruhig) return;
        box.querySelectorAll(".stunden i").forEach(function (b, k) {
          b.animate([{ transform: "scaleY(0.1)", opacity: 0 }, { transform: "none", opacity: 1 }],
            { duration: 500, delay: 500 + k * 30, easing: H.KURVE.aus, fill: "backwards" });
        });
      }
    };
  };

  // ---------- Eigene Seite: Dein Jahr, Tag für Tag (Jahreskugel) ----------
  // Eine Kugel, rundherum ein Strahl je Tag des Jahres (1. Januar oben, im Uhrzeigersinn), Länge =
  // Minuten an dem Tag. Die Strahlen wachsen einmal herum, in der Mitte zählen die Tage mit Musik mit,
  // am Ende leuchtet der stärkste Tag auf. s.tage = Minuten je Tag ab 1. Januar, s.jahr.
  var MONATSNAMEN = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
  V.jahreskugel = function (s, inhalt, seite, H) {
    inhalt.className = "inhalt jahreskugel";
    var NS = "http://www.w3.org/2000/svg";
    var m = s.tage, n = m.length, max = Math.max.apply(null, m), top = m.indexOf(max);
    var jahrTage = (s.jahr % 4 === 0 && s.jahr % 100 !== 0) || s.jahr % 400 === 0 ? 366 : 365;
    var aktiv = m.filter(function (x) { return x > 0; }).length;
    var R0 = 74, LANG = 78;                       // Kugelrand und längster Strahl
    function winkel(i) { return i / jahrTage * 360; }
    function laenge(x) { return x > 0 ? 4 + Math.sqrt(x / max) * LANG : 0; }

    var datum = new Date(s.jahr, 0, 1 + top);
    var topText = datum.getDate() + ". " + MONATSNAMEN[datum.getMonth()];
    var stunden = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 1 }).format(max / 60);

    inhalt.appendChild(H.el("h1", "titel satz", "Dein Jahr, <b>Tag für Tag</b>", "held"));
    var buehne = H.el("div", "kugel-buehne");
    buehne.dataset.a = "geschw";
    buehne.setAttribute("role", "img");
    buehne.setAttribute("aria-label", "Minuten je Tag als Strahlen um eine Kugel. " + aktiv + " von " + n +
      " Tagen mit Musik, am meisten am " + topText + ".");
    var svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", "-170 -170 340 340");
    svg.setAttribute("aria-hidden", "true");
    // Monatsmarken außen
    for (var k = 0; k < 12; k++) {
      var tag0 = Math.round((new Date(s.jahr, k, 1) - new Date(s.jahr, 0, 1)) / 864e5);
      var w = (winkel(tag0) - 90) * Math.PI / 180;
      var tx = document.createElementNS(NS, "text");
      tx.setAttribute("x", (Math.cos(w) * 163).toFixed(1));
      tx.setAttribute("y", (Math.sin(w) * 163).toFixed(1));
      tx.setAttribute("class", "kugel-monat");
      tx.textContent = MONATSNAMEN[k][0];
      svg.appendChild(tx);
    }
    var strahlen = [];
    for (var i = 0; i < jahrTage; i++) {
      var l = document.createElementNS(NS, "line");
      var x = i < n ? m[i] : null;
      l.setAttribute("transform", "rotate(" + winkel(i).toFixed(2) + ")");
      l.setAttribute("x1", "0"); l.setAttribute("x2", "0");
      l.setAttribute("y1", String(-R0 - 3));
      l.setAttribute("y2", String(-R0 - 3));
      l.setAttribute("class", x == null ? "kugel-rest" : x > 0 ? "kugel-strahl" : "kugel-leer");
      svg.appendChild(l);
      strahlen.push({ el: l, ziel: x > 0 ? laenge(x) : 0 });
    }
    // Spitze: Punkt am Ende des längsten Strahls
    var wt = (winkel(top) - 90) * Math.PI / 180, rt = R0 + 3 + laenge(max);
    var punkt = document.createElementNS(NS, "circle");
    punkt.setAttribute("cx", (Math.cos(wt) * (rt + 6)).toFixed(1));
    punkt.setAttribute("cy", (Math.sin(wt) * (rt + 6)).toFixed(1));
    punkt.setAttribute("r", "4.5");
    punkt.setAttribute("class", "kugel-punkt");
    svg.appendChild(punkt);
    buehne.appendChild(svg);
    var kern = H.el("div", "kugel-kern", '<b class="kugel-zahl">0</b><small>Tage mit Musik</small>');
    buehne.appendChild(kern);
    inhalt.appendChild(buehne);
    var zahlEl = kern.querySelector(".kugel-zahl");
    var text = H.el("p", "text", "An <b>" + aktiv + "</b> von " + n + " Tagen lief bei dir Musik. Dein Tag des Jahres: der <b>" +
      topText + "</b> mit <b>" + stunden + " Stunden</b>.");
    inhalt.appendChild(text);

    function setzen(i, f) {
      var st = strahlen[i];
      st.el.setAttribute("y2", (-R0 - 3 - Math.max(0.01, st.ziel * f)).toFixed(1));
    }
    function ende() {
      strahlen.forEach(function (st, i) { setzen(i, 1); });
      zahlEl.textContent = String(aktiv);
      strahlen[top].el.classList.add("spitze");
      buehne.classList.add("fertig");
    }
    if (H.ruhig) { ende(); return; }
    H.verstecken(text);
    return {
      start: function () {
        var UMLAUF = 3000, WACHSEN = 380, VOR = 700, t0 = null;
        var zuletzt = 0, gezaehlt = 0;
        function schritt(jetzt) {
          if (!seite.isConnected) return;
          if (t0 === null) t0 = jetzt;
          var t = Math.max(0, jetzt - t0 - VOR);
          for (var i = 0; i < strahlen.length; i++) {
            var start = i / strahlen.length * UMLAUF;
            var f = Math.min(1, Math.max(0, (t - start) / WACHSEN));
            f = 1 - Math.pow(1 - f, 3);
            if (f > 0) setzen(i, f);
          }
          var bis = Math.min(n, Math.floor(t / UMLAUF * strahlen.length));
          for (; zuletzt < bis; zuletzt++) if (m[zuletzt] > 0) gezaehlt++;
          zahlEl.textContent = String(gezaehlt);
          if (t < UMLAUF + WACHSEN) requestAnimationFrame(schritt);
          else {
            ende();
            punkt.animate([{ transform: "scale(0)", opacity: 0 }, { transform: "scale(1.6)", opacity: 1, offset: 0.6 }, { transform: "scale(1)", opacity: 1 }],
              { duration: 600, easing: H.KURVE.aus });
            H.auftritt(text, 500);
          }
        }
        requestAnimationFrame(schritt);
      }
    };
  };

  // ---------- Playlist „Deine Top-Songs“: gestaltetes Cover statt Bild (Aufnahme 146–152 s) ----------
  // Dunkles Quadrat, oben der Name in der Themenfarbe, unten ein Band aus Farbwellen mit dem Jahr
  // groß, schräg und schwarz. Darunter der Satz; statt „Teilen“ der Knopf für die Bibliothek.
  V.playlist = function (s, inhalt, seite, H) {
    inhalt.className = "inhalt playlist";
    var cover = H.el("div", "pl-cover");
    cover.setAttribute("role", "img");
    cover.setAttribute("aria-label", "Playlist-Cover: " + s.coverTitel + " " + s.jahr);
    cover.innerHTML = '<span class="pl-name">' + H.textHtml(s.coverTitel).replace(" ", "<br>") +
      '</span><span class="pl-band"><span class="pl-jahr">' + s.jahr + "</span></span>";
    cover.dataset.a = "kachel";
    inhalt.appendChild(cover);
    inhalt.appendChild(H.el("h1", "titel satz pl-satz", H.textHtml(s.text), "held"));
    var knopf = H.el("button", "pille pl-knopf", H.textHtml(s.knopf));
    knopf.type = "button";
    knopf.style.visibility = "hidden";       // kommt wie im Original erst mit „Weiter“, wenn der Balken abgelaufen ist
    knopf.addEventListener("click", function (e) {
      e.stopPropagation();
      H.melden("Eine Bibliothek gibt es in diesem Nachbau nicht. Alle 20 Songs stehen eine Seite vorher unter „TOP 20“.");
    });
    seite.appendChild(knopf);
    return {
      start: function () {
        setTimeout(function () {
          if (!seite.isConnected) return;
          knopf.style.visibility = "";
          if (!H.ruhig) knopf.animate([{ opacity: 0, transform: "scale(0.9)" }, { opacity: 1, transform: "none" }], { duration: 250, easing: H.KURVE.aus });
        }, H.ruhig ? 0 : s.dauer * 1000 + 110);
      }
    };
  };

  // ---------- Rückblick: Titel, fünf Zeilen mit kleiner werdenden Covern ----------
  var STUFEN = [118, 107, 95, 82, 72];
  V.rekap = function (s, inhalt, seite, H) {
    inhalt.className = "inhalt rekap";
    inhalt.appendChild(H.el("h1", "titel", H.textHtml(s.titel), "held"));
    var ol = H.el("ol", "rekap-zeilen");
    s.eintraege.forEach(function (e, i) {
      var li = H.el("li", "rekap-zeile");
      li.style.setProperty("--g", STUFEN[i] + "px");
      li.appendChild(H.el("span", "rekap-nr", String(i + 1)));
      if (e.bild) li.appendChild(bildEl(H, e.bild, "rekap-bild", i + 1));
      var t = H.el("div", "rekap-text");
      t.appendChild(H.el("p", "rekap-titel", H.textHtml(e.titel)));
      if (e.kuenstler) t.appendChild(H.el("p", "rekap-kuenstler", H.textHtml(e.kuenstler)));
      li.appendChild(t);
      ol.appendChild(li);
    });
    inhalt.appendChild(ol);
    if (s.top20) top20(s.top20, inhalt, seite, H);
  };

  // ---------- Namensliste (Playlists, Künstler), optional mit runden Fotos ----------
  V.namen = function (s, inhalt, seite, H) {
    inhalt.className = "inhalt namen";
    inhalt.appendChild(H.el("h1", "titel", H.textHtml(s.titel), "held"));
    if (s.text) inhalt.appendChild(H.el("p", "text namen-text", H.textHtml(s.text), "geschw"));
    if (s.collage) {
      var c = H.el("div", "collage");
      c.style.height = s.collageHoehe + "px";
      s.collage.forEach(function (b, i) {
        var img = bildEl(H, b.bild, "collage-bild" + (b.rund ? " rund" : ""), i + 1);
        img.style.cssText = "left:" + b.x + "px;top:" + b.y + "px;width:" + b.g + "px;height:" + b.g + "px;rotate:" + (b.dreh || 0) + "deg";
        c.appendChild(img);
      });
      inhalt.appendChild(c);
    }
    if (s.bilder) {
      var g = H.el("div", "namen-fotos");
      s.bilder.forEach(function (b, i) { g.appendChild(bildEl(H, b, "namen-foto f" + i, i + 1)); });
      inhalt.appendChild(g);
    }
    var ol = H.el("ol", "namen-liste");
    s.liste.forEach(function (n, i) {
      // Eintrag als Name oder [Titel, Künstler]; der Künstler steht klein darunter (Top-Alben, Aufnahme 187 s)
      var li = Array.isArray(n)
        ? H.el("li", "mit-unter", '<span class="namen-nr">' + (i + 1) + "</span> " + H.textHtml(n[0]) + '<small class="namen-unter">' + H.textHtml(n[1]) + "</small>")
        : H.el("li", "", '<span class="namen-nr">' + (i + 1) + "</span> " + H.textHtml(n));
      li.dataset.a = "geschw";
      ol.appendChild(li);
    });
    inhalt.appendChild(ol);
    if (s.top20) top20(s.top20, inhalt, seite, H);
  };

  // Aufgeklappte Zeile: Streams je Monat als Pillen, Zahl darüber, der stärkste Monat hell und
  // mit Namen darunter; Monate vor dem Erscheinen als graue Punkte (Aufnahme 137–143 s).
  var MONATE = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
  function verlaufZeile(werte, H) {
    var tr = H.el("tr", "verlauf"), td = H.el("td");
    td.colSpan = 3;
    if (!werte) {
      td.innerHTML = '<p class="verlauf-fehlt">Für diesen Platz stehen keine Monatswerte in den Daten.</p>';
      tr.appendChild(td);
      return tr;
    }
    var zahlen = werte.filter(function (w) { return w != null; });
    var max = Math.max.apply(null, zahlen), spitze = werte.indexOf(max);
    var html = '<div class="verlauf-balken" role="img" aria-label="Werte je Monat, am meisten im ' + MONATE[spitze] + " (" + max + ')">';
    werte.forEach(function (w, i) {
      if (w == null) { html += '<span class="leer"><i></i></span>'; return; }
      html += '<span' + (i === spitze ? ' class="spitze"' : "") + "><small>" + w + '</small><i style="height:' +
        Math.round(28 + w / max * 50) + 'px"></i>' + (i === spitze ? "<em>" + MONATE[i] + "</em>" : "") + "</span>";
    });
    td.innerHTML = html + "</div>";
    tr.appendChild(td);
    return tr;
  }

  // ---------- TOP 20: Blatt mit allen Einträgen, über den runden Knopf unten rechts ----------
  // Aufnahme 130–141 s: das Blatt steigt von unten auf, der Rest wird dunkel, die Liste rollt
  // von Hand. Zeilen mit Monatswerten klappen beim Tippen ihre Balken auf.
  function blattBauen(t, H) {
    var blatt = H.el("div", "blatt");
    blatt.setAttribute("role", "dialog");
    blatt.setAttribute("aria-modal", "true");
    blatt.setAttribute("aria-label", t.titel);
    var griff = H.el("button", "blatt-griff");
    griff.type = "button";
    griff.setAttribute("aria-label", "Liste schließen");
    blatt.appendChild(griff);
    var rolle = H.el("div", "blatt-rolle");
    var kopf = H.el("div", "blatt-kopf");
    kopf.appendChild(H.el("h2", "blatt-titel", H.textHtml(t.titel)));
    kopf.appendChild(H.el("p", "blatt-zeitraum", H.textHtml(t.zeitraum)));
    rolle.appendChild(kopf);
    if (t.erklaerung) rolle.appendChild(H.el("p", "blatt-erkl", H.textHtml(t.erklaerung)));
    var tab = H.el("table", "blatt-tab");
    // Ohne Wertspalte (z. B. Playlists, nur Namen bekannt) bleibt die dritte Spalte leer, sie trägt den Pfeil
    tab.innerHTML = "<thead><tr><th>#</th><th>" + H.textHtml(t.spalteName) + "</th>" +
      "<th>" + H.textHtml(t.spalte || "") + "</th></tr></thead>";
    var tb = H.el("tbody");
    var zahl = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 1 });
    t.liste.forEach(function (z, i) {
      var tr = H.el("tr");
      var mini = t.bildPraefix ? '<img alt="" src="' + H.bild(t.bildPraefix + (i + 1)) +
        '" onerror="this.replaceWith(document.createElement(\x27i\x27))">' : "<i></i>";   // fehlt ein Bild: leeres Feld
      tr.innerHTML = "<td>" + (i + 1) + '</td><td><span class="zeile-bild">' + mini + "<span><b>" + H.textHtml(z[0]) + "</b>" +
        (z[1] ? "<br><span>" + H.textHtml(z[1]) + "</span>" : "") + "</span></span></td>" +
        "<td>" + (!t.spalte ? "" : z[2] == null ? "–" : zahl.format(z[2])) + "</td>";
      tb.appendChild(tr);
      // Jede Zeile klappt beim Tippen ihre Monatswerte auf (Aufnahme 137–143 s); anfangs alle zu
      var vz = verlaufZeile(t.verlauf && t.verlauf[i], H);
      vz.hidden = true;
      tr.className = "klappt";
      tr.tabIndex = 0;
      tr.setAttribute("aria-expanded", "false");
      var umschalten = function () {
        var auf = !tr.classList.contains("offen");
        tr.classList.toggle("offen", auf);
        tr.setAttribute("aria-expanded", String(auf));
        vz.hidden = !auf;
        if (auf && !H.ruhig) vz.querySelectorAll(".verlauf-balken i").forEach(function (b, k) {
          b.animate([{ transform: "scaleY(0.2)", opacity: 0 }, { transform: "none", opacity: 1 }],
            { duration: 450, delay: k * 25, easing: H.KURVE.aus, fill: "backwards" });
        });
      };
      tr.addEventListener("click", umschalten);
      tr.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); umschalten(); }
      });
      tb.appendChild(vz);
    });
    tab.appendChild(tb);
    rolle.appendChild(tab);
    if (t.hinweis) rolle.appendChild(H.el("p", "blatt-erkl blatt-fuss", H.textHtml(t.hinweis)));
    blatt.appendChild(rolle);
    return { blatt: blatt, griff: griff, rolle: rolle };
  }

  function top20(t, inhalt, seite, H) {
    var knopf = H.el("button", "top20-knopf", "TOP<br>20", "text");
    knopf.type = "button";
    knopf.setAttribute("aria-label", "Alle Top 20 ansehen");
    seite.appendChild(knopf);
    var offen = null;
    function rahmen() { return seite.closest(".rahmen"); }
    function tasten(e) {
      if (!offen) return;
      if (e.key === "Escape") { e.preventDefault(); zu(); }
      // Pfeile und Leertaste blättern nicht die Seite weiter, solange das Blatt offen ist
      if (/^(Arrow|Page| $)/.test(e.key)) e.stopPropagation();
    }
    function zu() {
      if (!offen) return;
      var o = offen; offen = null;
      removeEventListener("keydown", tasten, true);
      var r = rahmen(); if (r) r.classList.remove("blatt-offen");
      if (H.ruhig) { o.remove(); knopf.focus(); return; }
      o.querySelector(".blatt-dunkel").animate([{ opacity: 1 }, { opacity: 0 }], { duration: 250, fill: "forwards" });
      o.querySelector(".blatt").animate([{ transform: "none" }, { transform: "translateY(100%)" }],
        { duration: 300, easing: "cubic-bezier(0.4, 0, 1, 1)", fill: "forwards" }).onfinish = function () { o.remove(); };
      knopf.focus();
    }
    knopf.addEventListener("click", function (e) {
      e.stopPropagation();
      if (offen) return;
      offen = H.el("div", "top20");
      var dunkel = H.el("div", "blatt-dunkel");
      offen.appendChild(dunkel);
      var b = blattBauen(t, H);
      offen.appendChild(b.blatt);
      seite.appendChild(offen);
      var r = rahmen(); if (r) r.classList.add("blatt-offen");
      addEventListener("keydown", tasten, true);
      dunkel.addEventListener("click", function (ev) { ev.stopPropagation(); zu(); });
      b.griff.addEventListener("click", function (ev) { ev.stopPropagation(); zu(); });
      b.blatt.addEventListener("click", function (ev) { ev.stopPropagation(); });
      // Wischen und Rad gehören dem Blatt, nicht dem Seitenwechsel; am oberen Rand nach unten ziehen schließt
      var y0 = null, oben0 = false;
      b.blatt.addEventListener("pointerdown", function (ev) { y0 = ev.clientY; oben0 = b.rolle.scrollTop <= 0; });
      b.blatt.addEventListener("pointerup", function (ev) {
        ev.stopPropagation();
        if (y0 != null && oben0 && ev.clientY - y0 > 80) zu();
        y0 = null;
      });
      dunkel.addEventListener("pointerup", function (ev) { ev.stopPropagation(); });
      offen.addEventListener("wheel", function (ev) { ev.stopPropagation(); }, { passive: true });
      b.griff.focus({ preventScroll: true, focusVisible: e.detail === 0 });   // Rahmen nur bei Tastatur
      if (H.ruhig) return;
      dunkel.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, easing: "ease-out" });
      // erst ein Stück, dann ganz nach oben (Aufnahme: rund 1 s)
      b.blatt.animate([{ transform: "translateY(100%)" }, { transform: "translateY(52%)", offset: 0.25 }, { transform: "none" }],
        { duration: 1000, easing: H.KURVE.aus });
    });
  }

  // ---------- Sammelkarte: Vorderseite Foto, Rückseite Werte; Tippen dreht ----------
  // Aufbau nach der Aufnahme: Holo-Rahmen, rundes Foto, Name schmal und groß, rechts eine
  // senkrechte Leiste mit Jahr, Rang und Listening Power. Rückseite violett mit den Werten.
  function karte(k, H, mitFunkeln) {
    var box = H.el("button", "karte");
    box.type = "button";
    box.setAttribute("aria-label", k.name + ", Karte umdrehen");
    var fmt = new Intl.NumberFormat("de-DE");
    var leiste = '<span class="karte-leiste" aria-hidden="true"><b>' + window.DATEN.jahr + ' WRAPPED</b><i>#' + k.rang +
      " TOP-ARTIST</i></span>";
    // Top-Fan %, globaler Fan # und Listening Power der Aufnahme rechnet nur Spotify (alle Hörer*innen).
    // Hier nur Werte, die sich aus deinen Wiedergaben rechnen lassen; was fehlt, wird weggelassen.
    function wert(t, w) { return w == null || w === "" ? null : { t: t, w: typeof w === "number" ? fmt.format(w) : w }; }
    var alle = {
      minuten: wert("MINUTEN", k.minuten), streams: wert("STREAMS", k.streams), tage: wert("TAGE GEHÖRT", k.tage),
      songs: wert("GESPIELTE SONGS", k.songs), erster: wert("ERSTER STREAM", k.ersterStream), spitze: wert("STÄRKSTER MONAT", k.spitze)
    };
    function zellen(namen, n) {
      return namen.map(function (x) { return alle[x]; }).filter(Boolean).slice(0, n).map(function (z) {
        return "<span><small>" + z.t + "</small>" + H.textHtml(z.w) + "</span>";
      }).join("");
    }
    var vorn = k.minuten != null ? ["minuten", "tage", "streams"] : ["tage", "songs"];
    var hinten = ["erster", "songs", "tage", "spitze", "minuten", "streams"];
    box.innerHTML =
      '<span class="karte-innen">' +
      '<span class="karte-seite vorn">' +
        '<span class="karte-foto"><img alt="" src="' + H.bild("artist-" + k.rang) + '"></span>' +
        '<span class="karte-name">' + H.textHtml(k.name) + "</span>" +
        '<span class="karte-werte">' + zellen(vorn, 2) + "</span>" +
        leiste +
      "</span>" +
      '<span class="karte-seite hinten">' +
        '<span class="karte-name">' + H.textHtml(k.name) + "</span>" +
        '<span class="karte-raster">' + zellen(hinten, 4) + "</span>" +
        '<span class="karte-song"><img alt="" src="' + H.bild("artist-" + k.rang) + '"><span><small>TOP-SONG</small>' +
          H.textHtml(k.topSong) + "</span></span>" +
        leiste +
      "</span></span>";
    if (mitFunkeln) {
      for (var i = 0; i < 6; i++) box.appendChild(H.el("span", "funkeln f" + i));
    }
    var umgedreht = false;
    box.addEventListener("click", function (e) {
      e.stopPropagation();
      umgedreht = !umgedreht;
      box.classList.toggle("umgedreht", umgedreht);
    });
    return box;
  }

  // ---------- Sammelkarten als Stapel: #5 oben, darunter #4 … #1 (Aufnahme 262–290 s) ----------
  // Tippen dreht die oberste Karte, Wischen nach rechts wirft sie weg und gibt die nächste frei.
  // Bei Platz 1 kommt die schwarze Karte: die Farbe kommt herein, dann Titel und Text.
  V.karten = function (s, inhalt, seite, H) {
    inhalt.className = "inhalt karten";
    var rang = H.el("p", "karten-rang", "#" + s.karten[0].rang, s.pack ? null : "held");
    inhalt.appendChild(rang);
    var titel = H.el("h1", "titel karten-titel", H.textHtml(s.titel));
    var text = H.el("p", "text karten-text", H.textHtml(s.text));
    var box = H.el("div", "karten-stapel");
    if (!s.pack) box.dataset.a = "geschw";
    inhalt.appendChild(box);
    var hinweis = s.hinweis ? H.el("p", "karten-hinweis", s.hinweis.map(H.textHtml).join("<br>"), s.pack ? null : "text") : null;
    if (hinweis) inhalt.appendChild(hinweis);
    // Mit Pack: erst das Pack öffnen, dann kommen die Karten heraus, Rang und Hinweis danach
    var packT = null;
    if (s.pack) {
      H.verstecken(rang);
      if (hinweis) H.verstecken(hinweis);
      packT = packTeil(s.pack, seite, H, box);
    }
    var nacht = null;
    var teile = s.karten.map(function (k) {
      var c = karte(k, H, k.rang === 1);
      if (k.rang === 1) { nacht = H.el("span", "karte-nacht"); c.appendChild(nacht); }
      return c;
    });
    var fertigMelden = null, enthuellt = false;
    function enthuellen() {
      if (enthuellt) return;
      enthuellt = true;
      // Rang-Zeile und Hinweis gehen, Titel und Text der Nr. 1 kommen
      rang.replaceWith(titel);
      if (hinweis) hinweis.replaceWith(text); else box.after(text);
      if (H.ruhig) { if (nacht) nacht.remove(); }
      else {
        H.verstecken(titel); H.verstecken(text);
        var k1 = teile[teile.length - 1];
        k1.animate([{ transform: "translateX(-40px) rotateY(-42deg) scale(1.12)" }, { transform: "none" }],
          { duration: 1800, easing: H.KURVE.aus });
        if (nacht) nacht.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 900, delay: 1300, fill: "forwards" })
          .onfinish = function () { nacht.remove(); };
        H.auftritt(titel, 1600);
        H.auftritt(text, 2100);
      }
      setTimeout(function () { if (seite.isConnected && fertigMelden) fertigMelden(); }, H.ruhig ? 0 : 2100 + 3600);
    }
    var st = stapel({ H: H, box: box, teile: teile, tippenSelbst: true, wechsel: function (i) {
      if (i === teile.length - 1) { enthuellen(); return; }
      rang.textContent = "#" + s.karten[i].rang;
    } });
    return {
      eigeneZeit: true,
      start: function (fertig) {
        fertigMelden = fertig;
        if (packT) packT.start(function () { H.auftritt(rang); if (hinweis) H.auftritt(hinweis, 150); });
        if (H.ruhig) { fertig(); return; }
      }
    };
  };

  // ---------- Intro: Zeichen zeichnet sich, füllt sich, Wellen, dann die Begrüßung ----------
  // Zeiten aus der Aufnahme (4–8 s): Ring 0–0,7 s, Füllung bis 1,0 s, Farbe dreht,
  // Wellen ab 0,8 s, Zeichen wächst bei 2,7 s und ist bei 3,0 s weg, Titel ab 3,15 s.
  V.intro = function (s, inhalt, seite, H) {
    inhalt.className = "inhalt intro";
    var zeichen = H.el("div", "intro-zeichen");
    zeichen.innerHTML = '<span class="intro-farbe"></span>' +
      '<svg viewBox="0 0 160 160" aria-hidden="true"><circle cx="80" cy="80" r="76" pathLength="100"/></svg>';
    inhalt.appendChild(zeichen);
    var titel = H.el("h1", "titel intro-titel", H.textHtml(s.titel));
    inhalt.appendChild(titel);
    var feld = seite.querySelector(".feld"), farbe = zeichen.firstChild;
    H.verstecken(titel);
    if (!H.ruhig) { feld.style.opacity = "0"; farbe.style.opacity = "0"; }
    return {
      eigeneZeit: true,
      start: function (fertig) {
        if (H.ruhig) { zeichen.remove(); H.auftritt(titel); fertig(); return; }
        // Ladebogen dreht sich und blendet aus, die Scheibe kommt unscharf und wird scharf (Aufnahme 4,5–5,0 s)
        var bogen = zeichen.querySelector("svg");
        bogen.animate([{ transform: "rotate(-90deg)" }, { transform: "rotate(630deg)" }], { duration: 1000, easing: "cubic-bezier(0.3, 0, 0.6, 1)", fill: "forwards" });
        bogen.animate([{ opacity: 0 }, { opacity: 1, offset: 0.25 }, { opacity: 1, offset: 0.7 }, { opacity: 0 }], { duration: 1000, fill: "forwards" });
        farbe.animate([{ opacity: 0, transform: "scale(0.85)", filter: "blur(12px)" }, { opacity: 1, transform: "none", filter: "blur(0)" }],
          { duration: 450, delay: 650, easing: H.KURVE.aus, fill: "forwards" });
        farbe.animate([{ rotate: "0deg" }, { rotate: "200deg" }], { duration: 2700, delay: 700, fill: "forwards", composite: "add" });
        feld.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 1000, delay: 800, fill: "forwards" });
        zeichen.animate([{ transform: "none", opacity: 1, filter: "blur(0)" },
                         { transform: "scale(1.28)", opacity: 1, filter: "blur(0)", offset: 0.62 },
                         { transform: "scale(1.34)", opacity: 0, filter: "blur(6px)" }],
          { duration: 400, delay: 2650, easing: "ease-in", fill: "forwards" });
        H.auftritt(titel, 3150);
        setTimeout(function () { if (seite.isConnected) fertig(); }, 3150 + 2400);
      }
    };
  };

  // ---------- Herz vor dem Sound-Status (Aufnahme 82–91 s) ----------
  // Ein Leuchten, darin wächst ein Herz, pulst dreimal und öffnet sich; darin liegt das Bild.
  var HERZ = "M100 172C42 124 6 90 6 52 6 24 28 6 53 6 75 6 90 19 100 35 110 19 125 6 147 6 172 6 194 24 194 52 194 90 158 124 100 172Z";
  function herzVorspiel(inhalt, seite, H, teile) {
    var buehne = H.el("div", "herz-buehne");
    buehne.innerHTML = '<span class="herz-glut"></span>' +
      '<svg class="herz" viewBox="0 0 200 210" aria-hidden="true"><defs>' +
      '<linearGradient id="herzSeite" x1="0" x2="1"><stop offset="0" stop-color="#ff7a3d"/><stop offset=".45" stop-color="#e0263f"/>' +
      '<stop offset=".7" stop-color="#3b56e6"/><stop offset="1" stop-color="#1b1b3a"/></linearGradient>' +
      '<linearGradient id="herzDeckel" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="#2fd38f"/>' +
      '<stop offset=".55" stop-color="#5fa86a"/><stop offset="1" stop-color="#c9583f"/></linearGradient></defs>' +
      '<g class="herz-boden"><path d="' + HERZ + '" transform="translate(0 30)" fill="url(#herzSeite)"/>' +
      '<path d="' + HERZ + '" transform="translate(0 19)" fill="url(#herzSeite)" opacity=".9"/>' +
      '<path d="' + HERZ + '" transform="translate(0 9)" fill="url(#herzSeite)" opacity=".8"/></g>' +
      '<g class="herz-deckel"><path d="' + HERZ + '" fill="url(#herzDeckel)"/>' +
      '<path d="' + HERZ + '" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="3"/></g></svg>';
    inhalt.appendChild(buehne);
    teile.forEach(H.verstecken);
    var herz = buehne.querySelector(".herz"), glut = buehne.firstChild, deckel = buehne.querySelector(".herz-deckel");
    return {
      eigeneZeit: true,
      start: function (fertig) {
        if (H.ruhig) { buehne.remove(); teile.forEach(function (t) { H.auftritt(t); }); fertig(); return; }
        glut.animate([{ opacity: 0, transform: "scale(0.6)" }, { opacity: 1, transform: "none" }], { duration: 500, fill: "forwards" });
        herz.animate([{ transform: "scale(0.05)" }, { transform: "none" }], { duration: 520, delay: 250, easing: H.KURVE.aus, fill: "backwards" });
        herz.animate([{ transform: "none" }, { transform: "scale(1.04)" }, { transform: "none" }],
          { duration: 820, delay: 800, iterations: 3, easing: "ease-in-out" });
        // öffnen: Deckel hebt ab und kippt, alles blendet aus, das Bild wächst hinein
        deckel.animate([{ transform: "none" }, { transform: "translate(0,-70px) rotate(-8deg)", opacity: 0 }],
          { duration: 500, delay: 3300, easing: "ease-in", fill: "forwards" });
        buehne.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 350, delay: 3550, fill: "forwards" })
          .onfinish = function () { buehne.remove(); };
        teile.forEach(function (t, i) { H.auftritt(t, 3600 + i * 300); });
        setTimeout(function () { if (seite.isConnected) fertig(); }, 3600 + 4500);
      }
    };
  }

  // ---------- Kartenpack: steigt auf, wird aufgerissen, die Karten steigen heraus (Aufnahme 252–262 s) ----------
  // Liegt als Ebene über der Kartenseite. Ablauf nach der Aufnahme: Teaser-Text, das Pack schaut
  // unten hervor (252–255 s), steigt in die Mitte; geöffnet wird nur von Hand (Wischen oder Tippen).
  // Dann löst sich der Streifen oben und schwebt schräg nach oben, aus der Öffnung kommt Licht,
  // der Rest kippt leicht und sinkt (259,8–260,9 s); danach steigen die Karten heraus, während das
  // Pack nach unten wegfällt (260,9–261,3 s).
  var PACK_TIEF = 600;   // so weit liegt das Pack im Vorspann unten: nur die Oberkante schaut hervor
  // Umriss des Beutels (.pack-koerper, 330 × 486 px, Werte wie --naht/--zacke/--einzug in stil.css):
  // an der oberen Naht um den Einzug schmaler, in der Mitte prall bis an den Rand, unten die
  // verschweißte Naht genauso schmal wie oben, mit Zacken nach unten.
  function packUmriss() {
    var W = 330, HK = 486, NAHT = 34, Z = 7, E = 5;
    var c = (W - E + E / 0.75).toFixed(2), cl = (E - E / 0.75).toFixed(2);   // Kontrollpunkte: Bauch genau bis W bzw. 0
    var d = "M" + E + " 0H" + (W - E) +
      "C" + c + " " + (HK - NAHT) * 0.25 + " " + c + " " + (HK - NAHT) * 0.75 + " " + (W - E) + " " + (HK - NAHT) +
      "V" + (HK - Z);
    var n = Math.round((W - 2 * E) / (2 * Z)), b = (W - 2 * E) / n;
    for (var i = n - 1; i >= 0; i--) {
      var x = E + i * b;
      d += "L" + (x + b / 2).toFixed(2) + " " + HK + "L" + x.toFixed(2) + " " + (HK - Z);
    }
    d += "V" + (HK - NAHT) + "C" + cl + " " + (HK - NAHT) * 0.75 + " " + cl + " " + (HK - NAHT) * 0.25 + " " + E + " 0Z";
    return "path('" + d + "')";
  }

  function packTeil(p, seite, H, karten) {
    var ebene = H.el("div", "pack-buehne");
    var pack = H.el("button", "pack");
    pack.type = "button";
    pack.setAttribute("aria-label", "Kartenpack öffnen");
    pack.innerHTML = '<span class="pack-licht"></span><span class="pack-streifen"></span><span class="pack-koerper">' +
      '<span class="pack-titel">' + H.textHtml(p.titel).replace(/ /g, "<br>").replace("Top-", "Top-<br>") + "</span>" +
      '<span class="pack-jahr">2026 WRAPPED</span>' +
      '<span class="pack-fuss"><b>' + H.textHtml(p.untertitel) + "</b><i>" + H.textHtml(p.nummern) + "</i></span></span>";
    pack.querySelector(".pack-koerper").style.clipPath = packUmriss();
    var vorspann = null;
    if (p.vorspann) {
      vorspann = H.el("div", "pack-vorspann");
      vorspann.innerHTML = '<h1 class="titel satz">' + H.textHtml(p.vorspann.titel) + '</h1><p class="text">' +
        H.textHtml(p.vorspann.text) + "</p>";
      ebene.appendChild(vorspann);
      pack.style.transform = "translateY(" + PACK_TIEF + "px)";
    }
    ebene.appendChild(pack);
    var hinweis = H.el("p", "karten-hinweis pack-hinweis", p.hinweis.map(H.textHtml).join("<br>"));
    ebene.appendChild(hinweis);
    seite.appendChild(ebene);
    H.verstecken(hinweis);
    var bereit = false, offen = false, fertig = null;

    function oeffnen() {
      if (!bereit || offen) return;
      offen = true;
      hinweis.style.visibility = "hidden";
      pack.classList.add("auf");        // Wiegen anhalten, solange es aufreißt
      if (H.ruhig) { ebene.remove(); if (fertig) fertig(); return; }
      var streifen = pack.querySelector(".pack-streifen"), koerper = pack.querySelector(".pack-koerper"),
          licht = pack.querySelector(".pack-licht");
      // Riss: Streifen hebt sich, kippt und schwebt langsam weiter, am Ende raus nach oben
      streifen.animate([{ transform: "none" }, { transform: "translate(6px,-34px) rotate(-4deg)", offset: 0.12 },
                        { transform: "translate(14px,-58px) rotate(-5deg)", offset: 0.75 },
                        { transform: "translate(40px,-420px) rotate(-8deg)" }],
        { duration: 1500, easing: "linear", fill: "forwards" });
      licht.animate([{ opacity: 0 }, { opacity: 1, offset: 0.15 }, { opacity: 0.9, offset: 0.7 }, { opacity: 0 }],
        { duration: 1500, fill: "forwards" });
      koerper.animate([{ transform: "none" }, { transform: "translateY(10px) rotate(-2deg)", offset: 0.15 },
                       { transform: "translateY(14px) rotate(-2deg)" }],
        { duration: 1100, easing: H.KURVE.aus, fill: "forwards" });
      // Karten gleiten oben aus der Öffnung, während das Pack nach unten wegsinkt (Aufnahme 260,9–261,4 s):
      // Sie liegen verdeckt im Pack und steigen ein Stück, das Pack sinkt erst langsam, dann schneller;
      // so kommen die Karten oben aus der Öffnung.
      setTimeout(function () {
        if (!seite.isConnected) return;
        // Lage aus dem Layout (offsetTop), nicht aus dem Bild: laufende Bewegungen verfälschen sonst den Wert
        var oben = function (el) { var y = 0; while (el && el !== seite) { y += el.offsetTop; el = el.offsetParent; } return y; };
        // 90 px steigen; was dabei unten unter dem Pack hervorschauen würde, schneidet clip-path ab
        // (gleiche Kurve wie die Bewegung, die Kante bleibt so an der Unterkante des Packs oder darüber)
        var tief = 90;
        var ueber = Math.max(0, oben(karten) + karten.offsetHeight + tief - (oben(pack) + pack.offsetHeight - 8));
        karten.style.visibility = "";
        karten.animate([{ transform: "translateY(" + tief + "px)", clipPath: "inset(-120px -120px " + ueber + "px -120px)" },
                        { transform: "none", clipPath: "inset(-120px -120px 0px -120px)" }],
          { duration: 650, easing: "cubic-bezier(0.2, 0.7, 0.3, 1)", fill: "backwards" });
        pack.animate([{ transform: "none" }, { transform: "translateY(800px)" }],
          { duration: 750, easing: "cubic-bezier(0.55, 0, 0.85, 0.4)", fill: "forwards" })
          .onfinish = function () { ebene.remove(); };
        setTimeout(function () { if (seite.isConnected && fertig) fertig(); }, 650);
      }, 1100);
    }
    pack.addEventListener("click", function (e) { e.stopPropagation(); oeffnen(); });
    var x0 = null;
    pack.addEventListener("pointerdown", function (e) { x0 = e.clientX; });
    pack.addEventListener("pointerup", function (e) {
      if (x0 != null && Math.abs(e.clientX - x0) > 30) { e.stopPropagation(); oeffnen(); }
      x0 = null;
    });
    karten.style.visibility = "hidden";
    return {
      start: function (danach) {
        fertig = danach;
        if (H.ruhig) { pack.style.transform = ""; if (vorspann) vorspann.remove(); hinweis.style.opacity = "1"; bereit = true; return; }
        var vor = vorspann ? p.vorspann.dauer * 1000 : 0;
        if (vorspann) {
          vorspann.animate([{ opacity: 0, transform: "translateY(" + H.T.steigen + "px)" }, { opacity: 1, transform: "none" }],
            { duration: H.T.auftritt, easing: H.KURVE.aus, fill: "backwards" });
          vorspann.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, delay: vor, fill: "forwards" });
          setTimeout(function () { pack.style.transform = ""; }, vor + 800);
        }
        pack.animate([{ transform: "translateY(" + (vorspann ? PACK_TIEF : 560) + "px)" }, { transform: "none" }],
          { duration: 800, delay: vor, easing: H.KURVE.aus, fill: "both" });
        H.auftritt(hinweis, vor + 1000);
        setTimeout(function () { bereit = true; }, vor + 600);
      }
    };
  }

  // ---------- Stapel: oberstes Blatt seitlich wegwischen, darunter liegt das nächste ----------
  // Gemeinsam für Albenkiste und Sammelkarten (Aufnahme 169–171 s und 266–270 s): das oberste
  // Stück wird nach rechts gezogen, kippt leicht und fliegt in etwa 400 ms weg; die übrigen rücken
  // nach vorn. Tippen ruft tippen(i) auf, Wischen nach rechts oder links blättert, sonst der Takt.
  function stapel(o) {
    var H = o.H, teile = o.teile, nr = 0, uhr = null, gewischt = false;
    teile.forEach(function (t, i) { t.style.zIndex = String(teile.length - i); o.box.appendChild(t); });
    function ordnen() {
      teile.forEach(function (t, i) {
        var tiefe = i - nr;
        if (tiefe < 0) return;                         // weggewischt
        var k = Math.min(tiefe, 2);
        var v = o.versatz || [8, 5];         // Karten nach rechts unten, Kiste nach oben (Hüllen schauen oben heraus)
        t.style.transform = k ? "translate(" + (v[0] * k) + "px," + (v[1] * k) + "px) scale(" + (1 - 0.02 * k) + ")" : "";
        t.style.opacity = tiefe > 2 ? "0" : "";
        t.classList.toggle("oben", tiefe === 0);
      });
    }
    function weg(t, rueck) {
      var zu = "translate(130%, 30px) rotate(14deg)";
      t.style.transition = "none";               // sonst springt die Übergangsregel nach dem Ende dazwischen
      if (H.ruhig) { t.style.transform = rueck ? "" : zu; t.style.opacity = rueck ? "" : "0"; return; }
      var a = t.animate(rueck ? [{ transform: zu, opacity: 0 }, { transform: "none", opacity: 1 }]
                              : [{ transform: t.style.transform || "none", opacity: 1 }, { transform: zu, opacity: 0 }],
        { duration: rueck ? 380 : 420, easing: rueck ? H.KURVE.aus : "cubic-bezier(0.4, 0, 0.9, 0.6)", fill: "forwards" });
      a.onfinish = function () { t.style.transform = rueck ? "" : zu; t.style.opacity = rueck ? "" : "0"; a.cancel(); if (rueck) t.style.transition = ""; };
    }
    function gehe(i) {
      if (i < 0 || i >= teile.length || i === nr) return;
      var alt = nr;
      nr = i;
      if (i > alt) weg(teile[alt], false); else weg(teile[i], true);
      ordnen();
      if (o.wechsel) o.wechsel(i);
    }
    function takt() {
      clearTimeout(uhr);
      if (!o.takt || nr >= teile.length - 1) return;
      uhr = setTimeout(function () { if (o.box.isConnected) { gehe(nr + 1); takt(); } }, o.takt * 1000);
    }
    // nach einem Wisch kein Tippen – auch nicht auf der Karte selbst (Fangphase)
    o.box.addEventListener("click", function (e) {
      if (gewischt) { gewischt = false; e.stopPropagation(); e.preventDefault(); }
    }, true);
    o.box.addEventListener("click", function (e) {
      e.stopPropagation();
      if (!o.tippenSelbst) gehe(nr + 1);
      takt();
    });
    o.box.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight" || (!o.tippenSelbst && (e.key === "Enter" || e.key === " "))) {
        e.preventDefault(); e.stopPropagation(); gehe(nr + 1); takt();
      } else if (e.key === "ArrowLeft") { e.preventDefault(); e.stopPropagation(); gehe(nr - 1); takt(); }
    });
    var x0 = null, y0 = null;
    o.box.addEventListener("pointerdown", function (e) { x0 = e.clientX; y0 = e.clientY; });
    o.box.addEventListener("pointerup", function (e) {
      if (x0 == null) return;
      var dx = e.clientX - x0, dy = e.clientY - y0; x0 = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
        e.stopPropagation(); gewischt = true;
        gehe(dx > 0 ? nr + 1 : nr - 1); takt();
      }
    });
    ordnen();
    return { gehe: gehe, takt: takt, nr: function () { return nr; } };
  }

  // ---------- Albenkiste (Aufnahme 164–191 s) ----------
  // Oben die „2026“-Hülle mit der Anzahl, darunter Platz 5 bis 1. Nach Platz 1 kommt Weiter.
  V.kiste = function (s, inhalt, seite, H) {
    inhalt.className = "inhalt kiste";
    var box = H.el("div", "kiste-stapel");
    box.setAttribute("role", "button");
    box.setAttribute("tabindex", "0");
    box.setAttribute("aria-label", "Nächstes Album");
    inhalt.appendChild(box);
    var tafel = H.el("div", "kiste-text");
    tafel.dataset.a = "geschw";
    inhalt.appendChild(tafel);
    var hinweis = H.el("p", "kiste-hinweis", "← " + H.textHtml(s.hinweis) + " →", "text");
    inhalt.appendChild(hinweis);

    var teile = [H.el("div", "kiste-huelle deckblatt", '<span class="kiste-2026">' + window.DATEN.jahr + "</span>")];
    s.alben.forEach(function (a) {
      var h = H.el("div", "kiste-huelle");
      var img = H.el("img"); img.alt = ""; img.src = H.bild("album-" + a.rang);
      h.appendChild(img);
      teile.push(h);
    });
    function textSetzen(i) {
      if (i === 0) {
        tafel.innerHTML = '<h1 class="titel satz">' + H.textHtml(s.titel) + "</h1>" +
          '<p class="text">' + H.textHtml(s.text) + "</p>";
        return;
      }
      var a = s.alben[i - 1];
      tafel.innerHTML = '<p class="ueber">' + H.textHtml(a.eyebrow || "Dein #" + a.rang + "-Album:") + "</p>" +
        '<h1 class="titel medien-titel">' + H.textHtml(a.titel) + "</h1>" +
        '<p class="medien-kuenstler">' + H.textHtml(a.kuenstler) + "</p>" +
        (a.text ? '<p class="text">' + H.textHtml(a.text) + "</p>" : "");
    }
    textSetzen(0);
    var fertigMelden = null, gemeldet = false;
    var st = stapel({ H: H, box: box, teile: teile, versatz: [3, -8], wechsel: function (i) {
      hinweis.style.visibility = i === 0 ? "" : "hidden";
      if (H.ruhig) textSetzen(i);
      else {
        // Text wechselt nach dem Wegwischen: kurz aus, dann neu herein (Aufnahme: ~300 ms später)
        tafel.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120, delay: 200, fill: "forwards" }).onfinish = function () {
          textSetzen(i);
          tafel.animate([{ opacity: 0, transform: "translateY(" + H.T.steigen / 2 + "px)" }, { opacity: 1, transform: "none" }],
            { duration: H.T.auftritt, easing: H.KURVE.aus, fill: "forwards" });
        };
      }
      if (i === teile.length - 1 && fertigMelden && !gemeldet) {
        gemeldet = true;
        setTimeout(function () { if (seite.isConnected) fertigMelden(); }, 2500);
      }
    } });
    return {
      eigeneZeit: true,
      start: function (fertig) {
        fertigMelden = fertig;
        if (H.ruhig) { fertig(); return; }
        // Einflug (Aufnahme 163,1–163,9 s): der Stapel kommt von unten, die Hüllen darunter mit Nachlauf
        teile.forEach(function (t, i) {
          var basis = t.style.transform || "translate(0,0)";
          t.animate([{ transform: "translateY(" + (720 + i * 90) + "px) " + basis }, { transform: basis }],
            { duration: 800 + i * 60, delay: 150 + i * 50, easing: H.KURVE.aus, fill: "backwards" });
        });
      }
    };
  };

  // ---------- Jahresauswahl: Leiste mit Jahren, je Jahr Thema, Bild und Satz ----------
  V.jahre = function (s, inhalt, seite, H) {
    inhalt.className = "inhalt jahre";
    var buehne = H.el("div", "jahr-buehne");
    var jahrEl = H.el("p", "jahr-zahl");
    var bildBox = H.el("div", "jahr-bild");
    var img = H.el("img"); img.alt = "";
    bildBox.appendChild(img);
    var ueber = H.el("p", "ueber jahr-ueber");
    var text = H.el("p", "text jahr-text");
    buehne.appendChild(ueber); buehne.appendChild(jahrEl); buehne.appendChild(bildBox); buehne.appendChild(text);
    buehne.dataset.a = "held";
    inhalt.appendChild(buehne);
    var leiste = H.el("div", "jahr-leiste");
    leiste.setAttribute("role", "tablist");
    var chips = s.liste.map(function (j, i) {
      var b = H.el("button", "jahr-chip", String(j.jahr));
      b.type = "button";
      b.setAttribute("role", "tab");
      b.addEventListener("click", function (e) { e.stopPropagation(); zeige(i, true); });
      leiste.appendChild(b);
      return b;
    });
    inhalt.appendChild(leiste);

    var nr = -1, uhr = null, fertigMelden = null, angehalten = false;
    function zeige(i, vonHand) {
      if (vonHand) { angehalten = true; clearTimeout(uhr); if (fertigMelden) { fertigMelden(); fertigMelden = null; } }
      nr = i;
      var j = s.liste[i];
      seite.dataset.thema = j.thema;                  // Farbe, Glut und Chip wechseln sofort
      chips.forEach(function (c, k) {
        c.classList.toggle("an", k === i);
        c.setAttribute("aria-selected", k === i ? "true" : "false");
      });
      mitteLeiste();
      // Alter Inhalt in 83 ms aus, neuer von 280 bis 720 ms ein
      var setzen = function () {
        jahrEl.textContent = j.jahr;
        ueber.innerHTML = j.eyebrow ? H.textHtml(j.eyebrow) : "";
        ueber.hidden = !j.eyebrow;
        img.src = H.bild("jahr-" + j.jahr);
        bildBox.classList.toggle("rund", !!j.rund);
        text.innerHTML = H.textHtml(j.text);
      };
      if (H.ruhig || vonHand === "erst") { setzen(); return; }
      buehne.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 83, fill: "forwards" }).onfinish = function () {
        setzen();
        buehne.animate([{ opacity: 0 }, { opacity: 0, offset: 0.39 }, { opacity: 1 }],
          { duration: 720, fill: "forwards" });
      };
    }
    // Leiste so schieben, dass das aktive Jahr in der Mitte steht (300 ms);
    // erst messbar, wenn die Seite im Dokument hängt
    function mitteLeiste() {
      var c = chips[nr];
      if (!c.offsetWidth) return;
      leiste.style.transform = "translateX(" + (201 - (c.offsetLeft + c.offsetWidth / 2)) + "px)";
    }
    zeige(0, "erst");
    return {
      eigeneZeit: true,
      start: function (fertig) {
        fertigMelden = fertig;
        mitteLeiste();
        if (H.ruhig) { fertig(); fertigMelden = null; return; }
        (function weiter() {
          uhr = setTimeout(function () {
            if (!seite.isConnected || angehalten) return;
            if (nr < s.liste.length - 1) { zeige(nr + 1); weiter(); }
            else if (fertigMelden) { fertigMelden(); fertigMelden = null; }
          }, s.proJahr || 2600);
        })();
      }
    };
  };

  // ---------- Teilen-Karten: drei Karten zum Durchwischen (Aufnahme 368–375 s) ----------
  // Jede Karte trägt ihr eigenes Thema; Kopf mit Feld und Bild, darunter die Werte.
  function teilKarte(k, H) {
    var karte = H.el("div", "teil-karte");
    karte.dataset.thema = k.thema;
    var kopf = H.el("div", "teil-kopf");
    var feld = H.el("div", "feld mit-bild");
    kopf.appendChild(feld);
    if (window.Feld) window.Feld.starten(feld, "blasen", k.thema, H.ruhig);
    (k.bilder || []).forEach(function (b) {
      var img = H.el("img", "teil-bild" + (b.rund ? " rund" : ""));
      img.alt = ""; img.src = H.bild(b.bild);
      img.style.cssText = "left:" + b.x + "px;top:" + b.y + "px;width:" + b.g + "px;height:" + b.g + "px";
      kopf.appendChild(img);
    });
    karte.appendChild(kopf);
    var g = H.el("div", "teil-raster");
    g.innerHTML = k.felder.map(function (f) {
      var inhalt = Array.isArray(f.wert)
        ? "<ol>" + f.wert.map(function (n, i) { return "<li>" + (i + 1) + " " + H.textHtml(n) + "</li>"; }).join("") + "</ol>"
        : "<b>" + H.textHtml(String(f.wert)) + "</b>" + (f.unter ? "<i>" + H.textHtml(f.unter) + "</i>" : "");
      return '<div class="' + (f.breit ? "breit" : "") + (Array.isArray(f.wert) ? " liste" : "") + '"><small>' +
        H.textHtml(f.titel) + "</small>" + inhalt + "</div>";
    }).join("");
    karte.appendChild(g);
    karte.appendChild(H.el("p", "teil-fuss", '<span class="teil-zeichen"></span>WRAPPED ' + window.DATEN.jahr));
    return karte;
  }

  V.teilkarten = function (s, inhalt, seite, H) {
    inhalt.className = "inhalt teilkarten";
    var titel = H.el("p", "ueber teil-titel", "", "held");
    inhalt.appendChild(titel);
    var buehne = H.el("div", "teil-buehne");
    var spur = H.el("div", "teil-spur");
    var karten = s.karten.map(function (k) { var e = teilKarte(k, H); spur.appendChild(e); return e; });
    buehne.appendChild(spur);
    buehne.dataset.a = "geschw";
    inhalt.appendChild(buehne);
    var punkte = H.el("div", "teil-punkte");
    punkte.setAttribute("role", "tablist");
    var knoepfe = s.karten.map(function (k, i) {
      var b = H.el("button", "teil-punkt");
      b.type = "button";
      b.setAttribute("aria-label", k.titel);
      b.addEventListener("click", function (e) { e.stopPropagation(); zeige(i); takt(); });
      punkte.appendChild(b);
      return b;
    });
    inhalt.appendChild(punkte);
    var teilen = H.el("button", "pille teil-knopf", "Teilen");
    teilen.type = "button";
    teilen.addEventListener("click", function (e) {
      e.stopPropagation();
      H.melden("Teilen geht hier nur als Bildschirmfoto.");
    });
    inhalt.appendChild(teilen);
    inhalt.appendChild(H.el("p", "teil-wischen", "Wische für mehr …", "text"));

    var nr = -1, uhr = null, fertigMelden = null, gemeldet = false;
    var BREITE = 300, ABSTAND = 16;
    function zeige(i) {
      if (i < 0 || i >= karten.length) return;
      nr = i;
      spur.style.transform = "translateX(" + (201 - BREITE / 2 - i * (BREITE + ABSTAND)) + "px)";
      karten.forEach(function (k, j) { k.classList.toggle("an", j === i); });
      knoepfe.forEach(function (b, j) { b.setAttribute("aria-selected", j === i ? "true" : "false"); });
      titel.innerHTML = H.textHtml(s.karten[i].titel);
      seite.dataset.thema = s.karten[i].thema;
      if (i === karten.length - 1 && fertigMelden && !gemeldet) {
        gemeldet = true;
        setTimeout(function () { if (seite.isConnected) fertigMelden(); }, 2500);
      }
    }
    function takt() {
      clearTimeout(uhr);
      if (nr >= karten.length - 1) return;
      uhr = setTimeout(function () { if (seite.isConnected) { zeige(nr + 1); takt(); } }, (s.proKarte || 3.5) * 1000);
    }
    karten.forEach(function (k, i) {
      k.addEventListener("click", function (e) {
        e.stopPropagation();
        if (gewischt) { gewischt = false; return; }   // nach einem Wisch nicht zurückspringen
        zeige(i); takt();
      });
    });
    var x0 = null, y0 = null, gewischt = false;
    buehne.addEventListener("pointerdown", function (e) { x0 = e.clientX; y0 = e.clientY; });
    buehne.addEventListener("pointerup", function (e) {
      if (x0 == null) return;
      var dx = e.clientX - x0, dy = e.clientY - y0; x0 = null;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) { e.stopPropagation(); gewischt = true; zeige(nr + (dx < 0 ? 1 : -1)); takt(); }
    });
    spur.style.transition = "none";
    zeige(0);
    return {
      eigeneZeit: true,
      start: function (fertig) {
        spur.style.transition = "";
        fertigMelden = fertig;
        if (H.ruhig) { gemeldet = true; fertig(); return; }
        takt();
      }
    };
  };

  window.VORLAGEN = V;
})();
