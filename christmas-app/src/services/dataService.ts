import siteConfigJson from '@/data/siteConfig.json'
import fortunesJson from '@/data/fortunes.json'
import type {
  AudioPreferences,
  FortuneItem,
  HungWish,
  SiteConfig,
} from '@/data/types'

export const STORAGE_PREFIX = 'christmas:'
export const STORAGE_KEYS = {
  audio: `${STORAGE_PREFIX}audio`,
  melody: `${STORAGE_PREFIX}melody`,
  treeWishes: `${STORAGE_PREFIX}treeWishes`,
} as const

export const MAX_TREE_WISHES = 10

export const DEFAULT_AUDIO_PREFERENCES: AudioPreferences = {
  enabled: false,
  musicBoxVolume: 0.6,
  snowWindVolume: 0.3,
  fireplaceVolume: 0.25,
}

export async function getSiteConfig(): Promise<SiteConfig> {
  return structuredClone(siteConfigJson)
}

export async function getFortunes(): Promise<FortuneItem[]> {
  return structuredClone(fortunesJson)
}

export function loadMelodyId(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_KEYS.melody)
  } catch {
    return null
  }
}

export function saveMelodyId(id: string): void {
  try {
    window.localStorage.setItem(STORAGE_KEYS.melody, id)
  } catch {
    // Storage unavailable: keep session-only melody selection.
  }
}

export function loadHungWishes(): HungWish[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.treeWishes)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed
      .filter(
        (item): item is HungWish =>
          typeof item === 'object' &&
          item !== null &&
          typeof (item as HungWish).id === 'string' &&
          typeof (item as HungWish).text === 'string',
      )
      .slice(0, MAX_TREE_WISHES)
  } catch {
    return []
  }
}

export function saveHungWishes(wishes: HungWish[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEYS.treeWishes, JSON.stringify(wishes))
  } catch {
    // Storage unavailable: wishes stay in-memory for this session.
  }
}

function clampVolume(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : fallback
}

export function loadAudioPreferences(): AudioPreferences {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.audio)
    if (!raw) return { ...DEFAULT_AUDIO_PREFERENCES }
    const saved: Partial<AudioPreferences> = JSON.parse(raw)
    return {
      enabled: typeof saved.enabled === 'boolean' ? saved.enabled : DEFAULT_AUDIO_PREFERENCES.enabled,
      musicBoxVolume: clampVolume(saved.musicBoxVolume, DEFAULT_AUDIO_PREFERENCES.musicBoxVolume),
      snowWindVolume: clampVolume(saved.snowWindVolume, DEFAULT_AUDIO_PREFERENCES.snowWindVolume),
      fireplaceVolume: clampVolume(saved.fireplaceVolume, DEFAULT_AUDIO_PREFERENCES.fireplaceVolume),
    }
  } catch {
    return { ...DEFAULT_AUDIO_PREFERENCES }
  }
}

export function saveAudioPreferences(prefs: AudioPreferences): void {
  try {
    window.localStorage.setItem(STORAGE_KEYS.audio, JSON.stringify(prefs))
  } catch {
    // Storage unavailable: preferences stay session-only.
  }
}
