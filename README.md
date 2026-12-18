# Fitness-Tracker

Installierbare Web-App (PWA) zum Tracken von Krafttraining – gebaut für das iPhone, läuft genauso am Desktop.

**Live:** https://fitness-tracker-mani.vercel.app

![Fortschritt am Desktop](docs/desktop-fortschritt.png)

## Funktionen

- **Trainingsplan mit 5 Tagen** – Push, Pull, Beine, Rücken + Schultern, Brust + Arme. Planänderungen gelten ab einer bestimmten Woche, ältere Wochen bleiben unverändert.
- **Steigerungslogik** – zeigt pro Übung „Letztes Mal“ und was als Nächstes dran ist. Ist die obere Wiederholungsgrenze erreicht, meldet die App „Gewicht erhöhen“.
- **Ein Verlauf pro Übung** – auch wenn sie an mehreren Tagen im Plan steht. Hantel, Maschine und Körpergewicht werden getrennt geführt.
- **Muskel-Figur** – kleine Vorder- und Rückansicht bei jeder Übung, Haupt- und Hilfsmuskeln farbig markiert.
- **Fortschritt** – geschätztes Maximalgewicht (Epley) pro Woche als Diagramm, Veränderung je Übung, Trainingskalender im GitHub-Stil über ein ganzes Jahr.
- **Körper** – Gewicht mit Zielkorridor (+0,25–0,5 kg/Woche), Bauchumfang, Foto-Erinnerung.
- **Offline-fähig** – Service Worker, Daten lokal im Browser, Backup als JSON-Datei.

<p>
  <img src="docs/mobile-training.png" alt="Training am iPhone" width="280">
  &nbsp;
  <img src="docs/desktop-training.png" alt="Training am Desktop" width="520">
</p>

## Technik

- Reines HTML, CSS und JavaScript – kein Framework, kein Build-Schritt
- Diagramme und Muskel-Figuren als selbst gezeichnetes SVG
- `localStorage` für Trainingsdaten, Versionierung mit automatischer Datenmigration
- Web App Manifest + Service Worker für „Zum Home-Bildschirm“ und Offline-Nutzung

| Datei | Inhalt |
|---|---|
| `core.js` | Datenmodell, Speicherung, Migrationen, Steigerungslogik |
| `app.js` | Oberfläche (Training, Fortschritt, Körper, Plan) |
| `charts.js` | Liniendiagramme, Sparklines, Tooltips |
| `muscles.js` | Muskel-Figur und Zuordnung Übung → Muskeln |
| `sw.js` | Offline-Cache |

## Lokal starten

```bash
python -m http.server 8000
```

Dann `http://localhost:8000` öffnen. Am iPhone: Seite in Safari öffnen → Teilen → **Zum Home-Bildschirm**.

## Lizenz

MIT
