// Mycros Music pass server. Runs on Desi's laptop only.
// Reads the Apple MusicKit key (.p8) from outside Dropbox/OneDrive while it runs,
// makes a short-lived pass (developer token) from it, and hands that pass to Mycros Games.
// The key itself never leaves the laptop and is never printed.
//   node music-token.mjs          (listens on http://127.0.0.1:8090/token)
import http from 'node:http';
import fs from 'node:fs';
import crypto from 'node:crypto';

const KEY_FILE = process.env.MYCROS_MUSIC_KEY || 'C:\\Users\\desij\\.keys\\AuthKey_CFCY9N6AT7.p8';
const KEY_ID = 'CFCY9N6AT7';
const TEAM_ID = 'F5X2PNJUNH';
const PORT = Number(process.env.MYCROS_MUSIC_PORT || 8090);
const LIFE = 12 * 3600; // each pass lasts 12 hours
const ALLOWED = [/^https:\/\/bswag-dev\.github\.io$/, /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/];

const b64 = v => Buffer.from(typeof v === 'string' ? v : JSON.stringify(v)).toString('base64url');
let cache = null;
function pass() {
  const now = Math.floor(Date.now() / 1000);
  if (cache && cache.exp - now > 3600) return cache.token;
  const key = crypto.createPrivateKey(fs.readFileSync(KEY_FILE));
  const head = b64({ alg: 'ES256', kid: KEY_ID });
  const body = b64({ iss: TEAM_ID, iat: now, exp: now + LIFE });
  const sig = crypto.sign('sha256', Buffer.from(`${head}.${body}`), { key, dsaEncoding: 'ieee-p1363' }).toString('base64url');
  cache = { token: `${head}.${body}.${sig}`, exp: now + LIFE };
  return cache.token;
}

http.createServer((req, res) => {
  const origin = req.headers.origin || '';
  if (ALLOWED.some(r => r.test(origin))) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Private-Network', 'true');
    res.setHeader('Access-Control-Allow-Methods', 'GET');
  }
  if (req.method === 'OPTIONS') { res.writeHead(204); return res.end(); }
  if (req.url !== '/token') { res.writeHead(404); return res.end(); }
  if (origin && !ALLOWED.some(r => r.test(origin))) { res.writeHead(403); return res.end(); }
  try {
    const token = pass();
    res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
    res.end(JSON.stringify({ token }));
  } catch (e) {
    res.writeHead(500, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Could not read the MusicKit key file' }));
  }
}).listen(PORT, '127.0.0.1', () => console.log(`Mycros Music pass server on http://127.0.0.1:${PORT}/token`));
