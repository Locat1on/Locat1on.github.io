import type { SiteConfig } from '@/data/types'
import { MusicBoxStage } from '@/scene/MusicBoxStage'

interface IntroScreenProps {
  config: SiteConfig
  onOpen: () => void
}

export function IntroScreen({ config, onOpen }: IntroScreenProps) {
  return (
    <section className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-paper px-6 py-8 text-center">
      <div
        aria-hidden="true"
        className="paper-grain pointer-events-none absolute inset-0 opacity-[0.04] mix-blend-multiply"
      />

      <div className="relative z-10 flex w-full max-w-sm flex-col items-center">
        <MusicBoxStage
          active
          className="animate-paper-blur-in w-[min(84vw,328px)]"
        />

        <h1
          className="animate-paper-blur-in mt-5 font-serif text-3xl font-semibold tracking-wide text-ink sm:text-4xl"
          style={{ animationDelay: '0.15s' }}
        >
          {config.title}
        </h1>
        <p
          className="animate-paper-blur-in mt-3 max-w-[20em] font-serif text-sm leading-7 text-ink-muted"
          style={{ animationDelay: '0.35s' }}
        >
          {config.subtitle}
        </p>

        <button
          type="button"
          onClick={onOpen}
          className="animate-paper-blur-in mt-9 rounded-[10px] bg-accent-teal px-10 py-3.5 text-sm tracking-[0.18em] text-paper transition-colors duration-300 hover:bg-[#1d3d4c] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-frost/50 focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
          style={{ animationDelay: '0.55s' }}
        >
          开启音乐盒
        </button>
      </div>
    </section>
  )
}
