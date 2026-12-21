'use client'

import { uid } from './local-store'
import { lookupWord } from './gemini'
import { vocabStore } from './stores'
import type { Settings, TextStyle, VocabEntry } from './types'

export const MAX_WORD_LENGTH = 40

export function findVocab(word: string, sentence: string) {
  return vocabStore.get().find((v) => v.word === word && v.sentence === sentence)
}

export function addVocab(input: {
  word: string
  sentence: string
  style: TextStyle
  sessionId: string
}): VocabEntry {
  const existing = findVocab(input.word, input.sentence)
  if (existing) return existing
  const entry: VocabEntry = {
    id: uid(),
    word: input.word,
    reading: '',
    meaning: '',
    note: '',
    sentence: input.sentence,
    style: input.style,
    sessionId: input.sessionId,
    createdAt: Date.now(),
  }
  vocabStore.set((prev) => [entry, ...prev])
  return entry
}

export function updateVocab(id: string, patch: Partial<Omit<VocabEntry, 'id'>>) {
  vocabStore.set((prev) => prev.map((v) => (v.id === id ? { ...v, ...patch } : v)))
}

export function removeVocab(id: string) {
  vocabStore.set((prev) => prev.filter((v) => v.id !== id))
}

export async function enrichVocab(settings: Settings, entry: VocabEntry) {
  const result = await lookupWord(settings, entry.word, entry.sentence)
  updateVocab(entry.id, {
    reading: result.reading?.trim() ?? '',
    meaning: result.meaning?.trim() ?? '',
    note: result.note?.trim() ?? '',
  })
}
