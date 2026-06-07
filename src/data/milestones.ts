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

export function getMilestones(count: number): number[] {
  const milestones: number[] = [];
  let next = 3;
  let gap = 4;
  while (next <= count + 200) {
    milestones.push(next);
    next += gap;
    gap += 2;
  }
  return milestones;
}
