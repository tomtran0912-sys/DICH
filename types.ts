export type TextStyle = 'academic' | 'journalism' | 'literature' | 'conversation'

export const TEXT_STYLES: { value: TextStyle; label: string }[] = [
  { value: 'academic', label: 'Học thuật / Triết học' },
  { value: 'journalism', label: 'Báo chí' },
  { value: 'literature', label: 'Văn học' },
  { value: 'conversation', label: 'Hội thoại đời thường' },
]

export function styleLabel(style: TextStyle) {
  return TEXT_STYLES.find((s) => s.value === style)?.label ?? style
}

export type ErrorCategory = 'vocab' | 'grammar' | 'expression'

export const ERROR_CATEGORIES: { value: ErrorCategory; label: string }[] = [
  { value: 'vocab', label: 'Từ vựng / Sắc thái' },
  { value: 'grammar', label: 'Ngữ pháp / Cấu trúc' },
  { value: 'expression', label: 'Diễn đạt / Dịch cứng' },
]

export function categoryLabel(category: ErrorCategory) {
  return ERROR_CATEGORIES.find((c) => c.value === category)?.label ?? category
}

export type FuriganaSegment = {
  text: string
  reading?: string
  difficult?: boolean
}

export type StructureResult = {
  summary: string
  components: { role: string; text: string; note: string }[]
  grammarPoints: { pattern: string; explanation: string }[]
}

export type KeywordResult = {
  keywords: { word: string; reading: string; meaning: string; note: string }[]
}

export type GradeError = {
  id: string
  category: ErrorCategory
  excerpt: string
  issue: string
  fix: string
  grammarTag: string
}

export type GradeResult = {
  score: number
  overall: string
  errors: GradeError[]
  literal: string
  natural: string
  gradedTranslation: string
  gradedAt: number
}

export type Sentence = {
  id: string
  jp: string
  translation: string
  furigana?: FuriganaSegment[]
  structure?: StructureResult
  keywords?: KeywordResult
  feedback?: GradeResult
}

export type Session = {
  id: string
  title: string
  style: TextStyle
  sourceText: string
  createdAt: number
  updatedAt: number
  sentences: Sentence[]
}

export type Mistake = {
  id: string
  category: ErrorCategory
  excerpt: string
  issue: string
  fix: string
  grammarTag: string
  sentence: string
  translation: string
  style: TextStyle
  sessionId: string
  createdAt: number
}

export type VocabEntry = {
  id: string
  word: string
  reading: string
  meaning: string
  note: string
  sentence: string
  style: TextStyle
  sessionId: string
  createdAt: number
}

export type VocabLookup = Pick<VocabEntry, 'reading' | 'meaning' | 'note'>

export type Settings = {
  apiKey: string
  model: string
}

export const DEFAULT_GEMINI_MODEL = 'gemini-3.5-flash-lite'

export const CUSTOM_MODEL_VALUE = '__custom__'

export const GEMINI_MODELS = [
  { value: DEFAULT_GEMINI_MODEL, label: 'Gemini 3.5 Flash-Lite (mặc định)' },
  { value: CUSTOM_MODEL_VALUE, label: 'Tùy chỉnh (tự nhập tên model)…' },
]

const RETIRED_MODELS = new Set(['gemini-2.5-flash', 'gemini-2.5-flash-lite', 'gemini-2.5-pro'])

export function resolveModel(model: string | undefined | null): string {
  const trimmed = model?.trim()
  if (!trimmed || RETIRED_MODELS.has(trimmed)) return DEFAULT_GEMINI_MODEL
  return trimmed
}

export function isPresetModel(model: string): boolean {
  return GEMINI_MODELS.some((m) => m.value === model && m.value !== CUSTOM_MODEL_VALUE)
}
