import type { ButtonHTMLAttributes, Ref } from 'react'
import { Icon, type IconName } from './Icon'

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { ref?: Ref<HTMLButtonElement> }

/** Primary action: one per screen. */
export function Button({ className = '', ...props }: ButtonProps) {
  return (
    <button
      className={`min-h-12 w-full rounded-sm border border-ink bg-ink px-5 py-3 font-semibold text-paper transition-colors duration-150 ease-pen hover:bg-ink-soft ${className}`}
      {...props}
    />
  )
}

/** Secondary action: bordered button on paper with an optional functional icon. */
export function SecondaryButton({
  icon,
  className = '',
  children,
  type = 'button',
  ...props
}: ButtonProps & { icon?: IconName }) {
  return (
    <button
      type={type}
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-sm border border-rule-strong bg-sheet px-4 text-sm font-medium text-ink transition-colors duration-150 ease-pen hover:border-ink hover:bg-paper-sunken disabled:cursor-not-allowed disabled:border-rule disabled:bg-transparent disabled:text-ink-soft ${className}`}
      {...props}
    >
      {icon && <Icon name={icon} className="size-4" />}
      {children}
    </button>
  )
}
