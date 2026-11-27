import DOMPurify from 'dompurify'
import parse from 'html-react-parser'
import { cn } from '@/lib/utils'

/** Same allowlist the backend sanitizer stores; anything else is stripped again before rendering. */
const ALLOWED_TAGS = ['p', 'br', 'strong', 'b', 'em', 'i', 'u', 'h2', 'h3', 'ul', 'ol', 'li', 'blockquote', 'a']
const ALLOWED_ATTR = ['href', 'target', 'rel']

interface SafeHtmlProps {
  html: string
  className?: string
}

/**
 * Renders admin-written rich text (leadership messages). The HTML is cleaned with DOMPurify, then
 * turned into React elements; it is never injected with dangerouslySetInnerHTML.
 */
export function SafeHtml({ html, className }: SafeHtmlProps) {
  const clean = DOMPurify.sanitize(html, {
    ALLOWED_TAGS,
    ALLOWED_ATTR,
    ALLOWED_URI_REGEXP: /^(?:https?:|mailto:)/i,
  })

  return (
    <div
      className={cn(
        'text-sm md:text-base leading-relaxed md:leading-[26px]',
        '[&_p]:mb-6 md:[&_p]:mb-8 [&_p:last-child]:mb-0',
        '[&_h2]:text-xl md:[&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:text-[#021E40] [&_h2]:mt-6 [&_h2]:mb-3',
        '[&_h3]:text-lg md:[&_h3]:text-xl [&_h3]:font-semibold [&_h3]:text-[#021E40] [&_h3]:mt-5 [&_h3]:mb-2',
        '[&_ul]:list-disc [&_ol]:list-decimal [&_ul]:pl-6 [&_ol]:pl-6 [&_ul]:mb-6 [&_ol]:mb-6 [&_li]:mb-1',
        '[&_blockquote]:border-l-4 [&_blockquote]:border-[#3B60C9] [&_blockquote]:pl-4 [&_blockquote]:italic [&_blockquote]:text-[#4A4766] [&_blockquote]:mb-6',
        '[&_a]:text-[#3B60C9] [&_a]:underline [&_a]:underline-offset-2 hover:[&_a]:text-[#2d4fa8]',
        className,
      )}
    >
      {parse(clean)}
    </div>
  )
}
