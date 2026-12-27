import express from 'express';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { WebSocket, WebSocketServer } from 'ws';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 3000);
const isProd = process.env.NODE_ENV === 'production';

interface PlayerRecord {
  id: string;
  name: string;
  room: string;
  color: number;
  x: number;
  y: number;
  z: number;
  yaw: number;
  vehicleType: string | null;
  speed: number;
  weapon: string;
  ws: WebSocket;
}

const rooms = new Map<string, Map<string, PlayerRecord>>();

function getRoom(roomId: string): Map<string, PlayerRecord> {
  const clean = roomId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 24) || 'patna-1';
  let r = rooms.get(clean);
  if (!r) {
    r = new Map();
    rooms.set(clean, r);
  }
  return r;
}

function serializePlayer(p: PlayerRecord) {
  return {
    id: p.id,
    name: p.name,
    color: p.color,
    x: p.x,
    y: p.y,
    z: p.z,
    yaw: p.yaw,
    vehicleType: p.vehicleType,
    speed: p.speed,
    weapon: p.weapon,
  };
}

function broadcast(room: Map<string, PlayerRecord>, payload: unknown, exceptId?: string) {
  const msg = JSON.stringify(payload);
  for (const [pid, p] of room.entries()) {
    if (pid === exceptId) continue;
    if (p.ws.readyState === WebSocket.OPEN) {
      p.ws.send(msg);
    }
  }
}

async function start() {
  const app = express();
  app.use(express.json());

  app.get('/api/rooms', (_req, res) => {
    const list: Array<{ room: string; players: number }> = [];
    for (const [name, map] of rooms.entries()) {
      list.push({ room: name, players: map.size });
    }
    res.json({ rooms: list });
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.use((_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: '/ws' });

  wss.on('connection', (ws) => {
    let self: PlayerRecord | null = null;
    let currentRoom: Map<string, PlayerRecord> | null = null;

    ws.on('message', (raw) => {
      try {
        const msg = JSON.parse(String(raw)) as Record<string, unknown>;
        const type = String(msg.type || '');

        if (type === 'join') {
          const roomId = String(msg.room || 'patna-1').slice(0, 24) || 'patna-1';
          const id = String(msg.id || `p_${Math.random().toString(36).slice(2, 10)}`);
          const name = String(msg.name || 'Patna Player').slice(0, 20);
          const color = typeof msg.color === 'number' ? msg.color : 0x2563eb;

          if (currentRoom && self) {
            currentRoom.delete(self.id);
            broadcast(currentRoom, { type: 'player:left', id: self.id });
          }

          currentRoom = getRoom(roomId);
          self = {
            id,
            name,
            room: roomId,
            color,
            x: Number(msg.x) || 0,
            y: Number(msg.y) || 0,
            z: Number(msg.z) || 22,
            yaw: Number(msg.yaw) || Math.PI,
            vehicleType: typeof msg.vehicleType === 'string' ? msg.vehicleType : null,
            speed: 0,
            weapon: typeof msg.weapon === 'string' ? msg.weapon : 'rifle',
            ws,
          };
          currentRoom.set(id, self);

          const peers = Array.from(currentRoom.values())
            .filter((p) => p.id !== id)
            .map(serializePlayer);
          ws.send(JSON.stringify({ type: 'init', selfId: id, room: roomId, players: peers }));
          broadcast(currentRoom, { type: 'player:joined', player: serializePlayer(self) }, id);
          return;
        }

        if (!self || !currentRoom) return;

        if (type === 'state') {
          self.x = Number(msg.x) || 0;
          self.y = Number(msg.y) || 0;
          self.z = Number(msg.z) || 0;
          self.yaw = Number(msg.yaw) || 0;
          self.vehicleType = typeof msg.vehicleType === 'string' ? msg.vehicleType : null;
          self.speed = Number(msg.speed) || 0;
          self.weapon = typeof msg.weapon === 'string' ? msg.weapon : 'rifle';
          broadcast(currentRoom, { type: 'player:moved', player: serializePlayer(self) }, self.id);
        } else if (type === 'shot') {
          broadcast(
            currentRoom,
            {
              type: 'player:shot',
              id: self.id,
              fx: Number(msg.fx) || self.x,
              fy: Number(msg.fy) || self.y + 1.4,
              fz: Number(msg.fz) || self.z,
              tx: Number(msg.tx) || self.x,
              ty: Number(msg.ty) || self.y + 1.4,
              tz: Number(msg.tz) || self.z + 20,
            },
            self.id,
          );
        } else if (type === 'chat') {
          const text = String(msg.text || '').trim().slice(0, 140);
          if (!text) return;
          broadcast(currentRoom, {
            type: 'chat:msg',
            fromId: self.id,
            fromName: self.name,
            text,
            ts: Date.now(),
          });
        } else if (type === 'call:start') {
          const targetId = String(msg.toId || '');
          const target = currentRoom.get(targetId);
          if (target && target.ws.readyState === WebSocket.OPEN) {
            target.ws.send(
              JSON.stringify({
                type: 'call:incoming',
                fromId: self.id,
                fromName: self.name,
              }),
            );
          }
        } else if (type === 'call:end') {
          const targetId = String(msg.toId || '');
          const target = currentRoom.get(targetId);
          if (target && target.ws.readyState === WebSocket.OPEN) {
            target.ws.send(JSON.stringify({ type: 'call:ended', fromId: self.id }));
          }
        }
      } catch {
        // ignore malformed packets
      }
    });

    ws.on('close', () => {
      if (currentRoom && self) {
        currentRoom.delete(self.id);
        broadcast(currentRoom, { type: 'player:left', id: self.id });
        if (currentRoom.size === 0) rooms.delete(self.room);
      }
    });
  });

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Patna City Multiplayer Server running on http://0.0.0.0:${PORT}`);
  });
}

start();
