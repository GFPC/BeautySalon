import type { Booking, DB, Master, Service } from './types'

export const MAX_DAYS_AHEAD = 30

export function timeToMin(t: string): number {
  const [h, m] = t.split(':').map(Number)
  return h * 60 + (m || 0)
}

export function minToTime(v: number): string {
  const h = Math.floor(v / 60)
  const m = v % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

export function mastersForService(db: DB, service: Service): Master[] {
  return db.masters.filter((m) => m.active && m.categories.includes(service.category))
}

export function daySlots(db: DB, date: string, service: Service, masterId: string): string[] {
  const { openHour, closeHour, slotStep } = db.settings
  const open = openHour * 60
  const close = closeHour * 60
  const busyAll = db.bookings.filter((b) => b.date === date && b.status !== 'cancelled')
  const candidates = mastersForService(db, service)
  const targets = masterId === 'any' ? candidates : candidates.filter((m) => m.id === masterId)
  if (!targets.length) return []

  const isMasterFree = (mId: string, slot: string) =>
    !busyAll.some((b) => b.masterId === mId && slotOverlap(slot, service.duration, b))

  const out: string[] = []
  for (let t = open; t + service.duration <= close; t += slotStep) {
    const slot = minToTime(t)
    // слот доступен, если свободен хотя бы один подходящий мастер
    if (targets.some((m) => isMasterFree(m.id, slot))) out.push(slot)
  }
  return out
}

export function slotOverlap(slot: string, duration: number, b: Booking): boolean {
  const s = timeToMin(slot)
  const bs = timeToMin(b.time)
  return s < bs + b.duration && s + duration > bs
}

export function assignMaster(db: DB, date: string, time: string, service: Service, preferred: string): Master | undefined {
  const candidates = mastersForService(db, service)
  const ordered = preferred === 'any' ? candidates : candidates.filter((m) => m.id === preferred)
  return ordered.find((m) => {
    const busy = db.bookings.filter((b) => b.date === date && b.masterId === m.id && b.status !== 'cancelled')
    return !busy.some((b) => slotOverlap(time, service.duration, b))
  })
}

export function isWorkingDay(db: DB, date: string): boolean {
  const d = new Date(`${date}T12:00:00`)
  return db.settings.workDays.includes(d.getDay())
}

export function bookingEnd(b: Booking): number {
  return timeToMin(b.time) + b.duration
}

export function statusLabel(s: Booking['status']): string {
  return { new: 'Новая', confirmed: 'Подтверждена', done: 'Выполнена', cancelled: 'Отменена' }[s]
}
