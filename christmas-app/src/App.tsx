import { useCallback, useEffect, useState } from 'react'
import type {
  AudioPreferences,
  MemoriesData,
  SiteConfig,
  TimelineNode,
  WishesData,
} from '@/data/types'
import {
  getMemories,
  getSiteConfig,
  getTimeline,
  getWishes,
} from '@/services/dataService'
import { audioManager } from '@/audio/audioManager'
import { IntroScreen } from '@/components/IntroScreen'
import { RitualScreen } from '@/components/RitualScreen'
import { HubScreen } from '@/components/HubScreen'
import type { DrawerKey } from '@/components/HubScreen'
import { TimelineDrawer } from '@/components/drawers/TimelineDrawer'
import { MemoryDrawer } from '@/components/drawers/MemoryDrawer'
import { WishesDrawer } from '@/components/drawers/WishesDrawer'
import { SoundDrawer } from '@/components/drawers/SoundDrawer'

type Act = 'intro' | 'ritual' | 'hub'

interface PageData {
  siteConfig: SiteConfig
  timeline: TimelineNode[]
  memories: MemoriesData
  wishes: WishesData
}

export function App() {
  const [act, setAct] = useState<Act>('intro')
  const [data, setData] = useState<PageData | null>(null)
  const [activeDrawer, setActiveDrawer] = useState<DrawerKey | null>(null)
  const [audioPrefs, setAudioPrefs] = useState<AudioPreferences>(() =>
    audioManager.getPreferences(),
  )

  useEffect(() => {
    let cancelled = false
    void Promise.all([
      getSiteConfig(),
      getTimeline(),
      getMemories(),
      getWishes(),
    ]).then(([siteConfig, timeline, memories, wishes]) => {
      if (!cancelled) setData({ siteConfig, timeline, memories, wishes })
    })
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

  if (!data) {
    return <main className="min-h-dvh bg-paper" aria-busy="true" />
  }

  const { siteConfig, timeline, memories, wishes } = data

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
          />
        )}
      </div>

      {act === 'hub' ? (
        <>
          <TimelineDrawer
            open={activeDrawer === 'timeline'}
            onOpenChange={closeDrawer}
            nodes={timeline}
          />
          <MemoryDrawer
            open={activeDrawer === 'memory'}
            onOpenChange={closeDrawer}
            memories={memories}
          />
          <WishesDrawer
            open={activeDrawer === 'wishes'}
            onOpenChange={closeDrawer}
            wishes={wishes}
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
