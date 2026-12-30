# Makro

Kalorien-, Makro- und Workout-Tracker in einer App: https://quasseluke.github.io/Makro/

Aufbau: `index.html` ist die App mit der Menüleiste (Heute, Training, +, Fortschritt, Profil). Training und Trainings-Fortschritt kommen aus `repup/index.html` und laufen darin in einem Rahmen (Klasse `embed` am `<html>`: ohne eigene Menüleiste, Schnee und Gewicht). `extras.js` enthält Avocado-Level, Wochenrückblick, Training verschieben und eigene Produkte. `garderobe.js` enthält alle Teile, die die Avocado mit den Leveln freischaltet, samt Hintergründen (neues Teil: eine Zeile in `OUT`). `zuhause.js` malt die Avocado-Karte im Profil: ihr Gym (neue Sache: eine Zeile in `ROOM`) und den Level-Weg. `avocado.js` enthält Stimmung, Abzeichen, Monats-Challenge und den Offline-Vorrat, `heute.js` die anpassbare Startseite und das Vorplanen, `foto.js` das Kamerafeld, `jahr.js` den Jahresrückblick, `ki.js` die KI-Helfer mit eigenem API-Schlüssel (der Schlüssel steht nie im Code), `unterwegs.js` die Fast-Food-Vorschläge samt Preisen und Nährwerten (Stand Dezember 2026), `repup/training.js` Muskelkarte und Kraftziele, `offline.js` den Zwischenspeicher für beide Service Worker. `gemeinsam.js` gleicht das Gewicht ab und legt fest, was ein Rekord ist und wie viele Punkte er bringt (`rekord.PT`). Bei jeder Änderung, auch in `repup/`, `VERSION` in `index.html` und `version.txt` gleich hochzählen (und `?v=` bei geänderten JS-Dateien), sonst lädt die App die neue Fassung nicht.

Datenquellen:
- `bls.csv`: Max Rubner-Institut (2025): Bundeslebensmittelschlüssel (BLS), Version 4.0, Karlsruhe, https://www.blsdb.de/, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.de), auf die Hauptnährwerte gekürzt, umgewandelt aus https://github.com/mafeu/waistline-bls
- Barcodes und Produktsuche: [Open Food Facts](https://world.openfoodfacts.org/) (ODbL)
- `lib/`: html5-qrcode und zbar-wasm, Lizenzen liegen daneben
