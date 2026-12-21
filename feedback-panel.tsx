'use client'

import { ArrowRight, Bookmark, BookmarkCheck, CircleCheck, TriangleAlert } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { categoryLabel, type ErrorCategory, type GradeResult } from '@/lib/types'

export const CATEGORY_STYLES: Record<
  ErrorCategory,
  { chip: string; surface: string; text: string; bar: string }
> = {
  vocab: {
    chip: 'bg-vocab/12 text-vocab',
    surface: 'bg-vocab/5 ring-vocab/20',
    text: 'text-vocab',
    bar: 'bg-vocab',
  },
  grammar: {
    chip: 'bg-grammar/12 text-grammar',
    surface: 'bg-grammar/5 ring-grammar/20',
    text: 'text-grammar',
    bar: 'bg-grammar',
  },
  expression: {
    chip: 'bg-expression/14 text-expression',
    surface: 'bg-expression/5 ring-expression/25',
    text: 'text-expression',
    bar: 'bg-expression',
  },
}

export function CategoryChip({ category }: { category: ErrorCategory }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold',
        CATEGORY_STYLES[category].chip,
      )}
    >
      {categoryLabel(category)}
    </span>
  )
}

export function scoreTone(score: number) {
  if (score >= 8) return 'bg-primary text-primary-foreground'
  if (score >= 5) return 'bg-expression text-primary-foreground dark:text-background'
  return 'bg-accent text-accent-foreground'
}

type FeedbackPanelProps = {
  feedback: GradeResult
  currentTranslation: string
  savedIds: Set<string>
  onSave: (ids: string[]) => void
}

export function FeedbackPanel({ feedback, currentTranslation, savedIds, onSave }: FeedbackPanelProps) {
  const unsaved = feedback.errors.filter((e) => !savedIds.has(e.id))
  const stale = currentTranslation.trim() !== feedback.gradedTranslation.trim()

  return (
    <section aria-label="Kết quả chấm" className="flex flex-col gap-5 border-t bg-muted/40 p-5 md:p-6">
      <div className="flex items-start gap-4">
        <div
          className={cn(
            'flex size-14 shrink-0 flex-col items-center justify-center rounded-lg',
            scoreTone(feedback.score),
          )}
        >
          <span className="text-xl font-bold leading-none">{formatScore(feedback.score)}</span>
          <span className="text-[11px] leading-none opacity-80">/10</span>
        </div>
        <div className="flex flex-col gap-1">
          <h4 className="font-semibold">Nhận xét</h4>
          <p className="text-sm leading-relaxed text-pretty">{feedback.overall}</p>
          {stale && (
            <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <TriangleAlert className="size-3.5" aria-hidden="true" />
              Bản dịch đã thay đổi kể từ lần chấm này.
            </p>
          )}
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-5">
        <div className="flex flex-col gap-3 lg:col-span-3">
          <div className="flex items-center justify-between gap-2">
            <h4 className="text-sm font-semibold">
              Lỗi cần sửa{' '}
              <span className="font-normal text-muted-foreground">({feedback.errors.length})</span>
            </h4>
            {feedback.errors.length > 0 && (
              <Button
                size="sm"
                variant={unsaved.length ? 'outline' : 'ghost'}
                disabled={unsaved.length === 0}
                onClick={() => onSave(unsaved.map((e) => e.id))}
              >
                {unsaved.length ? (
                  <Bookmark aria-hidden="true" />
                ) : (
                  <BookmarkCheck aria-hidden="true" />
                )}
                {unsaved.length ? 'Lưu lỗi vào sổ tay' : 'Đã lưu tất cả'}
              </Button>
            )}
          </div>

          {feedback.errors.length === 0 ? (
            <p className="flex items-center gap-2 rounded-lg bg-card p-4 text-sm ring-1 ring-border">
              <CircleCheck className="size-4 text-primary" aria-hidden="true" />
              Không phát hiện lỗi đáng kể. Bản dịch tốt!
            </p>
          ) : (
            <ul className="flex flex-col gap-3">
              {feedback.errors.map((err) => {
                const saved = savedIds.has(err.id)
                return (
                  <li
                    key={err.id}
                    className={cn(
                      'flex flex-col gap-2.5 rounded-lg p-4 text-sm ring-1',
                      CATEGORY_STYLES[err.category].surface,
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <CategoryChip category={err.category} />
                        {err.grammarTag && (
                          <span lang="ja" className="font-jp text-xs text-muted-foreground">
                            {err.grammarTag}
                          </span>
                        )}
                      </div>
                      <Button
                        size="icon-sm"
                        variant="ghost"
                        onClick={() => onSave([err.id])}
                        disabled={saved}
                        aria-label={saved ? 'Đã lưu vào sổ tay' : 'Lưu lỗi này vào sổ tay'}
                      >
                        {saved ? (
                          <BookmarkCheck aria-hidden="true" />
                        ) : (
                          <Bookmark aria-hidden="true" />
                        )}
                      </Button>
                    </div>
                    <p className="leading-relaxed">
                      <span className="text-xs font-medium text-muted-foreground">Đoạn dịch chưa ổn: </span>
                      <q className="font-medium decoration-primary/50 decoration-wavy underline underline-offset-4">
                        {err.excerpt}
                      </q>
                    </p>
                    <p className="leading-relaxed">
                      <span className="text-xs font-medium text-muted-foreground">Vấn đề: </span>
                      {err.issue}
                    </p>
                    <p className="flex gap-1.5 leading-relaxed">
                      <ArrowRight className="mt-1 size-3.5 shrink-0 text-primary" aria-hidden="true" />
                      <span>
                        <span className="text-xs font-medium text-muted-foreground">Cách sửa: </span>
                        {err.fix}
                      </span>
                    </p>
                  </li>
                )
              })}
            </ul>
          )}
        </div>

        <div className="flex flex-col gap-3 lg:col-span-2">
          <h4 className="text-sm font-semibold">Bản dịch đối chiếu</h4>
          <VersionBlock label="Bản dịch sát nghĩa" text={feedback.literal} />
          <VersionBlock label="Bản dịch tự nhiên" text={feedback.natural} emphasis />
        </div>
      </div>
    </section>
  )
}

function VersionBlock({ label, text, emphasis }: { label: string; text: string; emphasis?: boolean }) {
  return (
    <figure
      className={cn(
        'flex flex-col gap-1.5 rounded-lg bg-card p-4 ring-1',
        emphasis ? 'ring-primary/40' : 'ring-border',
      )}
    >
      <figcaption
        className={cn('text-xs font-semibold uppercase tracking-wide', emphasis ? 'text-primary' : 'text-muted-foreground')}
      >
        {label}
      </figcaption>
      <p className="text-sm leading-relaxed">{text}</p>
    </figure>
  )
}

export function formatScore(score: number) {
  return Number.isInteger(score) ? String(score) : score.toFixed(1)
}
