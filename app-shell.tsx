'use client'

import { useEffect, useMemo, useState } from 'react'
import { useLocalStore } from '@/lib/local-store'
import {
  currentSessionStore,
  mistakesStore,
  sessionsStore,
  settingsStore,
  themeStore,
  vocabStore,
} from '@/lib/stores'
import { VocabNotebook } from './vocab-notebook'
import { Header, type TabKey } from './header'
import { SettingsDialog } from './settings-dialog'
import { Workspace } from './workspace'
import { LibraryView } from './library-view'
import { MistakeNotebook } from './mistake-notebook'

export function AppShell() {
  const [tab, setTab] = useState<TabKey>('workspace')
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [settings, setSettings] = useLocalStore(settingsStore)
  const [sessions] = useLocalStore(sessionsStore)
  const [currentId, setCurrentId] = useLocalStore(currentSessionStore)
  const [mistakes] = useLocalStore(mistakesStore)
  const [theme, setTheme] = useLocalStore(themeStore)
  const [vocab] = useLocalStore(vocabStore)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
  }, [theme])

  const session = sessions.find((s) => s.id === currentId) ?? null
  const savedMistakeIds = useMemo(() => new Set(mistakes.map((m) => m.id)), [mistakes])
  const openSettings = () => setSettingsOpen(true)

  return (
    <div className="flex min-h-dvh flex-col">
      <Header
        tab={tab}
        onTabChange={setTab}
        onOpenSettings={openSettings}
        theme={theme}
        onToggleTheme={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
        hasApiKey={!!settings.apiKey}
        mistakeCount={mistakes.length}
        vocabCount={vocab.length}
      />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 md:py-10">
        {tab === 'workspace' && (
          <Workspace
            key={session?.id ?? 'empty'}
            session={session}
            settings={settings}
            savedMistakeIds={savedMistakeIds}
            onOpenSettings={openSettings}
          />
        )}
        {tab === 'library' && (
          <LibraryView
            sessions={sessions}
            currentId={currentId}
            onOpen={(id) => {
              setCurrentId(id)
              setTab('workspace')
            }}
          />
        )}
        {tab === 'vocab' && (
          <VocabNotebook vocab={vocab} settings={settings} onOpenSettings={openSettings} />
        )}
        {tab === 'mistakes' && <MistakeNotebook mistakes={mistakes} sessions={sessions} />}
      </main>

      <SettingsDialog
        open={settingsOpen}
        onOpenChange={setSettingsOpen}
        settings={settings}
        onSave={setSettings}
      />
    </div>
  )
}
