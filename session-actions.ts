'use client'

import { uid } from './local-store'
import { currentSessionStore, mistakesStore, sessionsStore } from './stores'
import type { GradeError, Mistake, Sentence, Session, TextStyle } from './types'
import { makeTitle, splitJapaneseSentences } from './text'

export function createSession(text: string, style: TextStyle) {
  const sentences = splitJapaneseSentences(text)
  if (sentences.length === 0) return null
  const now = Date.now()
  const session: Session = {
    id: uid(),
    title: makeTitle(text),
    style,
    sourceText: text,
    createdAt: now,
    updatedAt: now,
    sentences: sentences.map((jp) => ({ id: uid(), jp, translation: '' })),
  }
  sessionsStore.set((prev) => [session, ...prev])
  currentSessionStore.set(session.id)
  return session
}

export function updateSentence(
  sessionId: string,
  sentenceId: string,
  patch: Partial<Sentence>,
) {
  sessionsStore.set((prev) =>
    prev.map((s) =>
      s.id !== sessionId
        ? s
        : {
            ...s,
            updatedAt: Date.now(),
            sentences: s.sentences.map((sen) =>
              sen.id === sentenceId ? { ...sen, ...patch } : sen,
            ),
          },
    ),
  )
}

export function deleteSession(sessionId: string) {
  sessionsStore.set((prev) => prev.filter((s) => s.id !== sessionId))
  if (currentSessionStore.get() === sessionId) currentSessionStore.set(null)
}

export function saveMistakes(
  errors: GradeError[],
  context: { sentence: string; translation: string; style: TextStyle; sessionId: string },
) {
  mistakesStore.set((prev) => {
    const existing = new Set(prev.map((m) => m.id))
    const additions: Mistake[] = errors
      .filter((e) => !existing.has(e.id))
      .map((e) => ({
        id: e.id,
        category: e.category,
        excerpt: e.excerpt,
        issue: e.issue,
        fix: e.fix,
        grammarTag: e.grammarTag,
        ...context,
        createdAt: Date.now(),
      }))
    return [...additions, ...prev]
  })
}

export function removeMistake(id: string) {
  mistakesStore.set((prev) => prev.filter((m) => m.id !== id))
}
