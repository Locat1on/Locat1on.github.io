import { useCallback, useEffect, useState } from 'react'
import type {
  AudioPreferences,
  FortuneItem,
  HungWish,
  SiteConfig,
} from '@/data/types'
import {
  MAX_TREE_WISHES,
  getFortunes,
  getSiteConfig,
  loadHungWishes,
  saveHungWishes,
} from '@/services/dataService'
import { audioManager } from '@/audio/audioManager'
import { IntroScreen } from '@/components/IntroScreen'
import { RitualScreen } from '@/components/RitualScreen'
import { HubScreen } from '@/components/HubScreen'
import type { DrawerKey } from '@/components/HubScreen'
import { MusicDrawer } from '@/components/drawers/MusicDrawer'
import { FortuneDrawer } from '@/components/drawers/FortuneDrawer'
import { WishTreeDrawer, wishOrnamentColor } from '@/components/drawers/WishTreeDrawer'
import { SoundDrawer } from '@/components/drawers/SoundDrawer'

type Act = 'intro' | 'ritual' | 'hub'

interface PageData {
  siteConfig: SiteConfig
  fortunes: FortuneItem[]
}

export function App() {
  const [act, setAct] = useState<Act>('intro')
  const [data, setData] = useState<PageData | null>(null)
  const [activeDrawer, setActiveDrawer] = useState<DrawerKey | null>(null)
  const [audioPrefs, setAudioPrefs] = useState<AudioPreferences>(() =>
    audioManager.getPreferences(),
  )
  const [treeWishes, setTreeWishes] = useState<HungWish[]>(() => loadHungWishes())

  useEffect(() => {
    let cancelled = false
    void Promise.all([getSiteConfig(), getFortunes()]).then(
      ([siteConfig, fortunes]) => {
        if (!cancelled) setData({ siteConfig, fortunes })
      },
    )
    const unsubscribe = audioManager.subscribe(setAudioPrefs)
    return () => {
      cancelled = true
      unsubscribe()
    }
  }, [])

  const handleIntroOpen = () => {
    audioManager.unlock()
    setAct('ritual')
  }

  const closeDrawer = useCallback((open: boolean) => {
    if (!open) setActiveDrawer(null)
  }, [])

  const handleAddWish = useCallback((text: string) => {
    const trimmed = text.trim().slice(0, 14)
    if (!trimmed) return
    setTreeWishes((prev) => {
      if (prev.length >= MAX_TREE_WISHES) return prev
      const next: HungWish[] = [
        ...prev,
        {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          text: trimmed,
          colorIndex: prev.length,
          createdAt: Date.now(),
        },
      ]
      saveHungWishes(next)
      return next
    })
  }, [])

  const handleRemoveWish = useCallback((id: string) => {
    setTreeWishes((prev) => {
      const next = prev.filter((wish) => wish.id !== id)
      saveHungWishes(next)
      return next
    })
  }, [])

  if (!data) {
    return <main className="min-h-dvh bg-paper" aria-busy="true" />
  }

  const { siteConfig, fortunes } = data

  return (
    <main className="min-h-dvh bg-paper text-ink">
      <div key={act} className="animate-act-enter">
        {act === 'intro' ? (
          <IntroScreen config={siteConfig} onOpen={handleIntroOpen} />
        ) : act === 'ritual' ? (
          <RitualScreen
            config={siteConfig}
            onEnterHub={() => setAct('hub')}
          />
        ) : (
          <HubScreen
            config={siteConfig}
            activeDrawer={activeDrawer}
            onOpenDrawer={(key) => setActiveDrawer(key)}
            wishColors={treeWishes.map((wish) => wishOrnamentColor(wish.colorIndex))}
          />
        )}
      </div>

      {act === 'hub' ? (
        <>
          <MusicDrawer
            open={activeDrawer === 'music'}
            onOpenChange={closeDrawer}
            preferences={audioPrefs}
          />
          <FortuneDrawer
            open={activeDrawer === 'fortune'}
            onOpenChange={closeDrawer}
            fortunes={fortunes}
          />
          <WishTreeDrawer
            open={activeDrawer === 'wishes'}
            onOpenChange={closeDrawer}
            wishes={treeWishes}
            onAdd={handleAddWish}
            onRemove={handleRemoveWish}
          />
          <SoundDrawer
            open={activeDrawer === 'sound'}
            onOpenChange={closeDrawer}
            preferences={audioPrefs}
          />
        </>
      ) : null}
    </main>
  )
}
