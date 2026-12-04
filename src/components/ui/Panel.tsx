import type { ReactNode } from 'react'

/** Light sheet that groups related information (summaries, session data). Never nested. */
export function Panel({
  title,
  children,
  className = '',
}: {
  title?: string
  children: ReactNode
  className?: string
}) {
  return (
    <section className={`rounded-md border border-rule bg-sheet p-5 md:p-6 ${className}`}>
      {title && <h2 className="meta mb-4">{title}</h2>}
      {children}
    </section>
  )
}
