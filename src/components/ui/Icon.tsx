const paths = {
  'arrow-left': 'M19 12H5m6-6-6 6 6 6',
  play: 'M8 5.5v13l10.5-6.5z',
  stop: 'M7 7h10v10H7z',
  close: 'M6 6l12 12M18 6 6 18',
  search: 'M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13Zm4.6-1.9L20 20',
  refresh: 'M19 12a7 7 0 1 1-2.05-4.95M19 5v4h-4',
  check: 'M5 12.5 10 17l9-10',
} as const

export type IconName = keyof typeof paths

/** Functional line icon (24 × 24 grid). Always paired with visible text or an accessible name. */
export function Icon({ name, className = 'size-5' }: { name: IconName; className?: string }) {
  const filled = name === 'play' || name === 'stop'
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className={`shrink-0 ${className}`}
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth={filled ? 1.25 : 1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[name]} />
    </svg>
  )
}
