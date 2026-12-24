import type { SiteConfig } from '@/data/types'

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
        <svg
          width="136"
          height="136"
          viewBox="0 0 136 136"
          aria-hidden="true"
          className="animate-paper-blur-in"
          style={{ animationDelay: '0.05s' }}
        >
          <circle
            cx="68"
            cy="68"
            r="56"
            fill="none"
            stroke="#A89778"
            strokeWidth="0.9"
            opacity="0.7"
          />
          <circle
            cx="68"
            cy="68"
            r="50"
            fill="none"
            stroke="#A89778"
            strokeWidth="0.5"
            opacity="0.35"
          />
          <g
            transform="translate(68 66)"
            fill="none"
            stroke="#586F7E"
            strokeWidth="1.15"
            strokeLinecap="round"
          >
            {[0, 60, 120, 180, 240, 300].map((deg) => (
              <g key={deg} transform={`rotate(${deg})`}>
                <line x1="0" y1="0" x2="0" y2="-34" />
                <path d="M0 -14 L-6 -20 M0 -14 L6 -20 M0 -25 L-4 -29 M0 -25 L4 -29" />
              </g>
            ))}
          </g>
          <circle cx="68" cy="66" r="3" fill="#A89778" />
          <path
            d="M46 108 Q68 114 90 108"
            fill="none"
            stroke="#A89778"
            strokeWidth="0.9"
          />
        </svg>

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
          className="animate-paper-blur-in mt-24 rounded-full bg-accent-teal px-9 py-3.5 text-sm tracking-[0.2em] text-paper shadow-[0_10px_24px_-12px_rgba(38,76,94,0.45)] transition-colors duration-300 hover:bg-[#1d3d4c] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-frost/45 focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
          style={{ animationDelay: '0.62s' }}
        >
          开启音乐盒
        </button>
      </div>
    </section>
  )
}
