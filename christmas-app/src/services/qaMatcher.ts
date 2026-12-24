import type { MemoriesData, MemoryMatchResult } from '@/data/types'

const MIN_SCORE = 3
const KEYWORD_WEIGHT = 5
const SYNONYM_WEIGHT = 3

function normalize(text: string): string {
  return text.toLowerCase().replace(/[\s\p{P}\p{S}]+/gu, '')
}

export function matchMemoryAnswer(input: string, memories: MemoriesData): MemoryMatchResult {
  const query = normalize(input)
  if (!query) {
    return { item: null, answer: memories.fallbackReply, score: 0 }
  }

  let best: MemoryMatchResult = { item: null, answer: memories.fallbackReply, score: 0 }

  for (const item of memories.items) {
    const question = normalize(item.question)
    let score = 0

    if (question === query) score += 100
    else if (question.length >= 2 && (question.includes(query) || query.includes(question))) score += 15

    for (const keyword of item.keywords) {
      const kw = normalize(keyword)
      if (kw && query.includes(kw)) score += KEYWORD_WEIGHT
    }
    for (const synonym of item.synonyms) {
      const syn = normalize(synonym)
      if (syn && query.includes(syn)) score += SYNONYM_WEIGHT
    }

    if (score > best.score) best = { item, answer: item.answer, score }
  }

  if (best.score < MIN_SCORE) {
    return { item: null, answer: memories.fallbackReply, score: 0 }
  }
  return best
}
