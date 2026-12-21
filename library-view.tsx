'use client'

import { BookOpen, Trash2 } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { deleteSession } from '@/lib/session-actions'
import { styleLabel, type Session } from '@/lib/types'
import { formatScore, scoreTone } from './feedback-panel'

type LibraryViewProps = {
  sessions: Session[]
  currentId: string | null
  onOpen: (id: string) => void
}

const dateFormat = new Intl.DateTimeFormat('vi-VN', { dateStyle: 'medium', timeStyle: 'short' })

export function LibraryView({ sessions, currentId, onOpen }: LibraryViewProps) {
  return (
    <section aria-labelledby="library-title" className="flex flex-col gap-5">
      <div className="flex flex-col gap-1">
        <h1 id="library-title" className="text-2xl font-bold">
          Thư viện đã lưu
        </h1>
        <p className="text-sm text-muted-foreground">
          Mọi bài đọc và bản dịch được tự động lưu trong trình duyệt.
        </p>
      </div>

      {sessions.length === 0 ? (
        <p className="rounded-xl border border-dashed p-10 text-center text-sm text-muted-foreground">
          Chưa có bài đọc nào. Hãy dán văn bản ở Không gian dịch để bắt đầu.
        </p>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {sessions.map((s) => {
            const translated = s.sentences.filter((x) => x.translation.trim()).length
            const graded = s.sentences.filter((x) => x.feedback)
            const avg = graded.length
              ? Math.round(
                  (graded.reduce((sum, x) => sum + (x.feedback?.score ?? 0), 0) / graded.length) * 10,
                ) / 10
              : null
            const progress = s.sentences.length ? (translated / s.sentences.length) * 100 : 0
            return (
              <li
                key={s.id}
                className={cn(
                  'flex flex-col gap-4 rounded-xl border bg-card p-5',
                  s.id === currentId && 'ring-2 ring-primary/40',
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 flex-col gap-1.5">
                    <h2 lang="ja" className="truncate font-jp text-lg font-bold">
                      {s.title}
                    </h2>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                      <Badge variant="secondary">{styleLabel(s.style)}</Badge>
                      {s.updatedAt > 0 && <span>{dateFormat.format(s.updatedAt)}</span>}
                    </div>
                  </div>
                  {avg !== null && (
                    <span
                      className={cn('shrink-0 rounded-md px-2 py-1 text-sm font-bold', scoreTone(avg))}
                      aria-label={`Điểm trung bình ${formatScore(avg)} trên 10`}
                    >
                      {formatScore(avg)}
                    </span>
                  )}
                </div>

                <p lang="ja" className="line-clamp-2 font-jp text-sm leading-relaxed text-muted-foreground">
                  {s.sourceText}
                </p>

                <div className="flex flex-col gap-1.5">
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>
                      Đã dịch {translated}/{s.sentences.length} câu
                    </span>
                    <span>Đã chấm {graded.length}</span>
                  </div>
                  <div
                    className="h-1.5 overflow-hidden rounded-full bg-muted"
                    role="progressbar"
                    aria-valuenow={Math.round(progress)}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label="Tiến độ dịch"
                  >
                    <div className="h-full rounded-full bg-primary" style={{ width: `${progress}%` }} />
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <Button size="sm" onClick={() => onOpen(s.id)}>
                    <BookOpen aria-hidden="true" />
                    {s.id === currentId ? 'Tiếp tục dịch' : 'Mở bài'}
                  </Button>
                  <Button
                    size="icon-sm"
                    variant="ghost"
                    aria-label={`Xóa bài ${s.title}`}
                    onClick={() => {
                      if (window.confirm('Xóa bài đọc này? Hành động không thể hoàn tác.')) {
                        deleteSession(s.id)
                      }
                    }}
                  >
                    <Trash2 aria-hidden="true" />
                  </Button>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
