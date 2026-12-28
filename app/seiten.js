// Seitenliste: jede Seite ist Vorlage + Inhalt + Thema + Lesezeit.
// seitenBauen(D) bekommt die Werte eines Jahres (Form wie in beispieldaten.js). Seiten ohne Daten fallen weg.
// Vorlagen: ablauf.js (teaser, stat, held, zaehler) und vorlagen.js (alle übrigen).

window.seitenBauen = function (D) {
  // Zahl fett, dazu Einzahl oder Mehrzahl
  function mitAnzahl(n, eins, viele) { return "**" + ZAHL.format(n) + "** " + (n === 1 ? eins : viele); }
  var ZAHL = new Intl.NumberFormat("de-DE");
  var MONATE = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];

  // Satz unter den Minuten: Vergleich mit dem Vorjahr bis zum gleichen Tag; ohne Vorjahr kein Satz
  function vorjahrSatz() {
    if (!D.vorjahr || !D.vorjahr.minuten) return null;
    var d = Math.round((D.minuten.gesamt / D.vorjahr.minuten - 1) * 100);
    var j = D.jahr - 1;
    if (d === 0) return "Genauso viel wie **" + j + "** im gleichen Zeitraum – du bleibst dir treu.";
    return "Das sind **" + Math.abs(d) + " % " + (d > 0 ? "mehr" : "weniger") + "** als " + j + " im gleichen Zeitraum.";
  }

  // Typ nach der Stunde mit den meisten Minuten (Seite Tageszeit und Teilkarte)
  function hoerzeitTyp(stunden) {
    var h = stunden.indexOf(Math.max.apply(null, stunden));
    if (h >= 5 && h < 11) return "Frühaufsteher*in";
    if (h >= 11 && h < 17) return "Tagmensch";
    if (h >= 17 && h < 22) return "Feierabend-Hörer*in";
    return "Nachteule";
  }

  // Sound-Status: Name und Satz nach dem Anteil wiederholter Streams (0..1); dazu, ob die wiederholten
  // Songs gespeichert sind ("selten"/"oft" oder Anteil 0..1). Jede Stufe hat ihren eigenen Satz.
  function soundStatus(w, gespeichert) {
    var p = Math.round(w * 100), stufe;
    if (p >= 80) stufe = ["Endlosschleife", "Hast du einen Song gefunden, gibst du ihn nicht mehr her: **" + p + " %** deiner Streams waren wiederholte Songs"];
    else if (p >= 60) stufe = ["Dauerschleife", "Wenn dir ein Song gefällt, läuft er wieder und wieder: **" + p + " %** deiner Streams waren wiederholte Songs"];
    else if (p >= 40) stufe = ["Offenes Ohr", "Lieblingssongs und Neues halten sich bei dir die Waage: **" + p + " %** deiner Streams waren wiederholte Songs"];
    else if (p >= 20) stufe = ["Entdecker*in", "Du bist lieber unterwegs als zu Hause: nur **" + p + " %** deiner Streams waren wiederholte Songs"];
    else stufe = ["Immer was Neues", "Kaum ein Song lief bei dir zweimal: nur **" + p + " %** deiner Streams waren wiederholte Songs"];
    var g = typeof gespeichert === "number" ? (gespeichert < 0.25 ? "selten" : gespeichert >= 0.6 ? "oft" : null) : gespeichert;
    var schluss = ".";
    if (p >= 40 && g === "selten") schluss = ", aber du hast sie nur selten in deiner Bibliothek gespeichert.";
    if (p >= 40 && g === "oft") schluss = " – und die meisten davon hast du auch gespeichert.";
    return { titel: stufe[0], text: stufe[1] + schluss };
  }
  var SOUND = soundStatus(D.soundStatus.wiederholt, D.soundStatus.gespeichert);

  // Wort über dem Minutenzähler, je erreichtem Wert
  var STUFEN = [{ label: "Nice", ab: 0 }, { label: "Krass", ab: 450 }, { label: "Bravo", ab: 700 },
    { label: "Crazy", ab: 10000 }, { label: "Wow wow wow wow", ab: 40000 }, { label: "Wie geht das?!!!", ab: 60000 }];

  var S = [];
  function seite(o) { S.push(o); }

  // ---------- Einstieg ----------
  seite({ vorlage: "intro", thema: "lilac", feld: { art: "boegen" }, teilen: false,
    titel: "Mach dich bereit" + (D.name ? ", " + D.name : "") });
  // Wie in der Aufnahme: großes Cover, Datum, Überzeile, Titel als Satz „Song“ von Künstler
  // Vorspann (Aufnahme 14,7–18,3 s): Cover groß oben, „1. Januar 00:00“, die Uhr läuft auf die Startzeit
  seite({ vorlage: "medien", thema: "coral", feld: { art: "glut" }, dauer: 8, gross: true, uhr: D.ersterSong.vorspann,
    bild: "erster-song", datum: D.ersterSong.datum, ueber: D.ersterSong.eyebrow,
    titel: "„" + D.ersterSong.titel + "“ von " + D.ersterSong.kuenstler });

  // ---------- Minuten ----------
  seite({ vorlage: "teaser", thema: "lime", feld: { art: "ringe", skala: "coral" }, dauer: 2.8,
    titel: "Du hast dieses Jahr viel Musik gehört", text: "Wir haben mitgezählt." });
  seite({ vorlage: "zaehler", thema: "coral", feld: { art: "ringe", skala: "coral" }, stufen: STUFEN, schwellen: [500, 2000, 10000, 50000, 100000], text: vorjahrSatz(),
    zahl: D.minuten.gesamt, einheit: "Gehörte Minuten" });
  // Eigene Seite (nicht im Original): Schnitt je Tag, im Aufbau der Alters-Seite
  if (D.minuten.tage) (function () {
    var proTag = D.minuten.gesamt / D.minuten.tage;
    var eins = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 1 });
    var ganz = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 0 });
    seite({ vorlage: "held", thema: "coral", feld: { art: "ringe", skala: "coral" },
      ueber: "So viele Minuten waren es im Schnitt – jeden Tag",
      zahl: Math.round(proTag),
      text: "Das sind **" + eins.format(proTag / 60) + " Stunden** am Tag, vom " + D.zeitraum.replace(" – ", " bis zum ") +
        ". Zusammen **" + ganz.format(D.minuten.gesamt / 1440) + " volle Tage** Musik." });
  })();
  // Eigene Seiten (nicht im Original), nur mit Daten:
  // längste Serie von Tagen mit Musik (D.serie = { tage, von, bis }) und Tageszeit (D.tageszeit.stunden = 24 Werte)
  if (D.serie) seite({ vorlage: "held", thema: "coral", feld: { art: "ringe", skala: "coral" },
    ueber: "So viele Tage am Stück lief bei dir Musik", zahl: D.serie.tage,
    text: "Deine längste Serie: vom **" + D.serie.von + "** bis zum **" + D.serie.bis + "** – kein einziger Tag ohne." });
  if (D.tageszeit) seite({ vorlage: "tageszeit", thema: "lime", feld: { art: "ringe", skala: "coral" }, dauer: 6,
    stunden: D.tageszeit.stunden, typ: hoerzeitTyp(D.tageszeit.stunden) });

  // ---------- Musikalisches Alter, Genres ----------
  if (D.alter) {
    seite({ vorlage: "teaser", thema: "lilac", feld: { art: "faecher" }, dauer: 2.8,
      titel: "Neues Jahr, neues musikalisches Alter?", text: "Finden wir es heraus." });
    seite({ vorlage: "held", thema: "lilac", feld: { art: "boegen" },
      ueber: "Dein musikalisches Alter", zahl: D.alter.zahl, text: D.alter.text });
  }
  if (D.genres) {
    seite({ vorlage: "teaser", thema: "coral", feld: { art: "ringe" }, dauer: 3.0, satz: true,
      titel: "Du hast Musik aus " + mitAnzahl(D.genres.anzahl, "Genre", "Genres") + " gehört",
      text: "Wird einem bei so viel Hin und Her nicht schwindelig?" });
    seite({ vorlage: "rangliste", thema: "coral", feld: { art: "ringe", skala: "coral" }, dauer: 8,
      titel: "Deine Top-Genres", hinweis: "Zum Ändern der Songs tippen", liste: D.genres.liste, songs: D.genres.songs,
      // feste Farbe je Genre (Platz 1 = Startfarbe der Seite), Nachbarn nie gleich
      farben: ["coral", "lime", "lilac", "lime", "coral"] });
  }

  // ---------- Sound-Status ----------
  seite({ vorlage: "teaser", thema: "lilac", feld: { art: "glut" }, dauer: 3.0,
    titel: "Bei dir und deiner Musik hat die Chemie gestimmt", text: "Und was ist dein Sound-Status?" });
  seite({ vorlage: "medien", thema: "lilac", feld: { art: "glut" }, dauer: 7, rund: true, vorspiel: "herz",
    bild: "sound-status", titelZuerst: true, ueber: "Dein Sound-Status", titel: SOUND.titel, text: SOUND.text });

  // ---------- Songs ----------
  seite({ vorlage: "teaser", thema: "coral", feld: { art: "ringe" }, dauer: 3.3, satz: true,
    titel: mitAnzahl(D.songs.anzahl, "Song hat", "Songs haben") + " dein Jahr begleitet",
    text: "Aber einer steht klar an der Spitze. Das schreit nach Countdown." });
  D.songs.countdown.forEach(function (c) {
    seite({ vorlage: "medien", thema: c.rang === 1 ? "lime" : "coral", feld: { art: c.rang === 1 ? "boegen" : "glut", skala: "coral" },
      dauer: c.rang === 1 ? 10 : 9, bild: "song-" + c.rang, vorspiel: "suche", rang: c.rang === 1 ? null : c.rang,
      ueber: c.eyebrow, titel: c.titel, kuenstler: c.kuenstler, text: c.text });
  });
  seite({ vorlage: "rekap", thema: "coral", feld: { art: "glut" }, dauer: 5, titel: "Deine Top-Songs",
    eintraege: D.songs.liste.slice(0, 5).map(function (z, i) {
      return { titel: z[0], kuenstler: z[1], bild: "song-" + (i + 1) };
    }),
    top20: { titel: "Top-Songs", zeitraum: D.zeitraum, erklaerung: "Der Rang richtet sich danach, wie oft du jeden Song gestreamt hast.",
      spalteName: "Song", spalte: "Streams", bildPraefix: "song-", liste: D.songs.liste, verlauf: D.songs.verlauf } });

  // ---------- On Repeat ----------
  // Der Song, der an einem einzigen Tag am öftesten lief
  if (D.onRepeat) seite({ vorlage: "medien", thema: "lime", feld: { art: "ringe", skala: "coral" }, dauer: 6,
    bild: D.onRepeat.bild, ueber: "Dein On-Repeat-Moment", titel: D.onRepeat.titel, kuenstler: D.onRepeat.kuenstler,
    text: "Am **" + D.onRepeat.datum + "** lief dieser Song **" + D.onRepeat.wiedergaben + "**-mal – an einem einzigen Tag." });

  // ---------- Alben ----------
  if (D.alben) {
    seite({ vorlage: "kiste", thema: "lilac", feld: { art: "blasen" },
      titel: "Du hast " + mitAnzahl(D.alben.anzahl, "Album", "Alben") + " gehört",
      text: "Stöbere etwas herum und finde dein Top-Album.", hinweis: "Zum Durchstöbern wischen",
      alben: D.alben.kiste });
    // Zusammenfassung als Collage (Lage aus der Aufnahme bei 187 s abgenommen)
    seite({ vorlage: "namen", thema: "lilac", feld: { art: "blasen" }, dauer: 5, titel: "Deine Top-Alben",
      collageHoehe: 290, collage: [
        { bild: "album-1", x: 25, y: 30, g: 157, dreh: -2 }, { bild: "album-2", x: 168, y: 16, g: 147, dreh: 2 },
        { bild: "album-3", x: 84, y: 156, g: 126, dreh: -1 }, { bild: "album-4", x: 184, y: 196, g: 80, dreh: 3 },
        { bild: "album-5", x: 283, y: 192, g: 84, dreh: -3 }].slice(0, D.alben.kiste.length),
      liste: D.alben.kiste.slice().reverse().map(function (a) { return [a.titel, a.kuenstler]; }),
      top20: { titel: "Top-Alben", zeitraum: D.zeitraum, erklaerung: "Der Rang richtet sich danach, wie viele Minuten du jedes Album gehört hast.", spalteName: "Album",
        spalte: "Minuten", bildPraefix: "album-", liste: D.alben.liste, verlauf: D.alben.verlauf } });
  }

  // ---------- Dein Jahr, Tag für Tag ----------
  // Jahreskugel: ein Strahl je Tag, Länge = Minuten, in der Mitte die Tage mit Musik, der Tag des Jahres leuchtet.
  if (D.tagesverlauf) {
    seite({ vorlage: "teaser", thema: "lime", feld: { art: "portal", skala: "coral" }, dauer: 3.3,
      titel: "Wir haben dir ein Ticket durch dein Jahr gebucht.", text: "Sitz in der Mitte, sorry." });
    seite({ vorlage: "jahreskugel", thema: "lime", feld: { art: "portal", skala: "coral" }, dauer: 9,
      jahr: D.jahr, tage: D.tagesverlauf.minuten });
  }

  // ---------- Podcasts ----------
  if (D.podcasts) {
    seite({ vorlage: "teaser", thema: "coral", feld: { art: "blasen", wachsen: { x: 210, y: 720 } }, dauer: 3.0,
      titel: "Es gab so viele Inhalte zu entdecken", text: "Du hast " + mitAnzahl(D.podcasts.minuten, "Minute", "Minuten") + " lang Podcasts gehört." });
    seite({ vorlage: "medien", thema: "coral", feld: { art: "blasen" }, dauer: 5,
      bild: "podcast", ueber: "Dein Top-Podcast", titel: D.podcasts.top.titel,
      text: "Du hast den Podcast " + mitAnzahl(D.podcasts.top.minuten, "Minute", "Minuten") + " lang gehört." });
  }

  // ---------- Hörbücher (eigene Seite, nur mit Daten) ----------
  if (D.hoerbuecher && D.hoerbuecher.top) {
    seite({ vorlage: "teaser", thema: "lilac", feld: { art: "blasen", wachsen: { x: 210, y: 720 } }, dauer: 3.0,
      titel: "Und dann waren da noch die Geschichten", text: "Du hast **" + ZAHL.format(D.hoerbuecher.minuten) + "** Minuten lang Hörbücher gehört." });
    seite({ vorlage: "medien", thema: "lilac", feld: { art: "blasen" }, dauer: 5,
      buch: { titel: D.hoerbuecher.top.titel, autor: D.hoerbuecher.top.autor }, ueber: "Dein Top-Hörbuch",
      titel: D.hoerbuecher.top.titel, kuenstler: D.hoerbuecher.top.autor,
      text: "Du hast ihm **" + ZAHL.format(D.hoerbuecher.top.minuten) + "** Minuten lang zugehört." });
  }

  // ---------- Künstler ----------
  var ARTIST1 = D.kuenstler.karten[D.kuenstler.karten.length - 1];
  // Teaser, Pack und alle fünf Karten auf einer Seite (wie in der Aufnahme): das Pack schaut unten
  // hervor, steigt auf, wird von Hand aufgerissen, die Karten steigen heraus; #5 oben, Nr. 1 am Ende
  seite({ vorlage: "karten", thema: "lilac", feld: { art: "glut" },
    pack: { vorspann: { titel: "Du hast " + mitAnzahl(D.kuenstler.anzahl, "Artist", "Artists") + " gestreamt", text: "Deine Favoriten sind hier drin.", dauer: 2 },
      titel: "Deine Top-Artists", untertitel: "SAMMELKARTENPACK", nummern: "Nr. 1–" + D.kuenstler.karten.length,
      hinweis: ["Zum Öffnen wischen", "*knister knister*"] }, karten: D.kuenstler.karten,
    hinweis: ["Zum Umdrehen tippen", "Zum Weitermachen nach rechts wischen"], titel: "Dein Top-Artist",
    text: "Ihr habt " + mitAnzahl(ARTIST1.minuten, "Minute", "Minuten") + " miteinander verbracht – mehr als mit allen anderen." });
  seite({ vorlage: "namen", thema: "lilac", feld: { art: "glut" }, dauer: 5,
    titel: "Deine Top-Artists", collageHoehe: 270, collage: [
      { bild: "artist-1", x: 58, y: 3, g: 147, rund: true }, { bild: "artist-2", x: 210, y: 43, g: 140, rund: true },
      { bild: "artist-3", x: 58, y: 163, g: 88, rund: true }, { bild: "artist-4", x: 156, y: 175, g: 82, rund: true },
      { bild: "artist-5", x: 259, y: 192, g: 68, rund: true }].slice(0, D.kuenstler.karten.length),
    liste: D.kuenstler.karten.slice().reverse().map(function (k) { return k.name; }) });
  // Eigene Seite (nicht im Original): D.monatsArtists = [{ monat, name, bild }]
  if (D.monatsArtists) seite({ vorlage: "monate", thema: "lilac", feld: { art: "glut" }, dauer: 6,
    titel: "Dein Top-Artist, Monat für Monat", monate: D.monatsArtists });

  // ---------- Zeitmaschine ----------
  if (D.jahre) {
    seite({ vorlage: "teaser", thema: "lilac", feld: { art: "warp" }, dauer: 3.3,
      titel: "Und eine Sache noch!", text: "Wir haben eine Zeitmaschine für dich gebaut. Los geht es im Jahr " + D.jahre[0].jahr + "." });
    seite({ vorlage: "jahre", thema: "lilac", feld: { art: "glut" }, liste: D.jahre, proJahr: 2600 });
  }

  // ---------- Abschluss ----------
  seite({ vorlage: "teaser", thema: "lilac", feld: { art: "boegen" }, dauer: 3.0,
    titel: "Was für ein Jahr!", text: "Sieh dir an, was du alles erreicht hast." });
  var SONG1 = D.songs.liste[0], ALBUM1 = D.alben && D.alben.liste[0], POD = D.podcasts && D.podcasts.top;
  var HOERZEIT = D.tageszeit ? [{ titel: "Hörzeit", wert: hoerzeitTyp(D.tageszeit.stunden) }] : [];
  var artistNamen = D.kuenstler.karten.slice().reverse().map(function (k) { return k.name; });
  seite({ vorlage: "teilkarten", thema: "coral", feld: { art: "glut" }, teilen: false, proKarte: 3.5,
    karten: [
      { titel: "Dein Jahr in Musik", thema: "coral", bilder: [{ bild: "artist-1", x: 60, y: 22, g: 180 }],
        felder: [{ titel: "Top-Artists", wert: artistNamen },
                 { titel: "Top-Songs", wert: D.songs.liste.slice(0, 5).map(function (z) { return z[0]; }) },
                 { titel: "Gehörte Minuten", wert: ZAHL.format(D.minuten.gesamt) }].concat(HOERZEIT) },
      { titel: "Deine Top-Momente", thema: "lilac",
        bilder: [{ bild: "artist-1", x: 84, y: 14, g: 82 }, { bild: "song-1", x: 168, y: 40, g: 80 }]
          .concat(POD ? [{ bild: "podcast", x: 36, y: 96, g: 82 }] : [])
          .concat(ALBUM1 ? [{ bild: "album-1", x: 124, y: 116, g: 80 }] : []),
        felder: [{ titel: "Top-Artist", wert: ARTIST1.name, unter: ZAHL.format(ARTIST1.minuten) + " Minuten" },
                 { titel: "Top-Song", wert: SONG1[0], unter: ZAHL.format(SONG1[2]) + " Wiedergaben" }]
          .concat(POD ? [{ titel: "Top-Podcast", wert: POD.titel, unter: ZAHL.format(POD.minuten) + " Minuten" }] : [])
          .concat(ALBUM1 ? [{ titel: "Top-Album", wert: ALBUM1[0], unter: ZAHL.format(ALBUM1[2]) + " Minuten" }] : []) },
      { titel: "Deine musikalische Identität", thema: "lime", bilder: [{ bild: "identitaet", x: 60, y: 14, g: 180, rund: true }],
        felder: [{ titel: "Sound-Status", wert: SOUND.titel },
                 { titel: "Tag des Jahres", wert: tagDesJahres().datum }].concat(HOERZEIT)
          .concat(D.serie ? [{ titel: "Längste Serie", wert: D.serie.tage + " Tage" }] : []) }
    ] });

  // Stärkster Tag aus dem Tagesverlauf (Minuten je Tag ab 1. Januar)
  function tagDesJahres() {
    var m = D.tagesverlauf.minuten, i = m.indexOf(Math.max.apply(null, m));
    var d = new Date(D.jahr, 0, 1 + i);
    return { index: i, minuten: m[i], datum: d.getDate() + ". " + MONATE[d.getMonth()] };
  }

  return S;
};
