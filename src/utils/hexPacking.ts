import { PaperBallPosition } from '../types';

const BALL_COLORS = ['#F5F0E0', '#F5E6C8', '#E8E0D0', '#F0EBD8', '#EDE0C4'];
const WRINKLE_ANGLES = [15, 30, 45, 60, 75, 90, 120, 150];

// ROW_SPACING_RADIUS drives hex grid geometry; individual ball.radius varies 10–14 for a natural look.
// The intentional slight overlap/gap between balls enhances the "crumpled paper" aesthetic.

function randomFrom<T>(arr: T[], seed: number): T {
  return arr[Math.floor((seed * 9301 + 49297) % 233280 / 233280 * arr.length)];
}

interface JarBounds {
  jarLeft: number;
  jarRight: number;
  jarBottom: number;
  jarTop: number;
}

// Returns positions for up to `count` balls. May return fewer if the jar
// runs out of vertical space — callers should clamp count to container capacity
// before calling to avoid silent truncation.
export function computePaperBallPositions(
  count: number,
  bounds: JarBounds
): PaperBallPosition[] {
  const { jarLeft, jarRight, jarBottom, jarTop } = bounds;
  const positions: PaperBallPosition[] = [];

  if (count === 0) return positions;

  const jarWidth = jarRight - jarLeft;
  const BALL_RADIUS = 12;
  const ROW_HEIGHT = BALL_RADIUS * 1.8;

  let row = 0;
  let placed = 0;

  while (placed < count) {
    const isOddRow = row % 2 === 1;
    const rowY = jarBottom - BALL_RADIUS - row * ROW_HEIGHT;

    if (rowY < jarTop + BALL_RADIUS) break;

    const offset = isOddRow ? BALL_RADIUS : 0;
    const ballsInRow = Math.floor((jarWidth - offset) / (BALL_RADIUS * 2));
    const rowStart = jarLeft + offset + BALL_RADIUS;

    for (let i = 0; i < ballsInRow && placed < count; i++) {
      const seed = placed * 137 + row * 31;
      const radius = 10 + (seed % 5);
      positions.push({
        x: rowStart + i * BALL_RADIUS * 2,
        y: rowY,
        radius,
        color: randomFrom(BALL_COLORS, seed),
        wrinkleAngle: randomFrom(WRINKLE_ANGLES, seed + 7),
      });
      placed++;
    }
    row++;
  }

  return positions;
}
