# D2 Roblox AI

Eine deutschsprachige Roblox-/Luau-Entwicklungsumgebung mit Chat, Projektablage und eigener lokaler Open-Source-KI über **Ollama**. Es wird keine OpenAI-API verwendet.

## Funktionen
- KI-Chat für Roblox Luau: Erstellen, erklären, verbessern und debuggen.
- Roblox-spezialisierter Systemprompt mit Fokus auf sichere Client-/Server-Architektur.
- Chatverlauf und Script-Projekte lokal im Browser speichern.
- Script-Projekte kopieren, löschen und verwalten.
- Backend-Statusanzeige und optionaler App-Zugangstoken.
- Ollama-Anbindung über die native Ollama-Chat-API (`/api/chat`).
- Rate-Limit, Request-Größenlimit, Helmet-Sicherheitsheader und Timeout.

## Deine eigene D2-KI
Im Repository liegt eine eigene Modell-Definition (`Modelfile`). Damit wird aus dem Open-Source-Basismodell ein separat benanntes und auf D2/Roblox spezialisiertes Modell `d2-roblox-ai` erstellt. Die Definition enthält Identität, Arbeitsregeln und Roblox-/Luau-Schwerpunkte. `D2_KNOWLEDGE.md` ist die ergänzbare Projekt-Wissensbasis.

Das ist ein angepasstes Modell auf Basis eines vorhandenen Open-Source-Modells, kein von Grund auf neu trainiertes Foundation Model. Es wird lokal über Ollama ausgeführt. Ein OpenAI-Konto und ein OpenAI-API-Key sind nicht nötig.

Die Qualität und Geschwindigkeit hängen vom gewählten Modell und der Hardware ab. Modell-Downloads benötigen Speicherplatz; große Modelle brauchen viel RAM/VRAM. Unbegrenzte kostenlose Nutzung oder beliebig hohe Geschwindigkeit kann nicht garantiert werden.

## Lokal starten
Voraussetzung: Node.js 20 oder neuer und Ollama.

1. Ollama von https://ollama.com herunterladen und installieren.
2. Ein Code-Modell herunterladen, zum Beispiel:

```bash
ollama pull qwen2.5-coder:7b
ollama create d2-roblox-ai -f Modelfile
```

3. Im Repository:

```bash
npm install
cp .env.example .env
npm start
```

4. In `.env` prüfen:
   - `OLLAMA_URL=http://127.0.0.1:11434`
   - `OLLAMA_MODEL=d2-roblox-ai`

5. http://localhost:3000 öffnen.

Ollama muss laufen, während du die KI verwendest. Du kannst mit `ollama list` die installierten Modelle anzeigen. Das eigene D2-Modell lässt sich nach Änderungen am `Modelfile` mit `ollama create d2-roblox-ai -f Modelfile` neu erstellen.

## Railway / Web-Veröffentlichung
Railway kann die D2-Webanwendung hosten, aber `127.0.0.1` auf Railway ist der Railway-Container und nicht dein Heim-PC. Wenn Ollama auf deinem eigenen PC läuft, kann ein Railway-Service es nicht automatisch erreichen.

Für eine öffentliche Website brauchst du daher einen dauerhaft laufenden Ollama-Server auf einem eigenen Rechner/Server mit sicher erreichbarer Netzwerkverbindung. Ollama nicht ungeschützt ins öffentliche Internet stellen. Nutze ein privates VPN/Netzwerk oder einen abgesicherten Tunnel. Ein normaler Railway-Container stellt nicht automatisch eine GPU für große KI-Modelle bereit.

Railway-Variablen:
| Variable | Beschreibung |
|---|---|
| `OLLAMA_URL` | Erreichbare Basisadresse deines Ollama-Servers, z. B. `http://127.0.0.1:11434` nur wenn Ollama im selben Host/Netzwerk erreichbar ist |
| `OLLAMA_MODEL` | Exakte Modellkennung, die auf Ollama bereits installiert ist |
| `APP_ACCESS_TOKEN` | Optionales gemeinsames Zugangstoken für die Website |
| `MAX_MESSAGE_CHARS` | Optional, Standard `20000` |

## API
- `GET /api/status`: Status ohne Geheimnisse.
- `POST /api/chat`: erwartet `{ "message": "...", "history": [] }`, liefert `{ "reply": "..." }`.
- Optionaler Schutz: Wenn `APP_ACCESS_TOKEN` gesetzt ist, muss der Request `Authorization: Bearer <token>` enthalten.

## GitHub Pages
GitHub Pages kann nur die statische Oberfläche ausliefern. Für echte KI-Aufrufe muss die Anwendung über den Node-Server geöffnet werden, der Ollama erreichen kann.

## Speicherung und Datenschutz
Chats und Projekte liegen derzeit im localStorage des jeweiligen Browsers. Es gibt noch keine Benutzerkonten und keine geräteübergreifende Cloud-Synchronisierung. Nachrichten werden an deinen konfigurierten Ollama-Server gesendet. Teile keine Passwörter oder privaten Schlüssel im Chat.

## Sicherheitshinweise
- Ollama nicht ohne Schutz öffentlich ins Internet freigeben.
- Wenn die Website öffentlich erreichbar ist, setze `APP_ACCESS_TOKEN` und beschränke den Zugriff zusätzlich auf vertrauenswürdige Nutzer.
- Generierten Code vor dem Einsatz in Roblox Studio prüfen und testen.
