'use client'

import { useState } from 'react'
import { ChevronDown, FilePlus2 } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { createSession } from '@/lib/session-actions'
import { SAMPLE_TEXT } from '@/lib/stores'
import { styleLabel, type Session, type Settings } from '@/lib/types'
import { ImportPanel } from './import-panel'
import { SentenceCard } from './sentence-card'
import { formatScore } from './feedback-panel'

type WorkspaceProps = {
  session: Session | null
  settings: Settings
  savedMistakeIds: Set<string>
  onOpenSettings: () => void
}

export function Workspace({ session, settings, savedMistakeIds, onOpenSettings }: WorkspaceProps) {
  const [importOpen, setImportOpen] = useState(!session)
  const showImport = importOpen || !session

  const graded = session?.sentences.filter((s) => s.feedback) ?? []
  const avg = graded.length
    ? graded.reduce((sum, s) => sum + (s.feedback?.score ?? 0), 0) / graded.length
    : null

  return (
    <div className="flex flex-col gap-6">
      <section aria-labelledby="import-heading" className="rounded-xl border bg-card">
        <button
          type="button"
          onClick={() => session && setImportOpen((o) => !o)}
          aria-expanded={showImport}
          aria-controls="import-body"
          disabled={!session}
          className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left md:px-6"
        >
          <span id="import-heading" className="flex items-center gap-2 font-semibold">
            <FilePlus2 className="size-4 text-primary" aria-hidden="true" />
            Nhập văn bản mới
          </span>
          {session && (
            <ChevronDown
              className={cn('size-4 text-muted-foreground transition-transform', showImport && 'rotate-180')}
              aria-hidden="true"
            />
          )}
        </button>
        {showImport && (
          <div id="import-body" className="border-t px-5 py-5 md:px-6">
            <ImportPanel
              initialText={session ? '' : SAMPLE_TEXT}
              onStart={(text, style) => {
                if (createSession(text, style)) setImportOpen(false)
              }}
            />
          </div>
        )}
      </section>

      {session && (
        <section aria-labelledby="session-title" className="flex flex-col gap-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex flex-col gap-1.5">
              <h1 id="session-title" lang="ja" className="font-jp text-2xl font-bold text-balance">
                {session.title}
              </h1>
              <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                <Badge variant="secondary">{styleLabel(session.style)}</Badge>
                <span>{session.sentences.length} câu</span>
              </div>
            </div>
            <p className="text-sm text-muted-foreground">
              Đã chấm{' '}
              <span className="font-semibold text-foreground">
                {graded.length}/{session.sentences.length}
              </span>
              {avg !== null && (
                <>
                  {' · '}Điểm TB{' '}
                  <span className="font-semibold text-foreground">{formatScore(Math.round(avg * 10) / 10)}</span>
                </>
              )}
            </p>
          </div>

          <ol className="flex flex-col gap-4">
            {session.sentences.map((s, i) => (
              <li key={s.id}>
                <SentenceCard
                  index={i}
                  sentence={s}
                  previous={session.sentences[i - 1]?.jp}
                  next={session.sentences[i + 1]?.jp}
                  sessionId={session.id}
                  style={session.style}
                  settings={settings}
                  savedMistakeIds={savedMistakeIds}
                  onOpenSettings={onOpenSettings}
                />
              </li>
            ))}
          </ol>
        </section>
      )}
    </div>
  )
}
