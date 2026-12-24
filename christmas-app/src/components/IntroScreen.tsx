import type { SiteConfig } from '@/data/types'
import { MiniTreeEmblem } from '@/scene/ChristmasTreeArtwork'

interface IntroScreenProps {
  config: SiteConfig
  onOpen: () => void
}

export function IntroScreen({ config, onOpen }: IntroScreenProps) {
  return (
    <section className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-paper px-6 text-center">
      <div
        aria-hidden="true"
        className="paper-grain pointer-events-none absolute inset-0 opacity-[0.04] mix-blend-multiply"
      />

      <div className="relative z-10 flex w-full max-w-sm flex-col items-center">
        <MiniTreeEmblem
          className="animate-paper-blur-in h-36 w-36"
        />

        <h1
          className="animate-paper-blur-in mt-9 font-serif text-3xl font-semibold tracking-wide text-ink sm:text-4xl"
          style={{ animationDelay: '0.2s' }}
        >
          {config.title}
        </h1>
        <p
          className="animate-paper-blur-in mt-4 font-serif text-sm leading-7 text-ink-muted"
          style={{ animationDelay: '0.42s' }}
        >
          {config.subtitle}
        </p>

        <button
          type="button"
          onClick={onOpen}
          className="animate-paper-blur-in mt-24 rounded-[10px] bg-accent-teal px-9 py-3.5 text-sm tracking-[0.18em] text-paper transition-colors duration-300 hover:bg-[#1d3d4c] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-frost/50 focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
          style={{ animationDelay: '0.62s' }}
        >
          开启音乐盒
        </button>
      </div>
    </section>
  )
}
