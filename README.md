# Open Wrapped

Ein Jahresrückblick für Musik als bildschirmfüllende Story, im Stil von Spotify Wrapped 2026.
Dieses Repo zeigt, wie der Rückblick aussieht und sich bewegt. Die Hördaten sollen aus
[Lumio](https://github.com/PalmarHealer/lumio) kommen; dieser Einbau ist geplant und noch nicht Teil des Repos.

Kein Projekt von Spotify und nicht mit Spotify verbunden.

## Ansehen

Repo herunterladen und `index.html` im Browser öffnen. Es braucht keinen Server und keine Installation.
Die Schriften kommen von Google Fonts; ohne Internet springt eine Ersatzschrift ein.

Weiter geht es mit Leertaste, Pfeil nach unten, Mausrad oder Wischen. `index.html#seite=12` springt nach dem Start
direkt zu einer Seite (gezählt ab 0).

Alle Namen, Titel und Zahlen sind erfunden. Cover und Fotos sind gezeichnete Platzhalter.

## Was zu sehen ist

34 Seiten in dieser Reihenfolge:

1. Begrüßung und erster Song des Jahres
2. Gehörte Minuten, Schnitt je Tag, längste Serie, Tageszeit
3. Musikalisches Alter und Top-Genres
4. Sound-Status
5. Countdown der drei Top-Songs, Top 5 mit aufklappbarer Top 20, On-Repeat-Moment
6. Albenkiste zum Durchwischen und Top-Alben
7. Das Jahr als Kugel mit einem Strahl je Tag
8. Podcasts und Hörbücher
9. Sammelkartenpack mit den Top-Artists, dazu der Top-Artist je Monat
10. Zeitmaschine durch frühere Jahre
11. Drei Karten zum Abschluss

## Aufbau

| Datei | Inhalt |
|---|---|
| `index.html` | Rahmen und Startbild |
| `app/beispieldaten.js` | Erfundene Werte, zugleich Vorlage für die Form der Daten |
| `app/seiten.js` | Reihenfolge, Texte und Farben der Seiten |
| `app/vorlagen.js` | Aufbau und Bewegung der einzelnen Seitenarten |
| `app/ablauf.js` | Seitenwechsel, Zeitbalken, Bedienung, Filmkorn |
| `app/felder.js` | Bewegte Farbfelder im Hintergrund |
| `app/bilder.js` | Gezeichnete Platzhalter für Cover und Fotos |
| `app/stil.css` | Gestaltung |

Diese Teile der Daten dürfen fehlen, dann entfallen ihre Seiten: `alter`, `genres`, `serie`, `tageszeit`, `onRepeat`,
`alben`, `podcasts`, `hoerbuecher`, `monatsArtists` und `jahre`.

## Dank

Viele Maße und Zeiten stammen aus der Design-Studie
[spotify-wrapped-design-language](https://github.com/Dhaiwat10/spotify-wrapped-design-language) von Dhaiwat10.
Ihr Code ist hier nicht enthalten.

## Lizenz

[MIT](LICENSE)
