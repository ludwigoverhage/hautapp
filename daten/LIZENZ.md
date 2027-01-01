# Produktdaten

`obf.json` ist ein Auszug aus [Open Beauty Facts](https://world.openbeautyfacts.org) und [Open Products Facts](https://world.openproductsfacts.org), erstellt mit `tools/produktdaten.py`. Er enthält Strichcode, Name und Inhaltsstoffe, bereinigt und verkürzt.

`namen.json` enthält Strichcode und Name von Produkten aus Open Beauty Facts, deren Inhaltsstoffe dort fehlen oder nicht lesbar sind.

Bei Einträgen mit `f` in der dritten Spalte stammt die Liste aus dem [Bilddatensatz von Open Food Facts](https://registry.opendata.aws/openfoodfacts-images/), also aus automatisch gelesenen Packungsfotos (`tools/fototexte.py`) oder aus Packungsfotos von [Open Beauty Facts](https://world.openbeautyfacts.org) (CC BY-SA), gelesen mit `tools/fotos_lesen.py`. Die Fotos selbst sind nicht enthalten.

- Datenbank: [Open Database License (ODbL) 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Der Auszug steht unter derselben Lizenz.
- Einzelne Inhalte: [Database Contents License](https://opendatacommons.org/licenses/dbcl/1-0/)

Wer die App weitergibt, muss Open Beauty Facts und Open Products Facts als Quelle nennen und den Auszug unter der ODbL weitergeben.
Die Einträge stammen von Freiwilligen und können falsch oder veraltet sein.
