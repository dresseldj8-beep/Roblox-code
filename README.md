# D2 Roblox AI

Deutschsprachige Weboberfläche für Roblox Studio und Luau.

## Funktionen
- Chat-Oberfläche mit Chatverlauf (lokal im Browser)
- Roblox/Luau Coding-Assistent mit Beispiel-Prompts
- Projekte und Scripts lokal speichern, kopieren und löschen
- Konfigurierbarer KI-Backend-Endpunkt unter Einstellungen
- Responsive Dark-UI für Desktop, Tablet und Smartphone

## Lokal starten
Öffne `index.html` direkt oder starte `python -m http.server 8080` und öffne http://localhost:8080.

## GitHub Pages veröffentlichen
1. Repository `dresseldj8-beep/Roblox-code` öffnen.
2. Settings → Pages öffnen.
3. Unter Build and deployment `Deploy from a branch` wählen.
4. Branch `main`, Ordner `/ (root)` auswählen und speichern.
5. Die angezeigte Pages-URL öffnen.

## KI-Backend verbinden
Die Webseite enthält absichtlich keinen API-Schlüssel. Unter Einstellungen kann eine Backend-URL eingetragen werden. Der Endpunkt muss POST JSON entgegennehmen:

```json
{ "message": "Erstelle ein Roblox Sprint-System", "history": [] }
```

Erwartete Antwort:

```json
{ "reply": "Hier ist die Luau-Lösung ..." }
```

Der KI-Anbieter-Schlüssel gehört ausschließlich in eine serverseitige Umgebungsvariable, niemals in die statische Webseite. Ohne Backend läuft die Oberfläche im Demo-Modus. Echte KI-Aufrufe hängen von Anbieter, Tarif, Rate-Limits und Guthaben ab; unbegrenzte kostenlose Modellnutzung kann nicht zugesichert werden.

## Speicherhinweis
Chats und Projekte werden aktuell per localStorage im Browser gespeichert. Sie sind nicht automatisch auf anderen Geräten verfügbar. Für Benutzerkonten und Cloud-Synchronisierung wird ein Backend mit Datenbank benötigt.
