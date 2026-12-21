'use client'

import { useRef, useState } from 'react'
import { FileUp, Scissors } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { TEXT_STYLES, type TextStyle } from '@/lib/types'
import { splitJapaneseSentences } from '@/lib/text'

type ImportPanelProps = {
  initialText: string
  onStart: (text: string, style: TextStyle) => void
}

export function ImportPanel({ initialText, onStart }: ImportPanelProps) {
  const [text, setText] = useState(initialText)
  const [style, setStyle] = useState<TextStyle>('academic')
  const [fileError, setFileError] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const count = splitJapaneseSentences(text).length

  async function handleFile(file: File) {
    setFileError(null)
    if (!/\.(txt|md)$/i.test(file.name)) {
      setFileError('Chỉ hỗ trợ file .txt hoặc .md')
      return
    }
    if (file.size > 500_000) {
      setFileError('File quá lớn (tối đa 500KB).')
      return
    }
    setText(await file.text())
  }

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault()
        if (count > 0) onStart(text, style)
      }}
    >
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <Label htmlFor="source-text">Văn bản tiếng Nhật</Label>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => fileRef.current?.click()}
          >
            <FileUp aria-hidden="true" />
            Tải file .txt / .md
          </Button>
          <input
            ref={fileRef}
            type="file"
            accept=".txt,.md,text/plain,text/markdown"
            className="sr-only"
            tabIndex={-1}
            aria-hidden="true"
            onChange={(e) => {
              const file = e.target.files?.[0]
              if (file) handleFile(file)
              e.target.value = ''
            }}
          />
        </div>
        <Textarea
          id="source-text"
          lang="ja"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="ここに日本語の文章を貼り付けてください…"
          rows={5}
          className="min-h-32 bg-background font-jp text-base leading-loose md:text-base"
        />
        {fileError && (
          <p role="alert" className="text-sm text-destructive">
            {fileError}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-2">
          <Label id="style-label">Văn phong bài đọc</Label>
          <Select
            items={TEXT_STYLES}
            value={style}
            onValueChange={(v) => v && setStyle(v as TextStyle)}
          >
            <SelectTrigger className="w-full sm:w-60" aria-labelledby="style-label">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {TEXT_STYLES.map((s) => (
                <SelectItem key={s.value} value={s.value}>
                  {s.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm text-muted-foreground" aria-live="polite">
            {count} câu
          </span>
          <Button type="submit" disabled={count === 0}>
            <Scissors aria-hidden="true" />
            Tách câu &amp; Bắt đầu dịch
          </Button>
        </div>
      </div>
    </form>
  )
}
