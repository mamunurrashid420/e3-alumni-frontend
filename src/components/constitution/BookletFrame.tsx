import type { ReactNode } from 'react'

const ASSOCIATION_NAME = 'জাহাপুর মাধ্যমিক বিদ্যালয় অ্যালামনাই অ্যাসোসিয়েশন'

// Grey page with two lighter diagonal bands, as on every page of the printed booklet.
const FRAME_BACKGROUND =
  'linear-gradient(135deg, #d9d9d9 0%, #d9d9d9 16%, #a6a6a6 16%, #a6a6a6 58%, #c9c9c9 58%, #c9c9c9 76%, #a6a6a6 76%, #a6a6a6 100%)'

// The booklet's faint diagonal "JSSAA", repeated down the sheet.
const WATERMARK = `url("data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1100" viewBox="0 0 800 1100">' +
    '<text x="400" y="550" text-anchor="middle" dominant-baseline="middle" transform="rotate(-58 400 550)" ' +
    'font-family="Arial Black, Arial, sans-serif" font-weight="900" font-size="300" fill="#000" fill-opacity="0.045">JSSAA</text>' +
    '</svg>',
)}")`

function Diamond({ className = '' }: { className?: string }) {
  return <span aria-hidden className={`inline-block h-5 w-5 shrink-0 rotate-45 bg-[#111827] sm:h-7 sm:w-7 ${className}`} />
}

/** The booklet look: grey banded frame, white-outlined rounded panel, white sheet with watermark, name ribbon. */
export function BookletFrame({ children, aside }: { children: ReactNode; aside?: ReactNode }) {
  return (
    <div
      data-booklet-frame
      className="px-2 py-6 sm:px-6 sm:py-10 print:!bg-none print:p-0"
      style={{ backgroundImage: FRAME_BACKGROUND, backgroundAttachment: 'fixed' }}
    >
      <div className="mx-auto flex max-w-7xl items-start gap-6">
        {aside && <aside className="hidden w-72 shrink-0 self-stretch lg:block print:hidden">{aside}</aside>}
        <div className="min-w-0 flex-1 rounded-[22px] border-2 border-white p-2 sm:rounded-[28px] sm:p-4 print:rounded-none print:border-0 print:p-0">
          <div
            className="rounded-md bg-white px-4 py-8 shadow-sm sm:px-10 sm:py-12 lg:px-14 print:px-0 print:py-0 print:shadow-none print:![background-image:none]"
            style={{ backgroundImage: WATERMARK, backgroundRepeat: 'repeat-y', backgroundSize: '100% auto' }}
          >
            {children}
          </div>
          <div className="mt-4 flex items-center justify-center print:hidden">
            <Diamond className="-mr-2.5 sm:-mr-3.5" />
            <span className="border-y-2 border-[#111827] bg-white px-4 py-1 text-center text-xs font-bold text-[#111827] sm:px-8 sm:text-lg">
              {ASSOCIATION_NAME}
            </span>
            <Diamond className="-ml-2.5 sm:-ml-3.5" />
          </div>
        </div>
      </div>
    </div>
  )
}
