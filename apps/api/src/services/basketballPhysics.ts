import { BasketballState, Ball, Hoop } from '@vibesyrc/shared';

export function stepPhysics(state: BasketballState): BasketballState {
  const next = JSON.parse(JSON.stringify(state)) as BasketballState;
  for (const [uid, p] of Object.entries(next.players)) {
    p.balls = p.balls
      .map((b: Ball) => { b.vy += state.gravity; b.x += b.vx; b.y += b.vy; return b; })
      .filter((b: Ball) => b.y < state.groundY + 50);
    for (const ball of p.balls) {
      if (ball.y + ball.radius >= p.hoop.y && ball.y - ball.radius <= p.hoop.y + p.hoop.height &&
          ball.x + ball.radius >= p.hoop.x && ball.x - ball.radius <= p.hoop.x + p.hoop.width &&
          ball.vy > 0) {
        p.score += 2;
        p.balls = p.balls.filter((bb: Ball) => bb.id !== ball.id);
      }
    }
  }
  return next;
}

export function createBall(owner: string, hoop: Hoop, angle: number, power: number): Ball {
  const speed = 12 + power * 18;
  return { id: crypto.randomUUID(), x: hoop.x + hoop.width / 2, y: hoop.y + hoop.height,
    vx: Math.cos(angle) * speed, vy: -Math.sin(angle) * speed, owner, radius: 6 };
}