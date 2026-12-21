'use client'

import { createLocalStore } from './local-store'
import {
  DEFAULT_GEMINI_MODEL,
  type Mistake,
  type Session,
  type Settings,
  type VocabEntry,
} from './types'

export const SAMPLE_TEXT =
  '言葉は単なる伝達の道具ではない。それは私たちが世界をどのように見るかを形づくるものでもある。だからこそ、外国語を学ぶことは、新しい世界の見方を手に入れることなのだ。'

export const SAMPLE_SESSION: Session = {
  id: 'sample',
  title: 'Bài mẫu: 言葉と世界',
  style: 'academic',
  sourceText: SAMPLE_TEXT,
  createdAt: 0,
  updatedAt: 0,
  sentences: [
    {
      id: 'sample-1',
      jp: '言葉は単なる伝達の道具ではない。',
      translation: '',
      furigana: [
        { text: '言葉', reading: 'ことば' },
        { text: 'は' },
        { text: '単', reading: 'たん', difficult: true },
        { text: 'なる', difficult: true },
        { text: '伝達', reading: 'でんたつ', difficult: true },
        { text: 'の' },
        { text: '道具', reading: 'どうぐ' },
        { text: 'ではない。' },
      ],
    },
    {
      id: 'sample-2',
      jp: 'それは私たちが世界をどのように見るかを形づくるものでもある。',
      translation: '',
      furigana: [
        { text: 'それは' },
        { text: '私', reading: 'わたし' },
        { text: 'たちが' },
        { text: '世界', reading: 'せかい' },
        { text: 'をどのように' },
        { text: '見', reading: 'み' },
        { text: 'るかを' },
        { text: '形', reading: 'かたち', difficult: true },
        { text: 'づくる', difficult: true },
        { text: 'ものでもある。' },
      ],
    },
    {
      id: 'sample-3',
      jp: 'だからこそ、外国語を学ぶことは、新しい世界の見方を手に入れることなのだ。',
      translation: '',
      furigana: [
        { text: 'だからこそ、' },
        { text: '外国語', reading: 'がいこくご' },
        { text: 'を' },
        { text: '学', reading: 'まな' },
        { text: 'ぶことは、' },
        { text: '新', reading: 'あたら' },
        { text: 'しい' },
        { text: '世界', reading: 'せかい' },
        { text: 'の' },
        { text: '見方', reading: 'みかた', difficult: true },
        { text: 'を' },
        { text: '手', reading: 'て', difficult: true },
        { text: 'に', difficult: true },
        { text: '入', reading: 'い', difficult: true },
        { text: 'れる', difficult: true },
        { text: 'ことなのだ。' },
      ],
    },
  ],
}

export const settingsStore = createLocalStore<Settings>('yomulab:settings', {
  apiKey: '',
  model: DEFAULT_GEMINI_MODEL,
})

export const sessionsStore = createLocalStore<Session[]>('yomulab:sessions', [SAMPLE_SESSION])

export const currentSessionStore = createLocalStore<string | null>(
  'yomulab:current-session',
  SAMPLE_SESSION.id,
)

export const mistakesStore = createLocalStore<Mistake[]>('yomulab:mistakes', [])

export const vocabStore = createLocalStore<VocabEntry[]>('yomulab:vocab', [])

export const themeStore = createLocalStore<'light' | 'dark'>('yomulab:theme', 'light')
