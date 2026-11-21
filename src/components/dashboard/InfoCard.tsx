import type { ReactNode } from 'react'
import { Download, ArrowRight } from 'lucide-react'

interface InfoCardProps {
  icon: ReactNode
  /** Tailwind classes for the icon's round background, e.g. `bg-amber-50 text-amber-600`. */
  iconClassName?: string
  title: string
  description: string
  actionIcon?: 'download' | 'arrow'
  onAction?: () => void
  isLoading?: boolean
}

/** A dashboard shortcut: the whole card is the button. */
export function InfoCard({
  icon,
  iconClassName = 'bg-accent text-primary',
  title,
  description,
  actionIcon = 'arrow',
  onAction,
  isLoading = false,
}: InfoCardProps) {
  const ActionIcon = actionIcon === 'download' ? Download : ArrowRight

  return (
    <button
      type="button"
      onClick={onAction}
      disabled={isLoading}
      className="group flex w-full items-start gap-4 rounded-2xl border border-border bg-white p-5 text-left shadow-sm transition-all hover:-translate-y-0.5 hover:border-[#C9D6F5] hover:shadow-md disabled:cursor-wait disabled:opacity-70"
    >
      <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${iconClassName}`}>{icon}</span>
      <span className="min-w-0 flex-1">
        <span className="block font-semibold text-[#111827]">{title}</span>
        <span className="mt-1 block text-sm leading-relaxed text-muted-foreground">{description}</span>
      </span>
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground transition-colors group-hover:bg-primary group-hover:text-white">
        {isLoading ? (
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
        ) : (
          <ActionIcon className="h-4 w-4" />
        )}
      </span>
    </button>
  )
}
