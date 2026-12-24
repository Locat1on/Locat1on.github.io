import siteConfigJson from '@/data/siteConfig.json'
import timelineJson from '@/data/timeline.json'
import memoriesJson from '@/data/memories.json'
import wishesJson from '@/data/wishes.json'
import type {
  AudioPreferences,
  MemoriesData,
  SiteConfig,
  TimelineNode,
  WishCompletionMap,
  WishesData,
} from '@/data/types'

export const STORAGE_PREFIX = 'christmas:'
export const STORAGE_KEYS = {
  wishes: `${STORAGE_PREFIX}wishes`,
  audio: `${STORAGE_PREFIX}audio`,
} as const

export const DEFAULT_AUDIO_PREFERENCES: AudioPreferences = {
  enabled: false,
  musicBoxVolume: 0.6,
  snowWindVolume: 0.3,
  fireplaceVolume: 0.25,
}

export async function getSiteConfig(): Promise<SiteConfig> {
  return structuredClone(siteConfigJson)
}

export async function getTimeline(): Promise<TimelineNode[]> {
  return structuredClone(timelineJson)
}

export async function getMemories(): Promise<MemoriesData> {
  return structuredClone(memoriesJson)
}

export async function getWishes(): Promise<WishesData> {
  return structuredClone(wishesJson)
}

function clampVolume(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : fallback
}

export function loadWishCompletionMap(): WishCompletionMap {
  const defaults: WishCompletionMap = Object.fromEntries(
    wishesJson.items.map((item) => [item.id, item.completed]),
  )
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.wishes)
    if (!raw) return defaults
    const saved: unknown = JSON.parse(raw)
    if (!saved || typeof saved !== 'object' || Array.isArray(saved)) return defaults
    const result = { ...defaults }
    for (const item of wishesJson.items) {
      const value = (saved as Record<string, unknown>)[item.id]
      if (typeof value === 'boolean') result[item.id] = value
    }
    return result
  } catch {
    return defaults
  }
}

export function saveWishCompletionMap(map: WishCompletionMap): void {
  try {
    window.localStorage.setItem(STORAGE_KEYS.wishes, JSON.stringify(map))
  } catch {
    // Storage unavailable (private mode or embedded browser quota): keep in-memory state only.
  }
}

export function setWishCompleted(id: string, completed: boolean): WishCompletionMap {
  const next = { ...loadWishCompletionMap(), [id]: completed }
  saveWishCompletionMap(next)
  return next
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
