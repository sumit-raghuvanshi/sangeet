import { z } from 'zod';
import { GameType, GameSessionStatus } from '../constants/enums.js';

export const BallSchema = z.object({
  id: z.string().uuid(),
  x: z.number(),
  y: z.number(),
  vx: z.number(),
  vy: z.number(),
  owner: z.string().uuid(),
  radius: z.number().default(6),
});
export type Ball = z.infer<typeof BallSchema>;

export const HoopSchema = z.object({
  x: z.number(),
  y: z.number(),
  width: z.number().default(48),
  height: z.number().default(24),
});
export type Hoop = z.infer<typeof HoopSchema>;

export const BasketballStateSchema = z.object({
  players: z.record(z.string().uuid(), z.object({
    hoop: HoopSchema,
    balls: z.array(BallSchema),
    score: z.number().int().default(0),
  })),
  gravity: z.number().default(0.45),
  groundY: z.number().default(200),
});
export type BasketballState = z.infer<typeof BasketballStateSchema>;

export const GameSessionSchema = z.object({
  id: z.string().uuid(),
  groupId: z.string().uuid(),
  gameType: z.nativeEnum(GameType),
  status: z.nativeEnum(GameSessionStatus).default(GameSessionStatus.waiting),
  state: z.unknown(),
  startedById: z.string().uuid().nullable(),
  startedAt: z.date().nullable(),
  endedAt: z.date().nullable(),
  winnerId: z.string().uuid().nullable(),
  createdAt: z.date(),
});
export type GameSession = z.infer<typeof GameSessionSchema>;