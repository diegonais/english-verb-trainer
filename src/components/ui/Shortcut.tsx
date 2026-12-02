export function Shortcut({
  title,
  detail,
  onClick,
}: {
  title: string
  detail: string
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex min-h-16 w-full items-center justify-between gap-3 rounded-sm border border-ink px-4 py-3 text-left transition-colors duration-150 ease-pen hover:bg-paper-sunken"
    >
      <span className="min-w-0">
        <span className="block font-display text-xl leading-tight">{title}</span>
        <span className="meta mt-1 block">{detail}</span>
      </span>
      <span
        aria-hidden="true"
        className="font-display text-2xl transition-transform duration-150 ease-pen group-hover:translate-x-1"
      >
        →
      </span>
    </button>
  )
}
