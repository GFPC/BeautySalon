import { useSyncExternalStore } from 'react'
import type { DB } from './types'
import { seedDB } from './seed'

const KEY = 'beautyfree_db_v1'

function clone<T>(v: T): T {
  return JSON.parse(JSON.stringify(v)) as T
}

function load(): DB {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return clone(seedDB)
    const parsed = JSON.parse(raw) as Partial<DB>
    return {
      services: parsed.services?.length ? parsed.services : clone(seedDB.services),
      masters: parsed.masters?.length ? parsed.masters : clone(seedDB.masters),
      bookings: parsed.bookings ?? [],
      settings: { ...clone(seedDB.settings), ...(parsed.settings ?? {}) },
    }
  } catch {
    return clone(seedDB)
  }
}

let db: DB = load()
const listeners = new Set<() => void>()

export function getDB(): DB {
  return db
}

export function setDB(updater: (prev: DB) => DB): void {
  db = updater(db)
  try {
    localStorage.setItem(KEY, JSON.stringify(db))
  } catch {
    /* storage may be unavailable */
  }
  listeners.forEach((l) => l())
}

function subscribe(cb: () => void) {
  listeners.add(cb)
  return () => {
    listeners.delete(cb)
  }
}

export function useDB(): DB {
  return useSyncExternalStore(subscribe, getDB, getDB)
}

export function resetDB(): void {
  setDB(() => clone(seedDB))
}

export function uid(prefix = 'id'): string {
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
}
