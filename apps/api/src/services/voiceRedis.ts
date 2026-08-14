import { pubClient } from '../websockets/server.js';

export const VoiceKeys = {
  subHash: 'voice:submissions',
  dailyZSet: () => `leaderboard:daily:${dateKey()}`,
  weeklyZSet: () => `leaderboard:weekly:${weekKey()}`,
  channel: 'voice:events',
} as const;

function dateKey() { return new Date().toISOString().slice(0, 10).replace(/-/g, ''); }
function weekKey() { const d = new Date(); d.setDate(d.getDate() - d.getDay()); return d.toISOString().slice(0, 10).replace(/-/g, ''); }

export async function storeSubmission(sub: any) {
  await pubClient.hset(VoiceKeys.subHash, sub.id, JSON.stringify(sub));
}

export async function incrLeaderboard(userId: string, username: string, avatarUrl: string | null, delta = 1) {
  const member = JSON.stringify({ userId, username, avatarUrl });
  const multi = pubClient.multi();
  multi.zincrby(VoiceKeys.dailyZSet(), delta, member);
  multi.zincrby(VoiceKeys.weeklyZSet(), delta, member);
  await multi.exec();
  await publishLeaderboard();
}

export async function getTop(period: 'daily' | 'weekly', limit = 10) {
  const key = period === 'daily' ? VoiceKeys.dailyZSet() : VoiceKeys.weeklyZSet();
  const raw = await pubClient.zrevrange(key, 0, limit - 1, 'WITHSCORES');
  const out = [];
  for (let i = 0; i < raw.length; i += 2) {
    const member = JSON.parse(raw[i]);
    out.push({ ...member, totalUpvotes: Number(raw[i + 1]) });
  }
  return out;
}

async function publishLeaderboard() {
  const [daily, weekly] = await Promise.all([getTop('daily', 20), getTop('weekly', 20)]);
  await pubClient.publish(VoiceKeys.channel, JSON.stringify({ daily, weekly, updatedAt: Date.now() }));
}

import type { VoiceSubmission } from '@vibesyrc/shared';