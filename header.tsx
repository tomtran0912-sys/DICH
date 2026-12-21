'use client'

import { BookA, BookMarked, Languages, Moon, NotebookPen, Settings, Sun } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export type TabKey = 'workspace' | 'library' | 'vocab' | 'mistakes'

const TABS: { key: TabKey; label: string; icon: typeof Languages }[] = [
  { key: 'workspace', label: 'Không gian dịch', icon: Languages },
  { key: 'library', label: 'Thư viện đã lưu', icon: BookMarked },
  { key: 'vocab', label: 'Sổ từ vựng', icon: BookA },
  { key: 'mistakes', label: 'Sổ tay lỗi sai', icon: NotebookPen },
]

type HeaderProps = {
  tab: TabKey
  onTabChange: (tab: TabKey) => void
  onOpenSettings: () => void
  theme: 'light' | 'dark'
  onToggleTheme: () => void
  hasApiKey: boolean
  mistakeCount: number
  vocabCount: number
}

export function Header({
  tab,
  onTabChange,
  onOpenSettings,
  theme,
  onToggleTheme,
  hasApiKey,
  mistakeCount,
  vocabCount,
}: HeaderProps) {
  const counts: Partial<Record<TabKey, number>> = { mistakes: mistakeCount, vocab: vocabCount }
  return (
    <header className="sticky top-0 z-30 border-b bg-background/90 backdrop-blur">
      <div className="mx-auto flex max-w-5xl flex-col gap-3 px-4 pt-4 md:flex-row md:items-center md:justify-between md:gap-6 md:py-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="flex size-9 items-center justify-center rounded-md border-2 border-primary font-jp text-lg font-bold text-primary"
            >
              読
            </span>
            <div className="flex flex-col">
              <span className="text-base font-semibold leading-tight">Nuốt trọn tiếng Nhật</span>
              <span className="text-xs leading-tight text-muted-foreground">
                Luyện đọc &amp; Dịch Nhật-Việt
              </span>
            </div>
          </div>
          <div className="flex items-center gap-1 md:hidden">
            <ThemeAndSettings
              theme={theme}
              onToggleTheme={onToggleTheme}
              onOpenSettings={onOpenSettings}
              hasApiKey={hasApiKey}
            />
          </div>
        </div>

        <nav aria-label="Chuyển màn hình" className="-mx-4 overflow-x-auto px-4 md:mx-0 md:px-0">
          <ul className="flex gap-1">
            {TABS.map(({ key, label, icon: Icon }) => {
              const active = tab === key
              return (
                <li key={key}>
                  <button
                    type="button"
                    onClick={() => onTabChange(key)}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'flex items-center gap-2 whitespace-nowrap border-b-2 px-3 py-2.5 text-sm font-medium transition-colors md:rounded-md md:border-b-0 md:py-2',
                      active
                        ? 'border-primary text-primary md:bg-primary/10'
                        : 'border-transparent text-muted-foreground hover:text-foreground',
                    )}
                  >
                    <Icon className="size-4" aria-hidden="true" />
                    {label}
                    {!!counts[key] && (
                      <span className="rounded-full bg-accent px-1.5 text-xs text-accent-foreground">
                        {counts[key]}
                      </span>
                    )}
                  </button>
                </li>
              )
            })}
          </ul>
        </nav>

        <div className="hidden items-center gap-1 md:flex">
          <ThemeAndSettings
            theme={theme}
            onToggleTheme={onToggleTheme}
            onOpenSettings={onOpenSettings}
            hasApiKey={hasApiKey}
          />
        </div>
      </div>
    </header>
  )
}

function ThemeAndSettings({
  theme,
  onToggleTheme,
  onOpenSettings,
  hasApiKey,
}: Pick<HeaderProps, 'theme' | 'onToggleTheme' | 'onOpenSettings' | 'hasApiKey'>) {
  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        onClick={onToggleTheme}
        aria-label={theme === 'dark' ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}
      >
        {theme === 'dark' ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
      </Button>
      <Button variant="outline" size="sm" onClick={onOpenSettings} className="relative gap-1.5">
        <Settings aria-hidden="true" />
        Cài đặt
        {!hasApiKey && (
          <span className="absolute -top-1 -right-1 size-2.5 rounded-full bg-primary">
            <span className="sr-only">Chưa nhập API Key</span>
          </span>
        )}
      </Button>
    </>
  )
}
