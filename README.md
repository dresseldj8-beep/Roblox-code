# D2 Roblox AI

Eine deutschsprachige Roblox-/Luau-Entwicklungsumgebung mit Chat, Projektablage und eigenem KI-Backend.

## Enthaltene Funktionen
- KI-Chat für Roblox Luau: Erstellen, erklären, verbessern und debuggen.
- Roblox-spezialisierter Systemprompt mit Fokus auf sichere Client-/Server-Architektur.
- Chatverlauf und Script-Projekte lokal im Browser speichern.
- Script-Projekte kopieren, löschen und verwalten.
- Backend-Statusanzeige und optionaler App-Zugangstoken.
- Responsive Oberfläche für Desktop, Tablet und Smartphone.
- Serverseitiger Aufruf eines OpenAI-kompatiblen KI-Anbieters; API-Key wird nicht an den Browser ausgeliefert.
- Rate-Limit, Request-Größenlimit, Helmet-Sicherheitsheader und Timeout.

## Wichtig: echte KI benötigt einen Anbieter
Die Oberfläche ist kein eigenes trainiertes Sprachmodell. Der Server verbindet sich mit einem OpenAI-kompatiblen Modell-Endpunkt. Dafür werden ein API-Key und ein Modell benötigt. Anbieter können Kosten, Kontingente und Rate-Limits haben. Unbegrenzte kostenlose Nutzung wird nicht versprochen.

## Lokal starten
Voraussetzung: Node.js 20 oder neuer.

```bash
npm install
cp .env.example .env
# .env mit den eigenen KI-Anbieterdaten ausfüllen
npm start
```

Danach http://localhost:3000 öffnen. Die statische HTML-Datei allein (z. B. per Doppelklick oder GitHub Pages) startet keinen Backend-Server und kann daher keine echte KI ausführen.

## Railway bereitstellen
1. In Railway ein neues Projekt erstellen und dieses GitHub-Repository als Service verbinden.
2. Railway verwendet automatisch `npm start`; die App bindet an `0.0.0.0` und den Railway-Port.
3. Unter Service → Variables folgende Variablen setzen:

| Variable | Beschreibung |
|---|---|
| `AI_BASE_URL` | Basis-URL des OpenAI-kompatiblen API-Endpunkts, z. B. `https://api.openai.com/v1` |
| `AI_API_KEY` | Privater API-Schlüssel des KI-Anbieters |
| `AI_MODEL` | Exakte Modellkennung des Anbieters |
| `APP_ACCESS_TOKEN` | Optionales gemeinsames Zugangstoken für die App |
| `MAX_MESSAGE_CHARS` | Optional, Standard `20000` |

4. Deploy abwarten und die von Railway erzeugte HTTPS-Domain öffnen.
5. Die Oberfläche prüft `/api/status`. Bei aktiviertem `APP_ACCESS_TOKEN` muss der gleiche Token in den Website-Einstellungen eingetragen werden.

`AI_BASE_URL` ist die Basis-URL ohne `/chat/completions`. Der Server hängt diesen Pfad selbst an. Der Anbieter muss das OpenAI-Chat-Completions-Format unterstützen.

## API
- `GET /api/status`: Status ohne Geheimnisse.
- `POST /api/chat`: erwartet `{ "message": "...", "history": [] }`, liefert `{ "reply": "..." }`.
- Optionaler Schutz: Wenn `APP_ACCESS_TOKEN` gesetzt ist, muss der Request `Authorization: Bearer <token>` enthalten.

## GitHub Pages
GitHub Pages kann nur die statische Oberfläche ausliefern. Für echte KI-Aufrufe muss die Oberfläche über den Railway-Service mit Backend geöffnet werden. Pages-Einrichtung: Repository → Settings → Pages → Deploy from a branch → main → /(root).

## Speicherung und Datenschutz
Chats und Projekte liegen derzeit im localStorage des jeweiligen Browsers. Es gibt noch keine Benutzerkonten und keine geräteübergreifende Cloud-Synchronisierung. Wer Browserdaten löscht, kann diese lokalen Daten verlieren. Nachrichten werden an den in Railway konfigurierten KI-Anbieter übertragen. Teile keine Passwörter, privaten Schlüssel oder vertraulichen Daten im Chat.

## Sicherheitshinweise
- Niemals `AI_API_KEY` in HTML, JavaScript, GitHub-Dateien oder Screenshots eintragen.
- `APP_ACCESS_TOKEN` schützt den KI-Endpunkt vor beliebigen Aufrufen, ist aber ein gemeinsamer App-Schlüssel und kein persönliches Benutzerkonto.
- Rate-Limits und Anbieterlimits bleiben aktiv. Bei öffentlichem Betrieb Kosten und Nutzungsvolumen überwachen.
- Generierten Code vor dem Einsatz in Roblox Studio prüfen und testen.
