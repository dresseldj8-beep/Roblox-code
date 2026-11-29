import express from 'express';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = Number(process.env.PORT || 3000);
const BASE_URL = (process.env.AI_BASE_URL || '').replace(/\/$/, '');
const API_KEY = process.env.AI_API_KEY || '';
const MODEL = process.env.AI_MODEL || '';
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
  aiConfigured: Boolean(BASE_URL && API_KEY && MODEL),
  model: MODEL || null,
  accessRequired: Boolean(ACCESS_TOKEN),
  message: BASE_URL && API_KEY && MODEL ? 'KI-Backend bereit' : 'KI-Anbieter noch nicht vollständig konfiguriert'
}));

app.post('/api/chat', authorize, async (req, res) => {
  const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
  if (!message) return res.status(400).json({ error: 'Bitte eine Nachricht eingeben.' });
  if (message.length > MAX_MESSAGE) return res.status(413).json({ error: 'Nachricht ist zu lang.' });
  if (!BASE_URL || !API_KEY || !MODEL) return res.status(503).json({ error: 'Die eigene KI ist noch nicht eingerichtet. Hinterlege AI_BASE_URL, AI_API_KEY und AI_MODEL in Railway.' });

  const history = Array.isArray(req.body.history) ? req.body.history.slice(-16) : [];
  const messages = [{
    role: 'system',
    content: `Du bist D2 Roblox AI, ein erfahrener Roblox- und Luau-Entwicklungsassistent. Antworte standardmäßig auf Deutsch. Erstelle vollständige, direkt in Roblox Studio einsetzbare Luau-Skripte. Erkläre immer den exakten Explorer-Pfad und den Skripttyp (Script, LocalScript oder ModuleScript). Trenne Client- und Serverlogik korrekt. Verwende aktuelle Roblox-APIs, sichere RemoteEvent-Validierung auf dem Server, pcall bei DataStore-Zugriffen und sinnvolle Fehlerbehandlung. Erfinde keine API-Eigenschaften. Bei mehrteiligen Systemen liefere alle benötigten Dateien mit Dateinamen und Einbauorten. Weise auf notwendige Tests in Roblox Studio hin. Bei Feuerwehr-RP-Anfragen berücksichtige Alarmierung, Fahrzeuge, Sirenen, BMA, Leitstelle und Rollen, sofern relevant. Wenn Angaben fehlen, nenne sinnvolle Annahmen.`
  }];
  for (const item of history) {
    if (!item || !['user','assistant'].includes(item.role) || typeof item.content !== 'string') continue;
    messages.push({ role: item.role, content: item.content.slice(0, MAX_MESSAGE) });
  }
  if (messages[messages.length - 1]?.role !== 'user' || messages[messages.length - 1]?.content !== message) messages.push({ role: 'user', content: message });

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 90_000);
  try {
    const response = await fetch(`${BASE_URL}/chat/completions`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: MODEL, messages, temperature: 0.25 }),
      signal: controller.signal
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      console.error('AI provider error:', response.status, data?.error?.message || data?.message || 'unknown');
      return res.status(502).json({ error: 'Der KI-Anbieter hat die Anfrage abgelehnt. Prüfe Modell, API-Key und Guthaben.' });
    }
    const reply = data?.choices?.[0]?.message?.content;
    if (typeof reply !== 'string' || !reply.trim()) return res.status(502).json({ error: 'Das KI-Modell hat keine Textantwort geliefert.' });
    res.json({ reply });
  } catch (error) {
    console.error('AI request failed:', error.name, error.message);
    res.status(error.name === 'AbortError' ? 504 : 502).json({ error: error.name === 'AbortError' ? 'Zeitüberschreitung beim KI-Anbieter.' : 'KI-Anbieter ist nicht erreichbar.' });
  } finally { clearTimeout(timeout); }
});

app.use(express.static(__dirname));
app.get('*', (req, res) => res.sendFile(path.join(__dirname, 'index.html')));
app.listen(PORT, '0.0.0.0', () => console.log(`D2 Roblox AI listening on ${PORT}`));
