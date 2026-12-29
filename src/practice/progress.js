import { stages } from './stages.js'

export function access(progress, stage) {
  const locked = !!stage.cost && !progress.unlocked.includes(stage.id)
  return { locked, missing: locked ? Math.max(0, stage.cost - progress.available) : 0 }
}
export function unlock(progress, stage) {
  const { locked, missing } = access(progress, stage)
  if (!locked || missing) return progress
  return {
    ...progress,
    available: progress.available - stage.cost,
    unlocked: [...progress.unlocked, stage.id],
  }
}
export const storageKey = 'sayhalo.practice.v1'
export const initial = {
  total: 150,
  available: 150,
  unlocked: [],
  stars: [3, 2, 0, 0, 0, 0],
  last: null,
}
export function readProgress() {
  try {
    const v = JSON.parse(localStorage.getItem(storageKey))
    // Early three-stage saves used total_exp and had no paid unlocks.
    if (v?.total === undefined && v?.stars?.length === 3 && v.total_exp !== undefined) {
      v.total = v.total_exp
    }
    if (
      Number.isSafeInteger(v?.total) &&
      v.total >= 0 &&
      Array.isArray(v.stars) &&
      [3, stages.length].includes(v.stars.length) &&
      v.stars.every((n) => Number.isInteger(n) && n >= 0 && n <= 3)
    ) {
      const unlocked = stages.filter(
        (s) => s.cost && Array.isArray(v.unlocked) && v.unlocked.includes(s.id),
      )
      const spent = unlocked.reduce((sum, s) => sum + s.cost, 0)
      if (spent > v.total) return initial
      return {
        total: v.total,
        available: v.total - spent,
        last: v.last,
        unlocked: unlocked.map((s) => s.id),
        stars: stages.map((_, i) => v.stars[i] ?? 0),
      }
    }
  } catch {}
  return initial
}
export function award(checked, seen, eligible) {
  const stars = eligible ? checked.filter(Boolean).length : 0
  const base = Math.round((50 * stars) / 3)
  const xp = seen ? base : 25 * stars
  return { stars, base, xp, bonus: xp - base }
}
export function credit(previous, index, reward, id) {
  if (previous.last === id) return previous
  return {
    ...previous,
    available: previous.available + reward.xp,
    total: previous.total + reward.xp,
    stars: previous.stars.map((n, i) => (i === index ? Math.max(n, reward.stars) : n)),
    last: id,
  }
}
export const level = (total) => 3 + Math.floor(total / 300)
