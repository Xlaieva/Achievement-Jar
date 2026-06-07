export function isMilestone(ritualCount: number): boolean {
  if (ritualCount < 3) return false;
  let next = 3;
  let gap = 4;
  while (next <= ritualCount) {
    if (next === ritualCount) return true;
    next += gap;
    gap += 2;
  }
  return false;
}
