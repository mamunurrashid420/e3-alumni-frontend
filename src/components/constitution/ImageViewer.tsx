import { useEffect } from 'react'

interface ImageViewerProps {
  image: { src: string; alt: string } | null
  onClose: () => void
}

/** Full-screen image overlay; closes on backdrop click, the close button or Escape. */
export function ImageViewer({ image, onClose }: ImageViewerProps) {
  useEffect(() => {
    if (!image) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [image, onClose])

  if (!image) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close"
        className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-2xl leading-none text-[#111827] hover:bg-white"
      >
        &times;
      </button>
      <img
        src={image.src}
        alt={image.alt}
        draggable={false}
        onClick={(e) => e.stopPropagation()}
        className="max-h-[90vh] max-w-[95vw] object-contain"
      />
    </div>
  )
}
