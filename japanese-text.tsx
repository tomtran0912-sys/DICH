import { cn } from '@/lib/utils'
import type { FuriganaSegment } from '@/lib/types'

type JapaneseTextProps = {
  text: string
  segments?: FuriganaSegment[]
  showFurigana: boolean
  className?: string
}

export function JapaneseText({ text, segments, showFurigana, className }: JapaneseTextProps) {
  const base = cn('font-jp text-xl leading-loose tracking-wide text-pretty md:text-2xl', className)

  if (!showFurigana || !segments) {
    return (
      <p lang="ja" className={base}>
        {text}
      </p>
    )
  }

  return (
    <p lang="ja" className={base}>
      {segments.map((seg, i) => {
        const content = seg.reading ? (
          <ruby>
            {seg.text}
            <rp>(</rp>
            <rt>{seg.reading}</rt>
            <rp>)</rp>
          </ruby>
        ) : (
          seg.text
        )
        return seg.difficult ? (
          <mark
            key={i}
            className="rounded-sm bg-accent/60 text-inherit underline decoration-primary/60 decoration-2 underline-offset-[6px]"
          >
            {content}
          </mark>
        ) : (
          <span key={i}>{content}</span>
        )
      })}
    </p>
  )
}
