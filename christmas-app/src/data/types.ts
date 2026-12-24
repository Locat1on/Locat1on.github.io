export interface SiteConfig {
  title: string
  subtitle: string
  commemorativeDate: string
  passphrases: string[]
  letterParagraphs: string[]
  handwrittenTargets: string[]
  compatibilityNotice: string
}

export interface FortuneItem {
  id: string
  text: string
  source: string
}

export interface HungWish {
  id: string
  text: string
  colorIndex: number
  createdAt: number
}

export interface AudioPreferences {
  enabled: boolean
  musicBoxVolume: number
  snowWindVolume: number
  fireplaceVolume: number
}
