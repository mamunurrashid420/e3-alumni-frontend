import type { LeadershipMessage } from '@/types/api'
import { Button } from '@/components/ui/button'
import { SafeHtml } from '@/components/SafeHtml'
import { useSiteSettings } from '@/lib/siteSettings'

function hasMessage(message: LeadershipMessage): boolean {
  return Boolean(message.message_html && message.message_html.trim() !== '')
}

function MessageBlock({ message }: { message: LeadershipMessage }) {
  return (
    <article className="flex flex-col gap-6">
      {message.photo_url && (
        <img
          src={message.photo_url}
          alt={message.name ?? message.title ?? ''}
          className="w-36 h-36 md:w-44 md:h-44 rounded-lg object-cover"
        />
      )}
      <SafeHtml html={message.message_html ?? ''} />
      <div className="flex flex-col gap-2 mt-2">
        {message.closing && (
          <p className="text-sm md:text-base leading-relaxed">{message.closing}</p>
        )}
        {message.signature_url && (
          <img
            src={message.signature_url}
            alt={message.name ? `Signature of ${message.name}` : 'Signature'}
            className="h-14 md:h-16 w-auto max-w-[220px] object-contain object-left"
          />
        )}
        {message.name && (
          <p className="text-sm md:text-base font-semibold leading-relaxed" style={{ color: '#021E40' }}>
            {message.name}
          </p>
        )}
        {message.title && (
          <p className="text-sm md:text-base font-semibold leading-relaxed" style={{ color: '#021E40' }}>
            {message.title}
          </p>
        )}
        <p className="text-sm md:text-base font-semibold leading-relaxed" style={{ color: '#021E40' }}>
          Jahapur Secondary School Alumni Association
        </p>
      </div>
    </article>
  )
}

/** Messages from the President and the Secretary General, both edited in the admin's Site Settings. */
export function MessageFromPresident() {
  const { settings, status, load } = useSiteSettings()

  let content
  if (status === 'idle' || status === 'loading') {
    content = <p className="text-sm md:text-base text-gray-500">Loading…</p>
  } else if (status === 'error' || !settings) {
    content = (
      <div className="flex flex-col items-start gap-3">
        <p className="text-sm md:text-base">Could not load this page, please try again</p>
        <Button type="button" onClick={() => load()} className="bg-[#3B60C9] hover:bg-[#2d4fa8] text-white">
          Retry
        </Button>
      </div>
    )
  } else {
    const blocks = [settings.leadership.president, settings.leadership.secretary_general].filter(hasMessage)
    content =
      blocks.length === 0 ? (
        <p className="text-sm md:text-base text-gray-500">No messages have been published yet.</p>
      ) : (
        blocks.map((message, index) => (
          <div key={index} className={index > 0 ? 'border-t border-gray-200 pt-10 md:pt-12' : undefined}>
            <MessageBlock message={message} />
          </div>
        ))
      )
  }

  return (
    <div className="container mx-auto px-4 py-8 md:py-12 lg:py-16 max-w-4xl">
      <div className="flex flex-col gap-6">
        <h1 className="text-sm md:text-base font-semibold">Messages from the President &amp; Secretary General</h1>
        <div className="flex flex-col gap-10 md:gap-12 mt-4">{content}</div>
      </div>
    </div>
  )
}
