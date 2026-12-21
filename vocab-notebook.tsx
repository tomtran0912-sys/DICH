'use client'

import { useMemo, useState } from 'react'
import { BookA, Download, Loader2, Search, Sparkles, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { enrichVocab, removeVocab, updateVocab } from '@/lib/vocab-actions'
import { styleLabel, type Settings, type VocabEntry } from '@/lib/types'

type VocabNotebookProps = {
  vocab: VocabEntry[]
  settings: Settings
  onOpenSettings: () => void
}

function csvCell(value: string) {
  return `"${value.replace(/"/g, '""')}"`
}

export function VocabNotebook({ vocab, settings, onOpenSettings }: VocabNotebookProps) {
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return vocab
    return vocab.filter((v) =>
      [v.word, v.reading, v.meaning, v.note, v.sentence].join(' ').toLowerCase().includes(q),
    )
  }, [vocab, query])

  function exportCsv() {
    const rows = [
      ['Từ', 'Cách đọc', 'Nghĩa', 'Ghi chú', 'Câu ví dụ'],
      ...vocab.map((v) => [v.word, v.reading, v.meaning, v.note, v.sentence]),
    ]
    const csv = '\uFEFF' + rows.map((r) => r.map(csvCell).join(',')).join('\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
    const a = document.createElement('a')
    a.href = url
    a.download = `so-tu-vung-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-bold text-balance">Sổ từ vựng</h1>
        <p className="text-sm leading-relaxed text-muted-foreground text-pretty">
          Bôi đen một từ trong câu tiếng Nhật ở Không gian dịch để lưu vào đây. AI sẽ tự điền cách
          đọc và nghĩa theo ngữ cảnh.
        </p>
      </div>

      {vocab.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed bg-card px-6 py-14 text-center">
          <BookA className="size-8 text-primary" aria-hidden="true" />
          <p className="font-medium">Chưa có từ nào</p>
          <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
            Khi đọc câu, hãy bôi đen từ bạn muốn nhớ rồi bấm &ldquo;Lưu vào Sổ từ vựng&rdquo;.
          </p>
        </div>
      ) : (
        <>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Tìm từ, cách đọc, nghĩa…"
                aria-label="Tìm trong sổ từ vựng"
                className="bg-card pl-9"
              />
            </div>
            <div className="flex items-center gap-3">
              <span className="text-sm text-muted-foreground">
                {filtered.length}/{vocab.length} từ
              </span>
              <Button variant="outline" size="sm" onClick={exportCsv}>
                <Download aria-hidden="true" />
                Xuất CSV
              </Button>
            </div>
          </div>

          <ul className="grid gap-3 md:grid-cols-2">
            {filtered.map((entry) => (
              <VocabCard
                key={entry.id}
                entry={entry}
                settings={settings}
                onOpenSettings={onOpenSettings}
              />
            ))}
          </ul>
          {filtered.length === 0 && (
            <p className="text-center text-sm text-muted-foreground">Không tìm thấy từ phù hợp.</p>
          )}
        </>
      )}
    </div>
  )
}

function VocabCard({
  entry,
  settings,
  onOpenSettings,
}: {
  entry: VocabEntry
  settings: Settings
  onOpenSettings: () => void
}) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function lookup() {
    if (!settings.apiKey.trim()) return onOpenSettings()
    setLoading(true)
    setError('')
    try {
      await enrichVocab(settings, entry)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Không tra được nghĩa.')
    } finally {
      setLoading(false)
    }
  }

  const highlighted = entry.sentence.split(entry.word)

  return (
    <li className="flex flex-col gap-3 rounded-xl border bg-card p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col">
          <span lang="ja" className="font-jp text-2xl font-semibold leading-snug text-primary">
            {entry.word}
          </span>
          {entry.reading && (
            <span lang="ja" className="font-jp text-sm text-muted-foreground">
              {entry.reading}
            </span>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            onClick={lookup}
            disabled={loading}
            aria-label={entry.meaning ? 'Tra lại bằng AI' : 'Tra nghĩa bằng AI'}
            title={entry.meaning ? 'Tra lại bằng AI' : 'Tra nghĩa bằng AI'}
          >
            {loading ? <Loader2 className="animate-spin" aria-hidden="true" /> : <Sparkles aria-hidden="true" />}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => removeVocab(entry.id)}
            aria-label={`Xóa từ ${entry.word}`}
          >
            <Trash2 aria-hidden="true" />
          </Button>
        </div>
      </div>

      <label className="flex flex-col gap-1">
        <span className="sr-only">Nghĩa của {entry.word}</span>
        <Input
          value={entry.meaning}
          onChange={(e) => updateVocab(entry.id, { meaning: e.target.value })}
          placeholder="Nhập nghĩa tiếng Việt…"
          className="bg-background"
        />
      </label>

      {entry.note && <p className="text-sm leading-relaxed text-muted-foreground">{entry.note}</p>}
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}

      <blockquote lang="ja" className="rounded-md bg-muted px-3 py-2 font-jp text-sm leading-relaxed">
        {highlighted.map((part, i) => (
          <span key={i}>
            {part}
            {i < highlighted.length - 1 && (
              <mark className="rounded-sm bg-accent px-0.5 text-accent-foreground">{entry.word}</mark>
            )}
          </span>
        ))}
      </blockquote>
      <span className="text-xs text-muted-foreground">{styleLabel(entry.style)}</span>
    </li>
  )
}
