'use client'

import { useMemo, useRef, useState } from 'react'
import { Download, Search, Trash2, Upload } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import { removeMistake } from '@/lib/session-actions'
import { mistakesStore, sessionsStore } from '@/lib/stores'
import {
  ERROR_CATEGORIES,
  styleLabel,
  type ErrorCategory,
  type Mistake,
  type Session,
} from '@/lib/types'
import { CATEGORY_STYLES, CategoryChip } from './feedback-panel'

type MistakeNotebookProps = {
  mistakes: Mistake[]
  sessions: Session[]
}

export function MistakeNotebook({ mistakes, sessions }: MistakeNotebookProps) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<ErrorCategory | 'all'>('all')
  const [tag, setTag] = useState<string | null>(null)
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  const counts = useMemo(() => {
    const c: Record<ErrorCategory, number> = { vocab: 0, grammar: 0, expression: 0 }
    mistakes.forEach((m) => c[m.category]++)
    return c
  }, [mistakes])

  const topTags = useMemo(() => {
    const map = new Map<string, number>()
    mistakes.forEach((m) => {
      const t = m.grammarTag?.trim()
      if (t) map.set(t, (map.get(t) ?? 0) + 1)
    })
    return [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8)
  }, [mistakes])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return mistakes.filter((m) => {
      if (category !== 'all' && m.category !== category) return false
      if (tag && m.grammarTag?.trim() !== tag) return false
      if (!q) return true
      return [m.excerpt, m.issue, m.fix, m.grammarTag, m.sentence, m.translation]
        .join(' ')
        .toLowerCase()
        .includes(q)
    })
  }, [mistakes, query, category, tag])

  function exportJson() {
    const blob = new Blob(
      [JSON.stringify({ app: 'yomulab', version: 1, exportedAt: Date.now(), mistakes, sessions }, null, 2)],
      { type: 'application/json' },
    )
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `yomulab-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  async function importJson(file: File) {
    try {
      const data = JSON.parse(await file.text())
      const incomingMistakes: Mistake[] = Array.isArray(data?.mistakes)
        ? data.mistakes.filter(isMistake)
        : []
      const incomingSessions: Session[] = Array.isArray(data?.sessions)
        ? data.sessions.filter(isSession)
        : []
      if (!incomingMistakes.length && !incomingSessions.length) {
        throw new Error('empty')
      }
      mistakesStore.set((prev) => mergeById(prev, incomingMistakes))
      sessionsStore.set((prev) => mergeById(prev, incomingSessions))
      setNotice({
        ok: true,
        text: `Đã nhập ${incomingMistakes.length} lỗi và ${incomingSessions.length} bài đọc.`,
      })
    } catch {
      setNotice({ ok: false, text: 'File JSON không hợp lệ hoặc không có dữ liệu Nuốt trọn tiếng Nhật.' })
    }
  }

  return (
    <section aria-labelledby="notebook-title" className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-1">
          <h1 id="notebook-title" className="text-2xl font-bold">
            Sổ tay lỗi sai
          </h1>
          <p className="text-sm text-muted-foreground">
            {mistakes.length} lỗi đã lưu. Ôn lại để tránh lặp lại.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => fileRef.current?.click()}>
            <Upload aria-hidden="true" />
            Nhập JSON
          </Button>
          <Button variant="outline" size="sm" onClick={exportJson}>
            <Download aria-hidden="true" />
            Xuất JSON
          </Button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            className="sr-only"
            tabIndex={-1}
            aria-hidden="true"
            onChange={(e) => {
              const file = e.target.files?.[0]
              if (file) importJson(file)
              e.target.value = ''
            }}
          />
        </div>
      </div>

      {notice && (
        <p
          role="status"
          className={cn(
            'rounded-lg px-4 py-3 text-sm',
            notice.ok ? 'bg-primary/10 text-primary' : 'bg-accent text-accent-foreground',
          )}
        >
          {notice.text}
        </p>
      )}

      <div className="grid grid-cols-3 gap-3">
        {ERROR_CATEGORIES.map((c) => {
          const share = mistakes.length ? (counts[c.value] / mistakes.length) * 100 : 0
          return (
            <div key={c.value} className="flex flex-col gap-2 rounded-xl border bg-card p-4">
              <span className={cn('text-2xl font-bold', CATEGORY_STYLES[c.value].text)}>
                {counts[c.value]}
              </span>
              <span className="text-xs leading-snug text-muted-foreground">{c.label}</span>
              <div className="h-1 overflow-hidden rounded-full bg-muted" aria-hidden="true">
                <div
                  className={cn('h-full rounded-full', CATEGORY_STYLES[c.value].bar)}
                  style={{ width: `${share}%` }}
                />
              </div>
            </div>
          )
        })}
      </div>

      <div className="flex flex-col gap-3">
        <div className="relative">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm theo nội dung lỗi, câu gốc, cấu trúc…"
            aria-label="Tìm kiếm lỗi"
            className="h-10 bg-card pl-9"
          />
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Lọc theo loại lỗi">
          <FilterChip active={category === 'all'} onClick={() => setCategory('all')}>
            Tất cả
          </FilterChip>
          {ERROR_CATEGORIES.map((c) => (
            <FilterChip key={c.value} active={category === c.value} onClick={() => setCategory(c.value)}>
              {c.label}
            </FilterChip>
          ))}
        </div>
        {topTags.length > 0 && (
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Lọc theo cấu trúc ngữ pháp">
            <span className="text-xs text-muted-foreground">Hay gặp:</span>
            {topTags.map(([t, n]) => (
              <FilterChip key={t} active={tag === t} onClick={() => setTag(tag === t ? null : t)}>
                <span lang="ja" className="font-jp">
                  {t}
                </span>
                <span className="opacity-60">×{n}</span>
              </FilterChip>
            ))}
          </div>
        )}
      </div>

      {filtered.length === 0 ? (
        <p className="rounded-xl border border-dashed p-10 text-center text-sm text-muted-foreground">
          {mistakes.length === 0
            ? 'Chưa có lỗi nào. Sau khi chấm bài, bấm "Lưu lỗi vào sổ tay" để ghi nhận.'
            : 'Không có lỗi nào khớp bộ lọc.'}
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {filtered.map((m) => (
            <li key={m.id} className="flex flex-col gap-3 rounded-xl border bg-card p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <CategoryChip category={m.category} />
                  {m.grammarTag && (
                    <span lang="ja" className="rounded bg-muted px-1.5 py-0.5 font-jp text-xs">
                      {m.grammarTag}
                    </span>
                  )}
                  <span className="text-xs text-muted-foreground">{styleLabel(m.style)}</span>
                </div>
                <Button
                  size="icon-sm"
                  variant="ghost"
                  aria-label="Xóa lỗi khỏi sổ tay"
                  onClick={() => removeMistake(m.id)}
                >
                  <Trash2 aria-hidden="true" />
                </Button>
              </div>
              <p lang="ja" className="font-jp text-base leading-relaxed">
                {m.sentence}
              </p>
              <div className="grid gap-3 text-sm sm:grid-cols-3">
                <div className="flex flex-col gap-1">
                  <span className="text-xs font-medium text-muted-foreground">Đoạn dịch chưa ổn</span>
                  <q className="leading-relaxed decoration-primary/50 decoration-wavy underline underline-offset-4">
                    {m.excerpt}
                  </q>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-xs font-medium text-muted-foreground">Vấn đề</span>
                  <p className="leading-relaxed">{m.issue}</p>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-xs font-medium text-muted-foreground">Cách sửa</span>
                  <p className="leading-relaxed text-primary">{m.fix}</p>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

function FilterChip({
  active,
  onClick,
  children,
}: {
  active: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-medium transition-colors',
        active
          ? 'border-primary bg-primary text-primary-foreground'
          : 'bg-card text-muted-foreground hover:text-foreground',
      )}
    >
      {children}
    </button>
  )
}

function mergeById<T extends { id: string }>(current: T[], incoming: T[]) {
  const map = new Map(current.map((x) => [x.id, x]))
  incoming.forEach((x) => map.set(x.id, x))
  return [...map.values()]
}

function isMistake(x: unknown): x is Mistake {
  const m = x as Mistake
  return (
    !!m &&
    typeof m.id === 'string' &&
    ['vocab', 'grammar', 'expression'].includes(m.category) &&
    typeof m.excerpt === 'string' &&
    typeof m.issue === 'string' &&
    typeof m.fix === 'string' &&
    typeof m.sentence === 'string'
  )
}

function isSession(x: unknown): x is Session {
  const s = x as Session
  return (
    !!s &&
    typeof s.id === 'string' &&
    typeof s.title === 'string' &&
    Array.isArray(s.sentences) &&
    s.sentences.every((sen) => typeof sen?.id === 'string' && typeof sen?.jp === 'string')
  )
}
