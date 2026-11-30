const RULES = [
  { id: 'greeting', test: /^(hi|hallo|hey|moin|guten tag|servus)[!. ]*$/i, answer: () => 'Hey! Ich bin **D2 Roblox AI**. Ich helfe dir mit Roblox Studio, Luau, Scripts und Feuerwehr-RP-Systemen. Was möchtest du bauen?' },
  { id: 'sprint', test: /sprint|rennen|ausdauer|stamina/i, answer: () => [
    '**Sprint-System – Aufbau**', '',
    '- `ServerScriptService/SprintServer.server.lua`: serverseitige Ausdauer- und Geschwindigkeitsprüfung.',
    '- `StarterPlayer/StarterPlayerScripts/SprintClient.client.lua`: Shift-Eingabe und Anzeige.',
    '- `ReplicatedStorage/SprintEvent`: RemoteEvent für Eingaben.', '',
    'Wichtig: Der Client darf nicht selbst über Geschwindigkeit oder Ausdauer entscheiden. Der Server prüft Abklingzeit und Werte. Soll ich dir die drei vollständigen Dateien mit einer Ausdauer-Leiste erstellen?'
  ].join('\n') },
  { id: 'leaderstats', test: /leaderstats|rangliste|spieler.?geld|cash|coins|geldsystem/i, answer: () => [
    '**Leaderstats-Grundlage**', '',
    'Lege ein **Script** namens `Leaderstats.server.lua` in `ServerScriptService`:', '',
    '```lua',
    'game.Players.PlayerAdded:Connect(function(player)',
    '    local leaderstats = Instance.new("Folder")',
    '    leaderstats.Name = "leaderstats"',
    '    leaderstats.Parent = player',
    '',
    '    local coins = Instance.new("IntValue")',
    '    coins.Name = "Coins"',
    '    coins.Value = 0',
    '    coins.Parent = leaderstats',
    'end)',
    '```', '',
    'Das ist nur eine Sitzungs-Grundlage. Für dauerhaftes Geld brauchst du zusätzlich DataStore-Speichern und Laden mit Fehlerbehandlung.'
  ].join('\n') },
  { id: 'datastore', test: /datastore|daten speichern|speicher(?:n|e|t)?|speichern und laden|fortschritt speichern/i, answer: () => [
    '**DataStore – sichere Grundregeln**', '',
    '1. Nur ein normales **Script** in `ServerScriptService` darf Spielerdaten speichern.',
    '2. Verwende `DataStoreService:GetDataStore()`.',
    '3. Packe `GetAsync` und `SetAsync` in `pcall`.',
    '4. Speichere beim Beitritt und Verlassen; verlasse dich nicht ausschließlich auf `PlayerRemoving`.',
    '5. Aktiviere für Tests in einer veröffentlichten Test-Experience die Studio-API-Services.', '',
    'DataStores können fehlschlagen oder gedrosselt werden. Baue deshalb Wiederholungen mit Wartezeit und sinnvolle Fallbacks ein. Möchtest du ein vollständiges Coins-Speichersystem?'
  ].join('\n') },
  { id: 'remote', test: /remoteevent|remotefunction|remote event|client.?server|server.?client/i, answer: () => [
    '**Client–Server-Kommunikation**', '',
    '- RemoteEvent in `ReplicatedStorage` ablegen.',
    '- Client sendet nur die gewünschte Aktion.',
    '- Server prüft Spieler, Typen, Werte, Entfernung, Berechtigungen und Cooldown.',
    '- Niemals Geld, Schaden, Adminrechte oder Belohnungen ungeprüft vom Client übernehmen.', '',
    'Ein LocalScript ist kein sicherer Ort für wichtige Spielregeln. Der Server bleibt die Autorität.'
  ].join('\n') },
  { id: 'fire', test: /feuerwehr|bma|brandmelde|leitstelle|alarmierung|einsatzfahrzeug|sirene/i, answer: () => [
    '**Feuerwehr-RP-System – empfohlene Struktur**', '',
    '- `ReplicatedStorage/Remotes`: RemoteEvents für Alarm und Status.',
    '- `ServerScriptService/DispatchService`: Einsatz-ID, Berechtigungen und Alarmstatus.',
    '- `ServerScriptService/VehicleService`: serverseitige Fahrzeugfreigabe.',
    '- `StarterGui/Leitstelle`: Leitstellenoberfläche als LocalScripts.',
    '- `Workspace/Stations`: Wachen, Tore und Fahrzeug-Spawnpunkte.', '',
    'Der Server muss Rollen und Einsatzrechte prüfen. Sirenen und UI-Effekte können lokal dargestellt werden; Einsatzstatus und Freigaben müssen serverseitig verwaltet werden. Sag mir, welches Modul du zuerst bauen willst.'
  ].join('\n') },
  { id: 'vehicle', test: /fahrzeug|auto|vehicle|reifen|motor|lenkung|garage/i, answer: () => [
    '**Roblox-Fahrzeugsystem – Planung**', '',
    'Für ein Fahrzeug-RP-Projekt brauchst du typischerweise:',
    '- Fahrzeugmodell mit korrekt benannten Sitzen und Rädern.',
    '- ServerScript für Besitz, Spawn, Entfernung und Berechtigungen.',
    '- LocalScript für Eingaben und Kamera.',
    '- Physik/Constraints passend zum Modell.', '',
    'Spawn-Anfragen und Fahrzeugbesitz immer auf dem Server prüfen. Nenne mir den Fahrzeugtyp und ob du ein vorhandenes Modell verwendest.'
  ].join('\n') },
  { id: 'ui', test: /gui|oberfläche|interface|menü|button|knopf|hud/i, answer: () => [
    '**Roblox-GUI-Grundaufbau**', '',
    '- Oberfläche: `StarterGui/ScreenGui`.',
    '- Buttons und Texte: `TextButton`, `TextLabel`, `Frame`.',
    '- Eingaben und Animationen: LocalScript in der ScreenGui.',
    '- Spielregeln und Belohnungen: über validierte RemoteEvents vom Server.', '',
    'Nutze `UIListLayout`, `UIPadding` und `UICorner` für ein sauberes Layout. Welche Oberfläche soll ich konkret entwerfen?'
  ].join('\n') },
  { id: 'debug', test: /debug|fehlermeldung|error|funktioniert nicht|script geht nicht|fehler/i, answer: (t) => [
    'Ich kann den Fehler eingrenzen. Bitte sende mir:',
    '1. Das vollständige Luau-Script (nicht nur die einzelne Fehlerzeile).',
    '2. Die genaue rote Fehlermeldung aus dem **Output**-Fenster.',
    '3. Den Explorer-Pfad und den Skripttyp (Script, LocalScript oder ModuleScript).',
    '4. Was du erwartet hast und was stattdessen passiert.', '',
    'Entferne vorher Passwörter oder private Schlüssel.',
    'Deine Beschreibung: ' + t.slice(0, 500)
  ].join('\n') },
  { id: 'script', test: /script|luau|code|programmier|erstelle|schreib|baue|mach mir/i, answer: (t) => [
    'Ich erkenne eine Roblox-Entwicklungsaufgabe, aber für eine passende Lösung brauche ich noch den genauen Systemtyp.',
    '**Bitte beschreibe kurz:**',
    '- Was soll im Spiel passieren?',
    '- Wer darf es benutzen (alle Spieler, Team, Admins)?',
    '- Soll es gespeichert werden?',
    '- Soll es eine GUI geben?',
    '**Sichere Standardstruktur:** Serverlogik in `ServerScriptService`, Clientoberfläche in `StarterGui` oder `StarterPlayerScripts`, gemeinsame Module/RemoteEvents in `ReplicatedStorage`.',
    'Deine Anfrage: ' + t.slice(0, 500)
  ].join('\n') }
];

export function generateReply(input) {
  if (typeof input !== 'string') return { reply: 'Bitte sende eine Textnachricht.', intent: 'invalid' };
  const message = input.trim();
  if (!message) return { reply: 'Deine Nachricht ist leer. Beschreibe bitte deine Roblox-Idee.', intent: 'empty' };
  if (message.length > 20000) return { reply: 'Die Nachricht ist zu lang. Bitte teile sie in kleinere Abschnitte.', intent: 'too_long' };
  const rule = RULES.find(item => item.test.test(message));
  if (rule) return { reply: rule.answer(message), intent: rule.id };
  return {
    intent: 'unknown',
    reply: [
      'Ich kenne zu dieser Frage noch keine passende Regel in meiner lokalen Wissensbasis. Ich nutze absichtlich kein externes KI-Modell und sende deine Nachricht an keinen KI-Anbieter.',
      'Du kannst deine Frage genauer auf Roblox Studio oder Luau beziehen. Hilfreich sind:',
      '- Was soll im Spiel passieren?',
      '- Wo soll das System liegen?',
      '- Welche Spieler dürfen es nutzen?',
      'Ich kann bekannte Roblox-Themen erklären und strukturierte Vorlagen liefern. Freie Antworten auf beliebige Themen kann diese einfache Regel-KI noch nicht zuverlässig erzeugen.'
    ].join('\n\n')
  };
}

export const capabilities = RULES.map(({ id }) => id);
