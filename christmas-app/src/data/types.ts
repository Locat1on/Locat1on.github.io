export interface SiteConfig {
  title: string
  subtitle: string
  commemorativeDate: string
  passphrases: string[]
  letterParagraphs: string[]
  handwrittenTargets: string[]
  compatibilityNotice: string
}

export interface TimelineNode {
  id: string
  indexLabel: string
  date: string
  title: string
  summary: string
  imagePath?: string
}

export interface MemoryQaItem {
  id: string
  question: string
  answer: string
  keywords: string[]
  synonyms: string[]
}

export interface MemoriesData {
  fallbackReply: string
  presetQuestions: string[]
  items: MemoryQaItem[]
}

export interface WishItem {
  id: string
  category: string
  title: string
  completed: boolean
}

export interface WishesData {
  targetDate: string
  targetLabel: string
  items: WishItem[]
}

export interface AudioPreferences {
  enabled: boolean
  musicBoxVolume: number
  snowWindVolume: number
  fireplaceVolume: number
}

export type WishCompletionMap = Record<string, boolean>

export interface MemoryMatchResult {
  item: MemoryQaItem | null
  answer: string
  score: number
}
