import { pubClient } from '../websockets/server.js';
import { v4 as uuidv4 } from 'uuid';
import type { QueuedTrack } from '@vibesyrc/shared';

export const QueueKeys = {
  queueZSet: (roomId: string) => `queue:zset:${roomId}`,
  trackHash: (roomId: string) => `queue:track:${roomId}`,
  channel: (roomId: string) => `queue:events:${roomId}`,
  nowPlaying: (roomId: string) => `queue:now:${roomId}`,
} as const;

async function publishQueue(roomId: string, nowPlaying?: QueuedTrack | null) {
  const members = await pubClient.zrevrange(QueueKeys.queueZSet(roomId), 0, -1);
  const pipeline = pubClient.pipeline();
  members.forEach(m => { const tid = m.split(':').pop()!; pipeline.hget(QueueKeys.trackHash(roomId), tid); });
  const results = await pipeline.exec();
  const tracks = (results ?? []).map(([, v]) => v ? JSON.parse(v as string) : null).filter(Boolean) as QueuedTrack[];
  const payload = { roomId, tracks, nowPlaying: nowPlaying ?? (await getNowPlaying(roomId)) };
  await pubClient.publish(QueueKeys.channel(roomId), JSON.stringify(payload));
}

async function getNowPlaying(roomId: string): Promise<QueuedTrack | null> {
  const raw = await pubClient.get(QueueKeys.nowPlaying(roomId));
  return raw ? JSON.parse(raw) : null;
}

export async function enqueueTrack(roomId: string, track: Omit<QueuedTrack, 'score' | 'voters'> & { score?: number }) {
  const trackId = track.trackId;
  const score = track.score ?? 0;
  const member = `${score}:${track.addedAt}:${trackId}`;
  const multi = pubClient.multi();
  multi.zadd(QueueKeys.queueZSet(roomId), score, member);
  multi.hset(QueueKeys.trackHash(roomId), trackId, JSON.stringify({ ...track, score, voters: {} }));
  await multi.exec();
  await publishQueue(roomId);
}

export async function voteTrack(roomId: string, trackId: string, userId: string, direction: 'up' | 'down') {
  const raw = await pubClient.hget(QueueKeys.trackHash(roomId), trackId);
  if (!raw) throw new Error('TRACK_NOT_FOUND');
  const track = JSON.parse(raw) as QueuedTrack;
  const previous = track.voters[userId];
  if (previous === direction) return;
  if (previous) { track.voters[userId] = direction; track.score += direction === 'up' ? 2 : -2; }
  else { track.voters[userId] = direction; track.score += direction === 'up' ? 1 : -1; }
  const newScore = track.score;
  const newMember = `${newScore}:${track.addedAt}:${trackId}`;
  const oldScore = newScore - (direction === 'up' ? 1 : -1);
  const oldMember = `${oldScore}:${track.addedAt}:${trackId}`;
  const multi = pubClient.multi();
  multi.zrem(QueueKeys.queueZSet(roomId), oldMember);
  multi.zadd(QueueKeys.queueZSet(roomId), newScore, newMember);
  multi.hset(QueueKeys.trackHash(roomId), trackId, JSON.stringify(track));
  await multi.exec();
  await publishQueue(roomId);
}

export async function removeTrack(roomId: string, trackId: string) {
  const raw = await pubClient.hget(QueueKeys.trackHash(roomId), trackId);
  if (!raw) return;
  const track = JSON.parse(raw) as QueuedTrack;
  const member = `${track.score}:${track.addedAt}:${trackId}`;
  const multi = pubClient.multi();
  multi.zrem(QueueKeys.queueZSet(roomId), member);
  multi.hdel(QueueKeys.trackHash(roomId), trackId);
  await multi.exec();
  await publishQueue(roomId);
}

export async function popNextTrack(roomId: string) {
  const top = await pubClient.zpopmax(QueueKeys.queueZSet(roomId), 1);
  if (!top.length) return null;
  const [{ value: member, score }] = top;
  const trackId = member.split(':').pop()!;
  const raw = await pubClient.hget(QueueKeys.trackHash(roomId), trackId);
  const track = JSON.parse(raw!) as QueuedTrack;
  await pubClient.set(QueueKeys.nowPlaying(roomId), JSON.stringify(track));
  await publishQueue(roomId, track);
  return track;
}