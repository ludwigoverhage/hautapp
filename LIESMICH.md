# Hautapp

Web-App ohne Server und ohne Bauschritt. Alle Angaben bleiben im Browser der Nutzer.

- Lokal starten: `python3 -m http.server` in diesem Ordner, dann http://localhost:8000
- Testen: `node --test`
- Veröffentlichen: den Ordner bei einem Anbieter für statische Seiten mit HTTPS hochladen. `_headers` gilt für Netlify und Cloudflare Pages.
- Produkte pflegen: `produkte.js` (vollständige Inhaltsstoffliste je Produkt, Preise sind eine Momentaufnahme). Stoffe erkennen: `stoffe.js`. Auswahlregeln: `regeln.js`.
- Nach jeder Änderung die Versionsnummer in `sw.js` erhöhen.

## Vor dem öffentlichen Start

- Verantwortliche Person in `app.js` (Funktion `privacy`) eintragen, Impressum ergänzen, Datenschutz rechtlich prüfen lassen
- Regeln und Produktliste von einem Hautarzt prüfen lassen
- Einordnung als Kosmetik-App rechtlich prüfen lassen
