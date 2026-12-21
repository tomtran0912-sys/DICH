const TERMINALS = new Set(['。', '！', '？', '!', '?'])
const CLOSERS = new Set(['」', '』', '）', ')', '】', '〉', '》', '"', '”'])

export function splitJapaneseSentences(text: string): string[] {
  const result: string[] = []
  let buffer = ''
  const chars = Array.from(text)

  const flush = () => {
    const trimmed = buffer.trim()
    if (trimmed) result.push(trimmed)
    buffer = ''
  }

  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i]
    if (ch === '\n' || ch === '\r') {
      flush()
      continue
    }
    buffer += ch
    if (TERMINALS.has(ch)) {
      while (i + 1 < chars.length && (TERMINALS.has(chars[i + 1]) || CLOSERS.has(chars[i + 1]))) {
        buffer += chars[++i]
      }
      flush()
    }
  }
  flush()
  return result
}

export function makeTitle(text: string) {
  const first = text.trim().split(/\n/)[0] ?? ''
  const chars = Array.from(first)
  return chars.length > 24 ? chars.slice(0, 24).join('') + '…' : first || 'Bài đọc không tên'
}
