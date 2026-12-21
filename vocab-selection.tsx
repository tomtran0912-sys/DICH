'use client'

import { useEffect, useRef, useState } from 'react'
import { BookmarkPlus, Check, Loader2, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useLocalStore } from '@/lib/local-store'
import { vocabStore } from '@/lib/stores'
import { MAX_WORD_LENGTH, addVocab, enrichVocab } from '@/lib/vocab-actions'
import type { Settings, TextStyle } from '@/lib/types'

type Picked = { word: string; top: number; left: number }
type Status = 'idle' | 'saving' | 'saved' | 'error'

type VocabSelectionProps = {
  sentence: string
  sessionId: string
  style: TextStyle
  settings: Settings
  onOpenSettings: () => void
  children: React.ReactNode
}

function selectedText(range: Range) {
  const fragment = range.cloneContents()
  fragment.querySelectorAll('rt, rp').forEach((n) => n.remove())
  return (fragment.textContent ?? '').replace(/\s+/g, '').trim()
}

export function VocabSelection({
  sentence,
  sessionId,
  style,
  settings,
  onOpenSettings,
  children,
}: VocabSelectionProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const popoverRef = useRef<HTMLDivElement>(null)
  const [picked, setPicked] = useState<Picked | null>(null)
  const [status, setStatus] = useState<Status>('idle')
  const [message, setMessage] = useState('')
  const [savedId, setSavedId] = useState<string | null>(null)
  const [vocab] = useLocalStore(vocabStore)

  const savedEntry = savedId ? vocab.find((v) => v.id === savedId) : undefined
  const alreadySaved =
    !!picked && vocab.some((v) => v.word === picked.word && v.sentence === sentence)

  function close() {
    setPicked(null)
    setStatus('idle')
    setMessage('')
    setSavedId(null)
  }

  function capture() {
    const sel = window.getSelection()
    const container = containerRef.current
    if (!sel || sel.isCollapsed || sel.rangeCount === 0 || !container) return
    const range = sel.getRangeAt(0)
    if (!container.contains(range.commonAncestorContainer)) return
    const word = selectedText(range)
    if (!word || word.length > MAX_WORD_LENGTH) return
    const rect = range.getBoundingClientRect()
    setStatus('idle')
    setMessage('')
    setSavedId(null)
    setPicked({
      word,
      top: rect.top,
      left: Math.min(Math.max(rect.left + rect.width / 2, 140), window.innerWidth - 140),
    })
  }

  useEffect(() => {
    if (!picked) return
    const onDown = (e: PointerEvent) => {
      const target = e.target as Node
      if (popoverRef.current?.contains(target) || containerRef.current?.contains(target)) return
      close()
    }
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close()
    window.addEventListener('pointerdown', onDown)
    window.addEventListener('keydown', onKey)
    window.addEventListener('scroll', close, { passive: true, capture: true })
    window.addEventListener('resize', close)
    return () => {
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('scroll', close, { capture: true })
      window.removeEventListener('resize', close)
    }
  }, [picked])

  async function save() {
    if (!picked) return
    const entry = addVocab({ word: picked.word, sentence, style, sessionId })
    setSavedId(entry.id)
    if (!settings.apiKey.trim() || entry.meaning) {
      setStatus('saved')
      setMessage(
        entry.meaning
          ? ''
          : 'Đã lưu. Nhập API Key để AI tự điền cách đọc và nghĩa.',
      )
      return
    }
    setStatus('saving')
    try {
      await enrichVocab(settings, entry)
      setStatus('saved')
    } catch (e) {
      setStatus('error')
      setMessage(
        e instanceof Error
          ? `Đã lưu từ, nhưng chưa tra được nghĩa: ${e.message}`
          : 'Đã lưu từ, nhưng chưa tra được nghĩa. Bạn có thể tra lại trong Sổ từ vựng.',
      )
    }
  }

  return (
    <div
      ref={containerRef}
      onMouseUp={capture}
      onTouchEnd={() => setTimeout(capture, 0)}
      onKeyUp={(e) => e.shiftKey && capture()}
      className="selection:bg-accent selection:text-accent-foreground"
    >
      {children}

      {picked && (
        <div
          ref={popoverRef}
          role="dialog"
          aria-label={`Lưu từ vựng: ${picked.word}`}
          style={{ top: picked.top, left: picked.left }}
          className="fixed z-40 w-max max-w-72 -translate-x-1/2 -translate-y-full pb-2"
        >
          <div className="flex flex-col gap-2 rounded-lg border bg-popover p-3 text-popover-foreground shadow-lg">
            <div className="flex items-start justify-between gap-3">
              <span lang="ja" className="font-jp text-lg font-semibold leading-snug text-primary">
                {picked.word}
              </span>
              <button
                type="button"
                onClick={close}
                aria-label="Đóng"
                className="rounded-sm p-0.5 text-muted-foreground hover:text-foreground"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>

            {savedEntry && (savedEntry.reading || savedEntry.meaning) && (
              <div className="flex flex-col gap-0.5 text-sm leading-relaxed">
                {savedEntry.reading && (
                  <span lang="ja" className="font-jp text-muted-foreground">
                    {savedEntry.reading}
                  </span>
                )}
                {savedEntry.meaning && <span>{savedEntry.meaning}</span>}
              </div>
            )}

            {message && <p className="text-xs leading-relaxed text-muted-foreground">{message}</p>}

            {status === 'idle' && (
              <Button
                size="sm"
                onMouseDown={(e) => e.preventDefault()}
                onClick={save}
                disabled={alreadySaved}
              >
                {alreadySaved ? <Check aria-hidden="true" /> : <BookmarkPlus aria-hidden="true" />}
                {alreadySaved ? 'Đã có trong sổ' : 'Lưu vào Sổ từ vựng'}
              </Button>
            )}
            {status === 'saving' && (
              <p className="flex items-center gap-2 text-sm text-muted-foreground" aria-live="polite">
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                Đã lưu, đang tra nghĩa…
              </p>
            )}
            {status === 'saved' && (
              <p className="flex items-center gap-2 text-sm font-medium text-primary" aria-live="polite">
                <Check className="size-4" aria-hidden="true" />
                Đã lưu vào Sổ từ vựng
              </p>
            )}
            {!settings.apiKey.trim() && status === 'saved' && (
              <Button size="sm" variant="outline" onClick={onOpenSettings}>
                Mở Cài đặt
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
