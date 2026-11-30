import express from 'express';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { generateReply } from './src/ai-engine.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = Number(process.env.PORT || 3000);
const ACCESS_TOKEN = process.env.APP_ACCESS_TOKEN || '';
const MAX_MESSAGE = Number(process.env.MAX_MESSAGE_CHARS || 20000);

app.disable('x-powered-by');
app.use(helmet({ contentSecurityPolicy: false, crossOriginEmbedderPolicy: false }));
app.use(express.json({ limit: '256kb' }));
app.use('/api/', rateLimit({ windowMs: 60_000, limit: 30, standardHeaders: 'draft-7', legacyHeaders: false }));

function authorize(req, res, next) {
  if (!ACCESS_TOKEN) return next();
  const supplied = (req.get('authorization') || '').replace(/^Bearer\\s+/i, '');
  if (supplied !== ACCESS_TOKEN) return res.status(401).json({ error: 'Zugriff gesperrt. Bitte App-Zugangstoken in den Einstellungen eintragen.' });
  next();
}

app.get('/api/status', (req, res) => res.json({
  ok: true, aiConfigured: true, provider: 'D2 Rule Engine', model: 'D2-eigene-Regel-KI',
  accessRequired: Boolean(ACCESS_TOKEN),
  message: 'D2 lokale Wissens-KI aktiv (ohne externe KI-Modelle).'
}));

app.post('/api/chat', authorize, (req, res) => {
  const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
  if (!message) return res.status(400).json({ error: 'Bitte eine Nachricht eingeben.' });
  if (message.length > MAX_MESSAGE) return res.status(413).json({ error: 'Nachricht ist zu lang.' });
  const result = generateReply(message);
  res.json({ reply: result.reply, intent: result.intent, engine: 'D2-local-rules' });
});

app.use(express.static(__dirname));
app.get('*', (req, res) => res.sendFile(path.join(__dirname, 'index.html')));
app.listen(PORT, '0.0.0.0', () => console.log(`D2 Roblox AI (local rule engine) listening on ${PORT}`));
