import { useEffect, useState, type ReactNode } from 'react'
import { apiClient } from '@/api/client'
import type { ApiError, EventCardData } from '@/types/api'
import { Button } from '@/components/ui/button'

type State<T> = { status: 'loading' } | { status: 'missing' } | { status: 'error' } | { status: 'ready'; data: T }

interface EventCardLinkPageProps<T> {
  token: string
  /** Loads what the page shows besides the card itself. */
  load: (token: string, card: EventCardData) => Promise<T>
  children: (card: EventCardData, extra: T) => ReactNode
}

/** Frame of the two private pages an approved registrant opens from their message (event card and photo card). */
export function EventCardLinkPage<T>({ token, load, children }: EventCardLinkPageProps<T>) {
  const [state, setState] = useState<State<{ card: EventCardData; extra: T }>>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let cancelled = false
    apiClient
      .getEventCard(token)
      .then(async (card) => ({ card, extra: await load(token, card) }))
      .then((data) => !cancelled && setState({ status: 'ready', data }))
      .catch((err: ApiError) => !cancelled && setState({ status: err.status === 404 ? 'missing' : 'error' }))
    return () => {
      cancelled = true
    }
  }, [token, load, attempt])

  const retry = () => {
    setState({ status: 'loading' })
    setAttempt((n) => n + 1)
  }

  return (
    <div className="brand-theme flex w-full justify-center bg-white px-4 py-10 text-foreground md:py-16">
      <div className="w-full max-w-lg">
        {state.status === 'loading' && (
          <div className="flex flex-col items-center gap-6 py-10">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-border border-t-primary" />
            <p className="text-muted-foreground">Loading your card...</p>
          </div>
        )}

        {state.status === 'missing' && (
          <div className="text-center">
            <h1 className="text-2xl font-semibold">Card not found</h1>
            <p className="mt-3 text-muted-foreground">
              Check that you opened the full link from your message. If it still does not work, please contact JSSAA.
            </p>
          </div>
        )}

        {state.status === 'error' && (
          <div className="text-center">
            <h1 className="text-2xl font-semibold">Could not load your card</h1>
            <p className="mt-3 mb-6 text-muted-foreground">Please check your internet connection and try again.</p>
            <Button onClick={retry}>Try again</Button>
          </div>
        )}

        {state.status === 'ready' && children(state.data.card, state.data.extra)}
      </div>
    </div>
  )
}
