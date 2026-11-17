import { useMemo } from 'react'
import DOMPurify from 'dompurify'
import parse, { domToReact, Element } from 'html-react-parser'
import type { DOMNode, HTMLReactParserOptions } from 'html-react-parser'
import { cn } from '@/lib/utils'

/** Same allowlist the backend sanitizer stores; anything else is stripped again before rendering. */
const ALLOWED_TAGS = [
  'p', 'br', 'strong', 'b', 'em', 'i', 'u', 'h2', 'h3', 'h4', 'ul', 'ol', 'li', 'blockquote', 'a',
  'table', 'thead', 'tbody', 'tr', 'th', 'td', 'figure', 'figcaption', 'img',
]
const ALLOWED_ATTR = [
  'href', 'target', 'rel', 'colspan', 'rowspan', 'src', 'alt', 'width', 'height',
  'data-align', 'data-indent', 'data-hanging', 'data-size',
]

type ImageClickHandler = (img: { src: string; alt: string }) => void

interface ConstitutionHtmlProps {
  html: string
  /** Keep this stable (e.g. a state setter or useCallback): a new function re-cleans and re-parses the HTML. */
  onImageClick: ImageClickHandler
  className?: string
}

/** Cleans the HTML with DOMPurify and turns it into React elements. */
function renderHtml(html: string, onImageClick: ImageClickHandler) {
  const clean = DOMPurify.sanitize(html, {
    ALLOWED_TAGS,
    ALLOWED_ATTR,
    // Only the four layout data attributes named in ALLOWED_ATTR survive; any other data-* is removed.
    ALLOW_DATA_ATTR: false,
    // DOMPurify checks every allowed attribute value against this (the data-* ones too, with ALLOW_DATA_ATTR
    // off), not only href/src, so values without a scheme (width="615", colspan="2", data-align="center",
    // relative paths) must pass; any scheme other than http(s)/mailto fails.
    ALLOWED_URI_REGEXP: /^(?:https?:|mailto:|[^a-z]|[a-z+.-]+(?:[^a-z+.\-:]|$))/i,
  })

  const options: HTMLReactParserOptions = {
    replace(node) {
      if (!(node instanceof Element)) return undefined
      if (node.name === 'img') {
        const src = node.attribs.src ?? ''
        const alt = node.attribs.alt ?? ''
        return (
          <img
            src={src}
            alt={alt}
            width={node.attribs.width}
            height={node.attribs.height}
            loading="lazy"
            draggable={false}
            onClick={() => onImageClick({ src, alt })}
            className="cursor-zoom-in"
          />
        )
      }
      if (node.name === 'table') {
        return (
          <div className="my-4 overflow-x-auto">
            <table className="border-collapse">{domToReact(node.children as DOMNode[], options)}</table>
          </div>
        )
      }
      return undefined
    },
  }

  return parse(clean, options)
}

/**
 * Renders admin-written constitution HTML. Cleaned with DOMPurify, then turned into React elements;
 * never injected with dangerouslySetInnerHTML. Indent/hanging/alignment rules live in globals.css
 * under `.constitution-html` because indent and hanging must combine on one paragraph.
 * Cleaning and parsing run again only when `html` or `onImageClick` changes.
 */
export function ConstitutionHtml({ html, onImageClick, className }: ConstitutionHtmlProps) {
  const content = useMemo(() => renderHtml(html, onImageClick), [html, onImageClick])

  return (
    <div
      className={cn(
        'constitution-html text-[#111827]',
        '[&_p]:my-3 [&_p]:leading-[1.9]',
        '[&_h2]:mt-6 [&_h2]:mb-3 [&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:text-[#021E40]',
        '[&_h3]:mt-5 [&_h3]:mb-2 [&_h3]:text-xl [&_h3]:font-semibold [&_h3]:text-[#021E40]',
        '[&_h4]:mt-4 [&_h4]:mb-2 [&_h4]:text-base [&_h4]:font-semibold [&_h4]:text-[#021E40]',
        '[&_ul]:my-3 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:my-3 [&_ol]:list-decimal [&_ol]:pl-6 [&_li]:mb-1',
        '[&_blockquote]:my-3 [&_blockquote]:border-l-4 [&_blockquote]:border-[#3B60C9] [&_blockquote]:pl-4 [&_blockquote]:italic',
        '[&_a]:text-[#3B60C9] [&_a]:underline [&_a]:underline-offset-2 hover:[&_a]:text-[#2d4fa8]',
        '[&_th]:border [&_th]:border-[#9ca3af] [&_th]:bg-[#f3f4f6] [&_th]:px-3 [&_th]:py-1.5 [&_th]:text-left [&_th]:align-top [&_th]:font-semibold',
        '[&_td]:border [&_td]:border-[#9ca3af] [&_td]:px-3 [&_td]:py-1.5 [&_td]:align-top',
        '[&_th_p]:my-0 [&_td_p]:my-0',
        '[&_figure]:my-6 [&_figure]:text-center',
        'lg:[&_figure[data-size=half]]:mx-auto lg:[&_figure[data-size=half]]:w-1/2',
        '[&_img]:mx-auto [&_img]:h-auto [&_img]:max-w-full [&_img]:border [&_img]:border-[#d1d5db]',
        '[&_figcaption]:mt-2 [&_figcaption]:text-sm [&_figcaption]:text-[#4b5563]',
        className,
      )}
    >
      {content}
    </div>
  )
}
