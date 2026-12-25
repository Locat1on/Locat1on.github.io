export type ShowStage =
  | 'gift'
  | 'unwrapping'
  | 'unlit'
  | 'lighting'
  | 'explore'
  | 'doubleStar'

export interface SiteConfig {
  title: string
  giftTagTitle: string
  nickname: string
  commemorativeDate: string
  mainBlessing: string
  doubleStarLine: string
  voiceUrl: string
  passphrases: string[]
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

export interface ProgressState {
  lit: boolean
  giftOpened: boolean
}
