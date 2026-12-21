import { Lightbulb, Network } from 'lucide-react'
import type { KeywordResult, StructureResult } from '@/lib/types'

export function StructurePanel({ data }: { data: StructureResult }) {
  return (
    <section
      aria-label="Phân tích cấu trúc"
      className="flex flex-col gap-3 rounded-lg bg-muted p-4 text-sm"
    >
      <h4 className="flex items-center gap-2 font-semibold text-primary">
        <Network className="size-4" aria-hidden="true" />
        Phân tích cấu trúc
      </h4>
      <p className="leading-relaxed">{data.summary}</p>
      {data.components.length > 0 && (
        <dl className="flex flex-col gap-2">
          {data.components.map((c, i) => (
            <div key={i} className="flex flex-col gap-0.5 sm:flex-row sm:gap-3">
              <dt className="shrink-0 text-xs font-medium uppercase tracking-wide text-muted-foreground sm:w-32 sm:pt-1">
                {c.role}
              </dt>
              <dd className="flex flex-col gap-0.5">
                <span lang="ja" className="font-jp text-base">
                  {c.text}
                </span>
                <span className="leading-relaxed text-muted-foreground">{c.note}</span>
              </dd>
            </div>
          ))}
        </dl>
      )}
      {data.grammarPoints.length > 0 && (
        <ul className="flex flex-col gap-2 border-t pt-3">
          {data.grammarPoints.map((g, i) => (
            <li key={i} className="leading-relaxed">
              <span lang="ja" className="mr-2 rounded bg-card px-1.5 py-0.5 font-jp font-medium">
                {g.pattern}
              </span>
              {g.explanation}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export function KeywordPanel({ data }: { data: KeywordResult }) {
  return (
    <section aria-label="Gợi ý từ khóa" className="flex flex-col gap-3 rounded-lg bg-muted p-4 text-sm">
      <h4 className="flex items-center gap-2 font-semibold text-primary">
        <Lightbulb className="size-4" aria-hidden="true" />
        Gợi ý từ khóa
      </h4>
      <ul className="flex flex-col gap-3">
        {data.keywords.map((k, i) => (
          <li key={i} className="flex flex-col gap-1">
            <div className="flex flex-wrap items-baseline gap-x-2">
              <span lang="ja" className="font-jp text-lg font-medium">
                {k.word}
              </span>
              <span lang="ja" className="font-jp text-muted-foreground">
                {k.reading}
              </span>
              <span className="font-medium">— {k.meaning}</span>
            </div>
            {k.note && <p className="leading-relaxed text-muted-foreground">{k.note}</p>}
          </li>
        ))}
      </ul>
    </section>
  )
}
