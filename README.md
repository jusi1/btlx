# btl Planungstools – ein Tool mit fünf Bereichen

Startseite **btl Planungstools** plus die fünf Tools in einem Paket. In jedem Tool sitzt
direkt rechts neben dem **PDF-Button ein Haus**: Ein Klick führt zurück zur Startseite
(Easy/Expert wird mitgenommen). Die Kacheln der Startseite öffnen die Tools im selben Fenster.

| Ordner | Inhalt |
|---|---|
| `docs/index.html` | Startseite btl Planungstools |
| `docs/display-the-world/` … `docs/wire-it-up/` | die fünf Tools |
| `docs/btl-shim.js` | Downloads außerhalb von claude.ai (Browser-Download bzw. Teilen-Dialog in der App) |
| `docs/<tool>/btl-nav.js` | Haus-Schaltfläche neben dem PDF-Button |
| `docs/vendor/` | Bibliotheken und Schrift lokal (kein Internet nötig) |
| `ios/` | Xcode-Projekt „btl Planung“ für iPhone und iPad |

## Starten
- **Am Computer:** Ordner `docs` auf einen Webserver legen oder als GitHub Pages veröffentlichen
  (Repository → Settings → Pages → Branch `main`, Ordner `/docs`). Direkt per Doppelklick auf
  `index.html` (file://) laden einige Tools ihre Dateien nicht – dafür einen Webserver nutzen,
  z. B. im Ordner `docs`: `python3 -m http.server` und dann http://localhost:8000 öffnen.
- **GitHub Pages ist öffentlich im Internet**, auch bei privatem Repository.
- **iPhone/iPad:** `ios/BTLTools.xcodeproj` in Xcode öffnen → Signing & Capabilities → Team wählen → ▶ Run.
  Speichern (PDF, Excel, CSV) öffnet den Teilen-Dialog.

## Hinweise
- Außerhalb von claude.ai gibt es keine Team-Ablage: Rig it up! und Wire it up! speichern dann nur
  auf dem Gerät. Projekte aus den claude.ai-Artifacts sind hier nicht automatisch vorhanden –
  über die Export-/Import-Dateien (Excel/JSON) übernehmen.
- Die Tools sind für große Bildschirme gebaut: am besten Computer oder iPad, auf dem iPhone im Querformat.
- Getestet in Chrome: Startseite → jedes der fünf Tools → Haus → zurück zur Startseite,
  Easy/Expert wird mitgenommen, PDF-Export in allen fünf Tools.
  Die iOS-App wurde nicht in Xcode gebaut (kein Mac verfügbar).
