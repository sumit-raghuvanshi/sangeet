import { pubClient, subClient } from '../websockets/server.js';
import { popNextTrack, publishQueue, QueueKeys } from '../services/queueRedis.js';
import { pubClient as pub } from '../websockets/server.js';
import type { QueuedTrack } from '@vibesyrc/shared';

const PLAYBACK_CHAN = (roomId: string) => `music:state:${roomId}`;

async function start() {
  await subClient.psubscribe('music:state:*');
  subClient.on('pmessage', async (_pattern, channel, message) => {
    const roomId = channel.split(':').pop()!;
    const state = JSON.parse(message) as { isPlaying: boolean; timestamp: number; trackUrl: string };
    if (!state.isPlaying) {
      const now = await pubClient.get(QueueKeys.nowPlaying(roomId));
      if (!now) return;
      const cur = JSON.parse(now) as QueuedTrack;
      if (state.timestamp >= cur.durationMs - 2000) {
        const next = await popNextTrack(roomId);
        if (next) {
          await pub.publish(`music:events:${roomId}`, JSON.stringify({ type: 'play', trackUrl: next.artworkUrl, timestamp: 0 }));
        }
      }
    }
  });
  console.log('Music-queue worker listening for track-ends');
}
start();

process.on('SIGINT', async () => { await subClient.punsubscribe('music:state:*'); await subClient.quit(); process.exit(0); });