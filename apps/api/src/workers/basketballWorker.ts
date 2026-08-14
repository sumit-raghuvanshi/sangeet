import { pubClient, subClient } from '../websockets/server.js';
import { BasketballState } from '@vibesyrc/shared';
import { stepPhysics, createBall } from '../services/basketballPhysics.js';
import { v4 as uuidv4 } from 'uuid';

const STATE_HASH = 'basketball:state';
const ACTION_STREAM = (roomId: string) => `basketball:actions:${roomId}`;
const EVENT_CHAN = (roomId: string) => `basketball:events:${roomId}`;

async function loadState(roomId: string): Promise<BasketballState> {
  const raw = await pubClient.hget(STATE_HASH, roomId);
  if (raw) return JSON.parse(raw) as BasketballState;
  const empty: BasketballState = { players: {}, gravity: 0.45, groundY: 200 };
  await pubClient.hset(STATE_HASH, roomId, JSON.stringify(empty));
  return empty;
}

async function saveState(roomId: string, state: BasketballState) {
  await pubClient.hset(STATE_HASH, roomId, JSON.stringify(state));
  await pubClient.publish(EVENT_CHAN(roomId), JSON.stringify(state));
}

const TICK = 1000 / 60;
let last = Date.now();

async function tick() {
  const now = Date.now();
  const dt = (now - last) / 1000;
  last = now;
  const roomIds = await pubClient.hkeys(STATE_HASH);
  for (const roomId of roomIds) {
    const streamKey = ACTION_STREAM(roomId);
    const msgs = await pubClient.xread('COUNT', 200, 'STREAMS', streamKey, '$');
    if (msgs) {
      const state = await loadState(roomId);
      for (const [, entries] of msgs) {
        for (const [, fields] of entries) {
          const i = fields.indexOf('action');
          if (i === -1) continue;
          const action = JSON.parse(fields[i + 1]) as { type: 'shoot'; angle: number; power: number } | { type: 'moveHoop'; deltaX: number };
          const actorId = fields[fields.indexOf('userId') + 1];
          const player = state.players[actorId];
          if (!player) continue;
          if (action.type === 'shoot') {
            const ball = createBall(actorId, player.hoop, action.angle, action.power);
            player.balls.push(ball);
          } else if (action.type === 'moveHoop') {
            player.hoop.x = Math.max(0, Math.min(800 - player.hoop.width, player.hoop.x + action.deltaX));
          }
        }
      }
      const next = stepPhysics(state);
      await saveState(roomId, next);
    }
  }
  setTimeout(tick, TICK);
}

console.log('Basketball worker started – 60 fps loop');
tick();

process.on('SIGINT', async () => { await subClient.quit(); await pubClient.quit(); process.exit(0); });