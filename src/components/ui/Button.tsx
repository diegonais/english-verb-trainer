import type { ButtonHTMLAttributes, Ref } from 'react'

export function Button({
  className = '',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { ref?: Ref<HTMLButtonElement> }) {
  return (
    <button
      className={`min-h-12 w-full rounded-sm border border-ink bg-ink px-5 py-3 font-semibold text-paper ${className}`}
      {...props}
    />
  )
}
