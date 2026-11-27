import type { ReactNode } from 'react'

export function Sheet({ children }: { children: ReactNode }) {
  return (
    <article className="notebook rounded-md border border-rule bg-sheet px-5 py-6 pl-9 shadow-sheet md:px-10 md:pl-12">
      {children}
    </article>
  )
}
