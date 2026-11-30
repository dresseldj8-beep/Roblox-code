import test from 'node:test';
import assert from 'node:assert/strict';
import { generateReply, capabilities } from '../src/ai-engine.js';

const cases = [
  ['Hallo', 'greeting'], ['Hi!', 'greeting'], ['Moin', 'greeting'],
  ['Ich brauche ein Sprint System', 'sprint'], ['Ausdauer beim Rennen', 'sprint'],
  ['Erstelle leaderstats mit Coins', 'leaderstats'], ['Ich brauche ein Geldsystem', 'leaderstats'],
  ['Wie speichere ich Daten?', 'datastore'], ['DataStore laden und speichern', 'datastore'],
  ['Was ist ein RemoteEvent?', 'remote'], ['Client Server Kommunikation', 'remote'],
  ['Feuerwehr Alarmierung bauen', 'fire'], ['BMA für die Leitstelle', 'fire'],
  ['Ich brauche ein Fahrzeug', 'vehicle'], ['Garage für Autos', 'vehicle'],
  ['Erstelle ein GUI Menü', 'ui'], ['Ein Button für mein HUD', 'ui'],
  ['Mein Script hat einen Fehler', 'debug'], ['Es funktioniert nicht, error', 'debug'],
  ['Schreibe ein Luau Script', 'script'], ['Baue mir ein Roblox System', 'script']
];

for (const [message, expected] of cases) {
  test(message, () => assert.equal(generateReply(message).intent, expected));
}

test('leere Nachricht wird erkannt', () => assert.equal(generateReply('   ').intent, 'empty'));
test('Nicht-Text wird abgefangen', () => assert.equal(generateReply(null).intent, 'invalid'));
test('sehr lange Nachricht wird abgefangen', () => assert.equal(generateReply('x'.repeat(20001)).intent, 'too_long'));
test('unbekanntes Thema wird ehrlich als unbekannt markiert', () => assert.equal(generateReply('Erkläre Quantenchromodynamik').intent, 'unknown'));
test('Wissensregeln sind vorhanden', () => assert.ok(capabilities.length >= 8));
test('Antworten enthalten keine leere Ausgabe', () => assert.ok(generateReply('Was ist ein RemoteEvent?').reply.length > 30));
test('DataStore-Hinweis nennt ServerScriptService', () => assert.match(generateReply('DataStore speichern').reply, /ServerScriptService/));
test('Remote-Hinweis warnt vor Client-Manipulation', () => assert.match(generateReply('RemoteEvent').reply, /Server/));
test('Feuerwehr-Antwort nennt Dispatch', () => assert.match(generateReply('Feuerwehr Leitstelle').reply, /DispatchService/));
test('unbekannte Anfrage verspricht kein externes Modell', () => assert.match(generateReply('Astrophysik').reply, /kein externes KI-Modell/));
