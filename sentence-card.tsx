'use client'

import { useState } from 'react'
import { Languages, Lightbulb, Loader2, Network, Send } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'
import {
  MissingApiKeyError,
  analyzeStructure,
  getFurigana,
  gradeTranslation,
  suggestKeywords,
} from '@/lib/gemini'
import { saveMistakes, updateSentence } from '@/lib/session-actions'
import type { Sentence, Settings, TextStyle } from '@/lib/types'
import { JapaneseText } from './japanese-text'
import { KeywordPanel, StructurePanel } from './hint-panels'
import { FeedbackPanel } from './feedback-panel'
import { VocabSelection } from './vocab-selection'

type Busy = 'furigana' | 'structure' | 'keywords' | 'grade' | null

type SentenceCardProps = {
  index: number
  sentence: Sentence
  previous?: string
  next?: string
  sessionId: string
  style: TextStyle
  settings: Settings
  savedMistakeIds: Set<string>
  onOpenSettings: () => void
}

export function SentenceCard({
  index,
  sentence,
  previous,
  next,
  sessionId,
  style,
  settings,
  savedMistakeIds,
  onOpenSettings,
}: SentenceCardProps) {
  const [busy, setBusy] = useState<Busy>(null)
  const [error, setError] = useState<{ message: string; needsKey: boolean } | null>(null)
  const [showFurigana, setShowFurigana] = useState(false)
  const [visible, setVisible] = useState({ structure: false, keywords: false })

  const patch = (p: Partial<Sentence>) => updateSentence(sessionId, sentence.id, p)

  async function run<T>(kind: Exclude<Busy, null>, task: () => Promise<T>) {
    setBusy(kind)
    setError(null)
    try {
      return await task()
    } catch (e) {
      setError({
        message: e instanceof Error ? e.message : 'Đã có lỗi xảy ra.',
        needsKey: e instanceof MissingApiKeyError,
      })
      return undefined
    } finally {
      setBusy(null)
    }
  }

  async function toggleFurigana() {
    if (showFurigana) return setShowFurigana(false)
    if (!sentence.furigana) {
      const segments = await run('furigana', () => getFurigana(settings, sentence.jp))
      if (!segments) return
      patch({ furigana: segments })
    }
    setShowFurigana(true)
  }

  async function toggleHint(kind: 'structure' | 'keywords') {
    if (visible[kind]) return setVisible((v) => ({ ...v, [kind]: false }))
    if (!sentence[kind]) {
      const result =
        kind === 'structure'
          ? await run('structure', () => analyzeStructure(settings, sentence.jp, style))
          : await run('keywords', () => suggestKeywords(settings, sentence.jp, style))
      if (!result) return
      patch({ [kind]: result })
    }
    setVisible((v) => ({ ...v, [kind]: true }))
  }

  async function grade() {
    if (!sentence.translation.trim()) {
      setError({ message: 'Hãy gõ bản dịch trước khi chấm bài.', needsKey: false })
      return
    }
    const feedback = await run('grade', () =>
      gradeTranslation(settings, {
        sentence: sentence.jp,
        previous,
        next,
        style,
        translation: sentence.translation,
      }),
    )
    if (feedback) patch({ feedback })
  }

  const inputId = `translation-${sentence.id}`

  return (
    <article className="overflow-hidden rounded-xl border bg-card">
      <div className="flex gap-4 p-5 md:gap-5 md:p-6">
        <span
          aria-label={`Câu ${index + 1}`}
          className="mt-1.5 flex size-8 shrink-0 items-center justify-center rounded-md border-2 border-primary/80 text-sm font-bold text-primary"
        >
          {index + 1}
        </span>

        <div className="flex min-w-0 flex-1 flex-col gap-4">
          <div className="flex flex-col gap-3">
            <VocabSelection
              sentence={sentence.jp}
              sessionId={sessionId}
              style={style}
              settings={settings}
              onOpenSettings={onOpenSettings}
            >
              <JapaneseText
                text={sentence.jp}
                segments={sentence.furigana}
                showFurigana={showFurigana}
              />
            </VocabSelection>
            <div className="flex flex-wrap gap-2" role="toolbar" aria-label="Gợi ý theo tầng">
              <HintButton
                pressed={showFurigana}
                loading={busy === 'furigana'}
                disabled={busy !== null}
                onClick={toggleFurigana}
                icon={<Languages aria-hidden="true" />}
              >
                Furigana &amp; từ khó
              </HintButton>
              <HintButton
                pressed={visible.structure}
                loading={busy === 'structure'}
                disabled={busy !== null}
                onClick={() => toggleHint('structure')}
                icon={<Network aria-hidden="true" />}
              >
                Phân tích cấu trúc
              </HintButton>
              <HintButton
                pressed={visible.keywords}
                loading={busy === 'keywords'}
                disabled={busy !== null}
                onClick={() => toggleHint('keywords')}
                icon={<Lightbulb aria-hidden="true" />}
              >
                Gợi ý từ khóa
              </HintButton>
            </div>
          </div>

          {visible.structure && sentence.structure && <StructurePanel data={sentence.structure} />}
          {visible.keywords && sentence.keywords && <KeywordPanel data={sentence.keywords} />}

          <div className="flex flex-col gap-2">
            <label htmlFor={inputId} className="text-sm font-medium">
              Bản dịch của bạn
            </label>
            <Textarea
              id={inputId}
              value={sentence.translation}
              onChange={(e) => patch({ translation: e.target.value })}
              onKeyDown={(e) => {
                if (
                  e.key === 'Enter' &&
                  (e.metaKey || e.ctrlKey) &&
                  !e.nativeEvent.isComposing &&
                  e.keyCode !== 229
                ) {
                  e.preventDefault()
                  grade()
                }
              }}
              placeholder="Gõ bản dịch tiếng Việt…"
              rows={3}
              className="min-h-20 bg-background text-base leading-relaxed md:text-base"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button onClick={grade} disabled={busy !== null}>
              {busy === 'grade' ? (
                <Loader2 className="animate-spin" aria-hidden="true" />
              ) : (
                <Send aria-hidden="true" />
              )}
              {busy === 'grade' ? 'Đang chấm…' : sentence.feedback ? 'Chấm lại' : 'Chấm bài'}
            </Button>
            <span className="hidden text-xs text-muted-foreground sm:inline">Ctrl + Enter để chấm</span>
          </div>

          {error && (
            <div
              role="alert"
              className="flex flex-wrap items-center gap-3 rounded-lg bg-accent px-4 py-3 text-sm text-accent-foreground"
            >
              <span className="flex-1">{error.message}</span>
              {error.needsKey && (
                <Button size="sm" variant="outline" onClick={onOpenSettings}>
                  Mở Cài đặt
                </Button>
              )}
            </div>
          )}
        </div>
      </div>

      {sentence.feedback && (
        <FeedbackPanel
          feedback={sentence.feedback}
          currentTranslation={sentence.translation}
          savedIds={savedMistakeIds}
          onSave={(ids) =>
            saveMistakes(
              sentence.feedback!.errors.filter((e) => ids.includes(e.id)),
              {
                sentence: sentence.jp,
                translation: sentence.feedback!.gradedTranslation,
                style,
                sessionId,
              },
            )
          }
        />
      )}
    </article>
  )
}

function HintButton({
  pressed,
  loading,
  disabled,
  onClick,
  icon,
  children,
}: {
  pressed: boolean
  loading: boolean
  disabled: boolean
  onClick: () => void
  icon: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <Button
      type="button"
      size="sm"
      variant="outline"
      aria-pressed={pressed}
      disabled={disabled}
      onClick={onClick}
      className={cn(pressed && 'border-primary/50 bg-primary/10 text-primary hover:bg-primary/15')}
    >
      {loading ? <Loader2 className="animate-spin" aria-hidden="true" /> : icon}
      {children}
    </Button>
  )
}
