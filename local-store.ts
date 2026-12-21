'use client'

import { useSyncExternalStore } from 'react'

type Updater<T> = T | ((prev: T) => T)

export type LocalStore<T> = {
  get: () => T
  getServer: () => T
  set: (updater: Updater<T>) => void
  subscribe: (listener: () => void) => () => void
}

export function createLocalStore<T>(key: string, initial: T): LocalStore<T> {
  let cache: T | undefined
  const listeners = new Set<() => void>()

  const read = (): T => {
    if (cache !== undefined) return cache
    if (typeof window === 'undefined') return initial
    try {
      const raw = window.localStorage.getItem(key)
      cache = raw ? (JSON.parse(raw) as T) : initial
    } catch {
      cache = initial
    }
    return cache
  }

  const set = (updater: Updater<T>) => {
    const prev = read()
    const next =
      typeof updater === 'function' ? (updater as (p: T) => T)(prev) : updater
    cache = next
    try {
      window.localStorage.setItem(key, JSON.stringify(next))
    } catch {
      // Storage may be full or disabled; keep the in-memory value.
    }
    listeners.forEach((l) => l())
  }

  const subscribe = (listener: () => void) => {
    listeners.add(listener)
    const onStorage = (e: StorageEvent) => {
      if (e.key === key) {
        cache = undefined
        listener()
      }
    }
    window.addEventListener('storage', onStorage)
    return () => {
      listeners.delete(listener)
      window.removeEventListener('storage', onStorage)
    }
  }

  return { get: read, getServer: () => initial, set, subscribe }
}

export function useLocalStore<T>(store: LocalStore<T>) {
  const value = useSyncExternalStore(store.subscribe, store.get, store.getServer)
  return [value, store.set] as const
}

export function uid() {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36)
}
