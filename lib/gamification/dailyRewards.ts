/** Day 1 = 50 pts, Day 7 = 500 pts, Day 8+ stays at 500 */
export function getDailyRewardPoints(streakDay: number): number {
  const day = Math.max(1, Math.min(streakDay, 7));
  if (day === 1) return 50;
  return 50 + (day - 1) * 75;
}

export function getDailyRewardXp(streakDay: number): number {
  return Math.floor(getDailyRewardPoints(streakDay) * 0.6);
}

export function getDailyRewardBonga(streakDay: number): number {
  return Math.floor(getDailyRewardPoints(streakDay) * 0.4);
}