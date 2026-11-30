import express from 'express';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = Number(process.env.PORT || 3000);
const OLLAMA_URL = (process.env.OLLAMA_URL || 'http://127.0.0.1:11434').replace(/\/$/, '');
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || 'd2-roblox-ai';
const ACCESS_TOKEN = process.env.APP_ACCESS_TOKEN || '';
const MAX_MESSAGE = Number(process.env.MAX_MESSAGE_CHARS || 20000);

app.disable('x-powered-by');
app.use(helmet({ contentSecurityPolicy: false, crossOriginEmbedderPolicy: false }));
app.use(express.json({ limit: '256kb' }));
app.use('/api/', rateLimit({ windowMs: 60_000, limit: 20, standardHeaders: 'draft-7', legacyHeaders: false }));

function authorize(req, res, next) {
  if (!ACCESS_TOKEN) return next();
  const supplied = (req.get('authorization') || '').replace(/^Bearer\s+/i, '');
  if (supplied !== ACCESS_TOKEN) return res.status(401).json({ error: 'Zugriff gesperrt. Bitte App-Zugangstoken in den Einstellungen eintragen.' });
  next();
}

app.get('/api/status', (req, res) => res.json({
  ok: true,
  aiConfigured: Boolean(OLLAMA_URL && OLLAMA_MODEL),
  provider: 'D2 eigene KI (lokales Open-Source-Modell)',
  model: OLLAMA_MODEL || null,
  accessRequired: Boolean(ACCESS_TOKEN),
  message: OLLAMA_MODEL ? 'D2-KI-Modell konfiguriert' : 'D2-KI-Modell fehlt'
}));

app.post('/api/chat', authorize, async (req, res) => {
  const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
  if (!message) return res.status(400).json({ error: 'Bitte eine Nachricht eingeben.' });
  if (message.length > MAX_MESSAGE) return res.status(413).json({ error: 'Nachricht ist zu lang.' });
  if (!OLLAMA_MODEL) return res.status(503).json({ error: 'Bitte OLLAMA_MODEL in der Server-Konfiguration setzen, zum Beispiel qwen2.5-coder:7b.' });

  const history = Array.isArray(req.body.history) ? req.body.history.slice(-16) : [];
  const messages = [{
    role: 'system',
    content: `Du bist D2 Roblox AI, die eigenständige deutschsprachige Roblox-Entwicklungs-KI von D2. Du bist keine OpenAI-Anwendung. Ein erfahrener Roblox- und Luau-Entwicklungsassistent. Antworte standardmäßig auf Deutsch. Erstelle vollständige, direkt in Roblox Studio einsetzbare Luau-Skripte. Erkläre immer den exakten Explorer-Pfad und den Skripttyp (Script, LocalScript oder ModuleScript). Trenne Client- und Serverlogik korrekt. Verwende aktuelle Roblox-APIs, sichere RemoteEvent-Validierung auf dem Server, pcall bei DataStore-Zugriffen und sinnvolle Fehlerbehandlung. Erfinde keine API-Eigenschaften. Bei mehrteiligen Systemen liefere alle benötigten Dateien mit Dateinamen und Einbauorten. Weise auf notwendige Tests in Roblox Studio hin. Bei Feuerwehr-RP-Anfragen berücksichtige Alarmierung, Fahrzeuge, Sirenen, BMA, Leitstelle und Rollen, sofern relevant. Wenn Angaben fehlen, nenne sinnvolle Annahmen.`
  }];
  for (const item of history) {
    if (!item || !['user','assistant'].includes(item.role) || typeof item.content !== 'string') continue;
    messages.push({ role: item.role, content: item.content.slice(0, MAX_MESSAGE) });
  }
  if (messages[messages.length - 1]?.role !== 'user' || messages[messages.length - 1]?.content !== message) messages.push({ role: 'user', content: message });

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 180_000);
  try {
    const response = await fetch(`${OLLAMA_URL}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: OLLAMA_MODEL, messages, stream: false, options: { temperature: 0.25 } }),
      signal: controller.signal
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      console.error('Ollama error:', response.status, data?.error || 'unknown');
      const detail = typeof data?.error === 'string' ? data.error : 'Ollama ist nicht erreichbar.';
      return res.status(502).json({ error: detail.includes('model') ? 'Das Modell wurde nicht gefunden. Lade es zuerst mit ollama pull herunter.' : 'Ollama antwortet nicht. Prüfe Serveradresse und Ollama-Status.' });
    }
    const reply = data?.message?.content;
    if (typeof reply !== 'string' || !reply.trim()) return res.status(502).json({ error: 'Das Ollama-Modell hat keine Textantwort geliefert.' });
    res.json({ reply });
  } catch (error) {
    console.error('Ollama request failed:', error.name, error.message);
    res.status(error.name === 'AbortError' ? 504 : 502).json({ error: error.name === 'AbortError' ? 'Ollama braucht zu lange für die Antwort.' : 'Ollama ist nicht erreichbar. Starte Ollama und prüfe OLLAMA_URL.' });
  } finally { clearTimeout(timeout); }
});

app.use(express.static(__dirname));
app.get('*', (req, res) => res.sendFile(path.join(__dirname, 'index.html')));
app.listen(PORT, '0.0.0.0', () => console.log(`D2 Roblox AI listening on ${PORT}; provider=Ollama; model=${OLLAMA_MODEL || 'not configured'}`));
