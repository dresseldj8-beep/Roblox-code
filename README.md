# D2 Roblox AI – eigenständige lokale Wissens-KI

D2 Roblox AI läuft ohne OpenAI, Ollama, fremde KI-Modelle oder externe KI-APIs. Die Antworten entstehen direkt im eigenen Node.js-Backend aus programmierten Erkennungsregeln und einer lokalen Roblox-Wissensbasis.

## Was sie kann
- Häufige Roblox-/Luau-Themen erkennen: Sprint/Ausdauer, Leaderstats/Coins, DataStores, RemoteEvents, Feuerwehr-RP, Fahrzeuge, GUIs und Debugging.
- Strukturierte Hinweise, sichere Projektarchitektur und Code-Grundlagen liefern.
- Unbekannte Themen erkennen und ehrlich mitteilen, wenn die lokale Wissensbasis keine Antwort kennt.
- Chatverlauf und Projektideen im Browser lokal speichern.
- Kein API-Key, kein Modell-Download, keine externe KI-Verbindung.

## Ehrliche technische Grenze
Dies ist eine selbst programmierte regelbasierte Wissens-KI, kein neuronales Sprachmodell und kein von Grund auf trainiertes Foundation Model. Sie kann daher keine beliebigen neuen Aufgaben frei durchdenken oder zuverlässig vollständige große Roblox-Systeme generieren. Für solche Fähigkeiten wäre ein eigenes trainiertes Sprachmodell mit erheblichen Daten- und Rechenressourcen nötig. D2 behauptet bei unbekannten Fragen ausdrücklich nicht, eine Antwort zu wissen.

## Lokal starten
Voraussetzung: Node.js 20 oder neuer.

```bash
npm install
npm test
npm start
```

Danach http://localhost:3000 öffnen. Es werden keine KI-Modelle heruntergeladen.

## Railway
Repository mit Railway verbinden. Railway erkennt Node.js; Startbefehl ist `npm start`. Optional:
- `APP_ACCESS_TOKEN`: gemeinsames Zugangstoken.
- `MAX_MESSAGE_CHARS`: maximale Nachrichtengröße (Standard 20000).
- `PORT`: wird von Railway automatisch gesetzt.

Kein OpenAI-, Ollama- oder sonstiger Modellschlüssel erforderlich.

## API
- `GET /api/status`: Status der lokalen Wissens-KI.
- `POST /api/chat`: Request `{ "message": "..." }`, Antwort `{ "reply": "...", "intent": "..." }`.
- Bei gesetztem `APP_ACCESS_TOKEN` muss `Authorization: Bearer <token>` gesetzt werden.

## Datenschutz und Speicherung
Die KI verarbeitet Nachrichten ausschließlich im eigenen Node-Prozess. Chatverlauf und gespeicherte Projekte liegen in localStorage des jeweiligen Browsers. Es gibt noch keine Benutzerkonten oder geräteübergreifende Synchronisierung.

## Tests
Mit `npm test` werden 31 automatische Tests für Begrüßungen, Themen-Erkennung, Antwortinhalte, ungültige Eingaben und unbekannte Themen ausgeführt. GitHub Actions wiederholt die komplette Testsuite bei jedem Push 20-mal (620 Einzelprüfungen) und prüft zusätzlich die JavaScript-Syntax.
