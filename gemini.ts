import { uid } from './local-store'
import {
  resolveModel,
  styleLabel,
  type ErrorCategory,
  type FuriganaSegment,
  type GradeResult,
  type KeywordResult,
  type Settings,
  type StructureResult,
  type TextStyle,
  type VocabLookup,
} from './types'

export class MissingApiKeyError extends Error {
  constructor() {
    super('Chưa có Gemini API Key. Hãy mở Cài đặt để nhập khóa.')
  }
}

type Schema = Record<string, unknown>

const S = (description?: string): Schema => ({ type: 'STRING', ...(description && { description }) })

async function callGemini<T>(
  settings: Settings,
  system: string,
  prompt: string,
  schema: Schema,
): Promise<T> {
  if (!settings.apiKey.trim()) throw new MissingApiKeyError()
  const model = resolveModel(settings.model)
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': settings.apiKey.trim(),
      },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: {
          responseMimeType: 'application/json',
          responseSchema: schema,
          temperature: 0.3,
        },
      }),
    },
  )

  if (!res.ok) {
    let message = `Gemini API lỗi (${res.status}).`
    try {
      const body = await res.json()
      if (body?.error?.message) message += ' ' + body.error.message
    } catch {}
    if (res.status === 400 || res.status === 403) {
      message += ' Kiểm tra lại API Key trong Cài đặt.'
    }
    throw new Error(message)
  }

  const data = await res.json()
  const text: string | undefined = data?.candidates?.[0]?.content?.parts
    ?.map((p: { text?: string }) => p.text ?? '')
    .join('')
  if (!text) throw new Error('Gemini không trả về nội dung. Hãy thử lại.')
  try {
    return JSON.parse(text) as T
  } catch {
    throw new Error('Không đọc được phản hồi JSON từ Gemini. Hãy thử lại.')
  }
}

const TUTOR =
  'Bạn là giảng viên dịch thuật Nhật - Việt giàu kinh nghiệm, giải thích ngắn gọn, chính xác, bằng tiếng Việt. Khi trích dẫn tiếng Nhật, giữ nguyên chữ gốc.'

export function analyzeStructure(settings: Settings, sentence: string, style: TextStyle) {
  return callGemini<StructureResult>(
    settings,
    TUTOR,
    `Văn phong: ${styleLabel(style)}.
Phân tích cấu trúc câu tiếng Nhật sau. Tách các thành phần chính (chủ ngữ/chủ đề, vị ngữ, tân ngữ, mệnh đề phụ, bổ ngữ...) theo thứ tự xuất hiện, và liệt kê tối đa 3 mẫu ngữ pháp khó. KHÔNG đưa ra bản dịch hoàn chỉnh của cả câu.

Câu: ${sentence}`,
    {
      type: 'OBJECT',
      properties: {
        summary: S('Một câu tóm tắt khung cấu trúc, không dịch toàn câu'),
        components: {
          type: 'ARRAY',
          items: {
            type: 'OBJECT',
            properties: {
              role: S('Vai trò, vd: Chủ đề, Vị ngữ, Mệnh đề phụ bổ nghĩa'),
              text: S('Đoạn tiếng Nhật gốc'),
              note: S('Giải thích ngắn chức năng'),
            },
            required: ['role', 'text', 'note'],
          },
        },
        grammarPoints: {
          type: 'ARRAY',
          items: {
            type: 'OBJECT',
            properties: { pattern: S('Mẫu ngữ pháp'), explanation: S('Giải thích') },
            required: ['pattern', 'explanation'],
          },
        },
      },
      required: ['summary', 'components', 'grammarPoints'],
    },
  )
}

export function suggestKeywords(settings: Settings, sentence: string, style: TextStyle) {
  return callGemini<KeywordResult>(
    settings,
    TUTOR,
    `Văn phong: ${styleLabel(style)}.
Chỉ chọn 1-2 từ vựng hoặc thuật ngữ KHÓ NHẤT trong câu sau và giải nghĩa trong ngữ cảnh. Không dịch cả câu.

Câu: ${sentence}`,
    {
      type: 'OBJECT',
      properties: {
        keywords: {
          type: 'ARRAY',
          items: {
            type: 'OBJECT',
            properties: {
              word: S('Từ gốc'),
              reading: S('Cách đọc hiragana'),
              meaning: S('Nghĩa tiếng Việt trong ngữ cảnh'),
              note: S('Sắc thái / lưu ý khi dịch'),
            },
            required: ['word', 'reading', 'meaning', 'note'],
          },
        },
      },
      required: ['keywords'],
    },
  )
}

export function lookupWord(settings: Settings, word: string, sentence: string) {
  return callGemini<VocabLookup>(
    settings,
    TUTOR,
    `Giải nghĩa từ/cụm từ tiếng Nhật "${word}" theo đúng ngữ cảnh của câu bên dưới. Trả về cách đọc hiragana (cho cả cụm), nghĩa tiếng Việt ngắn gọn phù hợp ngữ cảnh, và một ghi chú ngắn (dạng từ điển, loại từ, sắc thái hoặc cách dùng).

Câu: ${sentence}`,
    {
      type: 'OBJECT',
      properties: {
        reading: S('Cách đọc bằng hiragana'),
        meaning: S('Nghĩa tiếng Việt theo ngữ cảnh'),
        note: S('Ghi chú ngắn: dạng từ điển, loại từ, sắc thái'),
      },
      required: ['reading', 'meaning', 'note'],
    },
  )
}

export async function getFurigana(settings: Settings, sentence: string) {
  const result = await callGemini<{ segments: FuriganaSegment[] }>(
    settings,
    'Bạn là công cụ thêm furigana chính xác cho tiếng Nhật.',
    `Chia câu sau thành các đoạn liên tiếp sao cho nối tất cả "text" lại sẽ khớp CHÍNH XÁC câu gốc (giữ nguyên dấu câu). Với đoạn có kanji, điền "reading" bằng hiragana chỉ cho phần kanji đó. Đánh dấu "difficult": true cho các từ khó (trình độ N2 trở lên hoặc thuật ngữ).

Câu: ${sentence}`,
    {
      type: 'OBJECT',
      properties: {
        segments: {
          type: 'ARRAY',
          items: {
            type: 'OBJECT',
            properties: {
              text: S(),
              reading: S('Hiragana, để trống nếu không có kanji'),
              difficult: { type: 'BOOLEAN' },
            },
            required: ['text'],
          },
        },
      },
      required: ['segments'],
    },
  )
  const joined = result.segments.map((s) => s.text).join('')
  if (joined !== sentence) {
    return [{ text: sentence }] as FuriganaSegment[]
  }
  return result.segments.map((s) => ({ ...s, reading: s.reading || undefined }))
}

export async function gradeTranslation(
  settings: Settings,
  input: {
    sentence: string
    previous?: string
    next?: string
    style: TextStyle
    translation: string
  },
): Promise<GradeResult> {
  const raw = await callGemini<Omit<GradeResult, 'gradedAt' | 'gradedTranslation' | 'errors'> & {
    errors: Omit<GradeResult['errors'][number], 'id'>[]
  }>(
    settings,
    `${TUTOR} Bạn chấm bài dịch nghiêm khắc nhưng mang tính xây dựng, dựa trên ngữ cảnh và văn phong.`,
    `Văn phong bài đọc: ${styleLabel(input.style)}
Câu trước (ngữ cảnh): ${input.previous ?? '(không có)'}
CÂU CẦN CHẤM: ${input.sentence}
Câu sau (ngữ cảnh): ${input.next ?? '(không có)'}

Bản dịch tiếng Việt của học viên: ${input.translation}

Yêu cầu:
- Chấm điểm thang 10 (cho phép số lẻ 0.5).
- Liệt kê từng lỗi, phân loại "vocab" (Từ vựng/Sắc thái), "grammar" (Ngữ pháp/Cấu trúc) hoặc "expression" (Diễn đạt/Dịch cứng). Mỗi lỗi gồm: excerpt (đoạn dịch chưa ổn, trích từ bản dịch), issue (vấn đề là gì), fix (cách sửa), grammarTag (mẫu ngữ pháp hoặc từ tiếng Nhật liên quan, ngắn gọn).
- Nếu bản dịch tốt, mảng lỗi có thể rỗng.
- Đưa ra bản dịch sát nghĩa (literal) và bản dịch tự nhiên (natural) phù hợp văn phong.`,
    {
      type: 'OBJECT',
      properties: {
        score: { type: 'NUMBER' },
        overall: S('Nhận xét chung 1-2 câu'),
        errors: {
          type: 'ARRAY',
          items: {
            type: 'OBJECT',
            properties: {
              category: { type: 'STRING', enum: ['vocab', 'grammar', 'expression'] },
              excerpt: S(),
              issue: S(),
              fix: S(),
              grammarTag: S(),
            },
            required: ['category', 'excerpt', 'issue', 'fix', 'grammarTag'],
          },
        },
        literal: S(),
        natural: S(),
      },
      required: ['score', 'overall', 'errors', 'literal', 'natural'],
    },
  )

  return {
    score: Math.max(0, Math.min(10, Number(raw.score) || 0)),
    overall: raw.overall,
    literal: raw.literal,
    natural: raw.natural,
    errors: (raw.errors ?? []).map((e) => ({
      ...e,
      category: (['vocab', 'grammar', 'expression'].includes(e.category)
        ? e.category
        : 'expression') as ErrorCategory,
      id: uid(),
    })),
    gradedTranslation: input.translation,
    gradedAt: Date.now(),
  }
}
