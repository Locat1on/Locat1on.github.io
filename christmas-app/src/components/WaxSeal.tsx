interface WaxSealProps {
  size?: number
  className?: string
}

/** 酒红哑光火漆印 SVG，内部压印细雪晶纹样 */
export function WaxSeal({ size = 52, className }: WaxSealProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M32 3.5 C43 3 56 10 59.5 21 C62.5 31 60 47 50 55 C41 61 24 62 14 56 C4 50 2 36 4.5 24 C7 12 20 4 32 3.5 Z"
        fill="#7A2E52"
      />
      <path
        d="M32 8 C42 7.6 52 13.5 54.5 23 C57 32 54 43 46.5 49.5 C38.5 55.5 25 56 17.5 51 C9.5 46 8 34.5 10 25.5 C12 15.5 22 8.4 32 8 Z"
        fill="none"
        stroke="#F6F2EA"
        strokeOpacity="0.38"
        strokeWidth="1.1"
      />
      <g
        transform="translate(32 32)"
        fill="none"
        stroke="#F6F2EA"
        strokeOpacity="0.78"
        strokeWidth="1.5"
        strokeLinecap="round"
      >
        <path d="M-12 0H12M-6 -10.4L6 10.4M-6 10.4L6 -10.4" />
        <path d="M-8 -2.5L-5.5 0L-8 2.5M8 -2.5L5.5 0L8 2.5" />
        <circle r="2.6" />
      </g>
    </svg>
  )
}
