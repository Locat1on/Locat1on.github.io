import siteConfigJson from '@/data/siteConfig.json'
import fortunesJson from '@/data/fortunes.json'
import type {
  AudioPreferences,
  FortuneItem,
  HungWish,
  ProgressState,
  SiteConfig,
} from '@/data/types'

export const STORAGE_PREFIX = 'christmas:'
export const STORAGE_KEYS = {
  audio: `${STORAGE_PREFIX}audio`,
  melody: `${STORAGE_PREFIX}melody`,
  treeWishes: `${STORAGE_PREFIX}treeWishes`,
  progress: `${STORAGE_PREFIX}progress`,
} as const

export const MAX_TREE_WISHES = 10

export const DEFAULT_AUDIO_PREFERENCES: AudioPreferences = {
  enabled: true,
  musicBoxVolume: 0.65,
  snowWindVolume: 0.35,
  fireplaceVolume: 0.15,
}

let memoryProgress: ProgressState = { lit: false, giftOpened: false }
let memoryWishes: HungWish[] = []
let storageWritable: boolean | null = null

export function isStorageAvailable(): boolean {
  if (storageWritable !== null) return storageWritable
  try {
    const probe = `${STORAGE_PREFIX}probe`
    window.localStorage.setItem(probe, '1')
    window.localStorage.removeItem(probe)
    storageWritable = true
  } catch {
    storageWritable = false
  }
  return storageWritable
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
    // Keep session-only melody selection when storage is unavailable.
  }
}

export function loadHungWishes(): HungWish[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.treeWishes)
    if (!raw) return [...memoryWishes]
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return [...memoryWishes]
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
    return [...memoryWishes]
  }
}

export function saveHungWishes(wishes: HungWish[]): boolean {
  memoryWishes = wishes.slice(0, MAX_TREE_WISHES)
  try {
    window.localStorage.setItem(STORAGE_KEYS.treeWishes, JSON.stringify(wishes))
    return true
  } catch {
    return false
  }
}

export function loadProgress(): ProgressState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.progress)
    if (!raw) return { ...memoryProgress }
    const parsed: unknown = JSON.parse(raw)
    if (typeof parsed !== 'object' || parsed === null) return { ...memoryProgress }
    const p = parsed as Partial<ProgressState>
    return {
      lit: p.lit === true,
      giftOpened: p.giftOpened === true && p.lit === true,
    }
  } catch {
    return { ...memoryProgress }
  }
}

export function saveProgress(progress: ProgressState): void {
  memoryProgress = { ...progress }
  try {
    window.localStorage.setItem(STORAGE_KEYS.progress, JSON.stringify(progress))
  } catch {
    // Session memory keeps progress within the current page lifetime.
  }
}

function clampVolume(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value)
    ? Math.min(1, Math.max(0, value))
    : fallback
}

export function loadAudioPreferences(): AudioPreferences {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.audio)
    if (!raw) return { ...DEFAULT_AUDIO_PREFERENCES }
    const saved: Partial<AudioPreferences> = JSON.parse(raw)
    return {
      enabled:
        typeof saved.enabled === 'boolean'
          ? saved.enabled
          : DEFAULT_AUDIO_PREFERENCES.enabled,
      musicBoxVolume: clampVolume(
        saved.musicBoxVolume,
        DEFAULT_AUDIO_PREFERENCES.musicBoxVolume,
      ),
      snowWindVolume: clampVolume(
        saved.snowWindVolume,
        DEFAULT_AUDIO_PREFERENCES.snowWindVolume,
      ),
      fireplaceVolume: clampVolume(
        saved.fireplaceVolume,
        DEFAULT_AUDIO_PREFERENCES.fireplaceVolume,
      ),
    }
  } catch {
    return { ...DEFAULT_AUDIO_PREFERENCES }
  }
}

export function saveAudioPreferences(prefs: AudioPreferences): void {
  try {
    window.localStorage.setItem(STORAGE_KEYS.audio, JSON.stringify(prefs))
  } catch {
    // Preferences remain session-only if storage is unavailable.
  }
}
