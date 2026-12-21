'use client'

import { useState } from 'react'
import { Eye, EyeOff, KeyRound } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  CUSTOM_MODEL_VALUE,
  DEFAULT_GEMINI_MODEL,
  GEMINI_MODELS,
  isPresetModel,
  resolveModel,
  type Settings,
} from '@/lib/types'

type SettingsDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  settings: Settings
  onSave: (settings: Settings) => void
}

export function SettingsDialog({ open, onOpenChange, settings, onSave }: SettingsDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        {open && (
          <SettingsForm
            settings={settings}
            onSave={(next) => {
              onSave(next)
              onOpenChange(false)
            }}
            onCancel={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}

function SettingsForm({
  settings,
  onSave,
  onCancel,
}: {
  settings: Settings
  onSave: (s: Settings) => void
  onCancel: () => void
}) {
  const initialModel = resolveModel(settings.model)
  const [apiKey, setApiKey] = useState(settings.apiKey)
  const [choice, setChoice] = useState(
    isPresetModel(initialModel) ? initialModel : CUSTOM_MODEL_VALUE,
  )
  const [customModel, setCustomModel] = useState(isPresetModel(initialModel) ? '' : initialModel)
  const [reveal, setReveal] = useState(false)
  const isCustom = choice === CUSTOM_MODEL_VALUE

  return (
    <form
      className="flex flex-col gap-5"
      onSubmit={(e) => {
        e.preventDefault()
        const model = isCustom ? resolveModel(customModel) : choice
        onSave({ apiKey: apiKey.trim(), model })
      }}
    >
      <DialogHeader>
        <DialogTitle className="flex items-center gap-2">
          <KeyRound className="size-4 text-primary" aria-hidden="true" />
          Cài đặt Gemini
        </DialogTitle>
        <DialogDescription className="leading-relaxed">
          API Key chỉ được lưu trong trình duyệt này (localStorage) và gửi trực tiếp tới Google.
          Lấy khóa tại{' '}
          <a
            href="https://aistudio.google.com/apikey"
            target="_blank"
            rel="noreferrer"
            className="text-primary underline underline-offset-2"
          >
            Google AI Studio
          </a>
          .
        </DialogDescription>
      </DialogHeader>

      <div className="flex flex-col gap-2">
        <Label htmlFor="api-key">Gemini API Key</Label>
        <div className="flex gap-2">
          <Input
            id="api-key"
            type={reveal ? 'text' : 'password'}
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="AIza..."
            autoComplete="off"
            spellCheck={false}
            className="font-mono"
          />
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={() => setReveal((r) => !r)}
            aria-label={reveal ? 'Ẩn API Key' : 'Hiện API Key'}
          >
            {reveal ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
          </Button>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <Label id="model-label">Model</Label>
        <Select
          items={GEMINI_MODELS}
          value={choice}
          onValueChange={(v) => v && setChoice(v as string)}
        >
          <SelectTrigger className="w-full" aria-labelledby="model-label">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {GEMINI_MODELS.map((m) => (
              <SelectItem key={m.value} value={m.value}>
                {m.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {isCustom && (
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="custom-model" className="sr-only">
              Tên model tùy chỉnh
            </Label>
            <Input
              id="custom-model"
              value={customModel}
              onChange={(e) => setCustomModel(e.target.value)}
              placeholder={DEFAULT_GEMINI_MODEL}
              autoComplete="off"
              spellCheck={false}
              required
              className="font-mono"
              aria-describedby="custom-model-hint"
            />
            <p id="custom-model-hint" className="text-xs leading-relaxed text-muted-foreground">
              Nhập đúng ID model của Gemini API, ví dụ <code className="font-mono">gemini-3.5-flash</code>.
            </p>
          </div>
        )}
      </div>

      <DialogFooter>
        <Button type="button" variant="ghost" onClick={onCancel}>
          Hủy
        </Button>
        <Button type="submit">Lưu cài đặt</Button>
      </DialogFooter>
    </form>
  )
}
