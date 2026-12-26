// Przekaźnik meczów 1 na 1: podaje wiadomości między osobami z tym samym kodem. Niczego nie zapisuje.
import http from 'node:http';
import { WebSocketServer } from 'ws';

const rooms = new Map(), MAX_ROOM = 4, MAX_ROOMS = 2000, PER_SEC = 90;
const server = http.createServer((req, res) => { res.statusCode = 426; res.end('Tylko WebSocket'); });
const wss = new WebSocketServer({ server, maxPayload: 16 * 1024, perMessageDeflate: false });

wss.on('connection', (ws, req) => {
  const u = new URL(req.url, 'http://x').searchParams, code = u.get('c') || '', peer = u.get('p') || '';
  let from = '';
  try { from = new URL(req.headers.origin || '').host; } catch {}
  const host = req.headers['x-forwarded-host'] || req.headers.host;
  if (from !== host || !/^\d{5}$/.test(code) || !/^[0-9a-f]{16}$/.test(peer)) return ws.close(1008, 'zle dane');
  let room = rooms.get(code);
  if (!room) { if (rooms.size >= MAX_ROOMS) return ws.close(1013, 'pelno'); rooms.set(code, room = new Map()); }
  if (!room.has(peer) && room.size >= MAX_ROOM) return ws.close(1013, 'pelno');
  const old = room.get(peer);
  room.set(peer, ws);
  if (old) old.close(1000);

  let left = PER_SEC, at = Date.now();
  ws.on('message', (data, binary) => {
    const now = Date.now();
    left = Math.min(PER_SEC, left + (now - at) / 1000 * PER_SEC); at = now;
    if (binary || left < 1) return;
    left--;
    const text = data.toString();
    if (!text.startsWith(`{"p":"${peer}"`)) return; // nikt nie podszyje się pod drugą osobę
    for (const [id, to] of room) if (id !== peer && to.readyState === 1 && to.bufferedAmount < 200000) to.send(text);
  });
  ws.on('error', () => {});
  ws.on('close', () => { if (room.get(peer) === ws) room.delete(peer); if (!room.size && rooms.get(code) === room) rooms.delete(code); });
});

export default server;
