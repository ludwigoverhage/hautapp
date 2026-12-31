# Hautapp

Web-App ohne Server und ohne Bauschritt. Alle Angaben bleiben im Browser der Nutzer.

- Lokal starten: `python3 -m http.server` in diesem Ordner, dann http://localhost:8000
- Testen: `node --test`
- Veröffentlichen: den Ordner bei einem Anbieter für statische Seiten mit HTTPS hochladen. `_headers` gilt für Netlify und Cloudflare Pages.
- GitHub Pages: Einstellungen, Pages, Branch `main`, Ordner `/ (root)`. Jeder Push aktualisiert die Seite.
- Produkte pflegen: `produkte.js` (vollständige Inhaltsstoffliste je Produkt, Preise sind eine Momentaufnahme). Stoffe erkennen: `stoffe.js`. Auswahlregeln: `regeln.js`. Mein Schrank (benutzen, weglassen, Wochenplan): `meine.js`. Bewertung bei Neigung zu perioraler Dermatitis: `pod.js`, Quellen stehen dort. Suche nach Auslösern: `ausloeser.js`. Note von 1 bis 10: `note.js`.
- Fotos lesen: `foto.js` mit [Tesseract.js](https://github.com/naptha/tesseract.js) (Apache 2.0) im Ordner `ocr/`. Alles läuft auf dem Gerät. In `ocr/worker.min.js` ist eine Stelle geändert (`l.data` zu `l.code` beim Start), damit die Sprachdaten direkt übergeben werden können. `eng.b64.txt` ist `eng.traineddata` (4.0.0_best_int) in Base64.
- Strichcode und Suche: `suche.js` mit [zxing-wasm](https://github.com/Sec-ant/zxing-wasm) (MIT) im Ordner `scan/` und einem Auszug aus Open Beauty Facts in `daten/` (ODbL, siehe `daten/LIZENZ.md`). Neu erzeugen mit `tools/produktdaten.py`, danach in `sw.js` auch die Nummer von `G` erhöhen.
- Nach jeder Änderung die Versionsnummer in `sw.js` erhöhen.

## Vor dem öffentlichen Start

- Verantwortliche Person in `app.js` (Funktion `privacy`) eintragen, Impressum ergänzen, Datenschutz rechtlich prüfen lassen
- Regeln und Produktliste von einem Hautarzt prüfen lassen
- Einordnung als Kosmetik-App rechtlich prüfen lassen
