import { useEffect, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { Download, ExternalLink } from 'lucide-react'
import { toast } from 'sonner'
import { apiClient } from '@/api/client'
import type { ApiError, MemberIdCardData } from '@/types/api'
import { Button } from '@/components/ui/button'
import { MemberIdCardBack, MemberIdCardFront } from '@/components/idCard/MemberIdCard'
import { downloadMemberIdCard } from '@/lib/memberIdCardPdf'

/** A member's own ID card: see it, and download it as a PDF. */
export function IdCardPage() {
  const [card, setCard] = useState<MemberIdCardData | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)
  const [downloading, setDownloading] = useState(false)

  useEffect(() => {
    let cancelled = false
    apiClient
      .getMyIdCard()
      .then((data) => !cancelled && setCard(data))
      .catch((err: ApiError) => !cancelled && setError(err.message || 'Your ID card could not be loaded.'))
    return () => {
      cancelled = true
    }
  }, [attempt])

  const download = async () => {
    if (!card) return
    setDownloading(true)
    try {
      await downloadMemberIdCard(card)
    } catch {
      toast.error('The ID card could not be prepared. Please try again.')
    } finally {
      setDownloading(false)
    }
  }

  if (error) {
    return (
      <div className="py-16 text-center">
        <p className="mb-4 text-[#B91C1C]">{error}</p>
        <Button
          onClick={() => {
            setError(null)
            setAttempt((n) => n + 1)
          }}
        >
          Try again
        </Button>
      </div>
    )
  }

  if (!card) {
    return (
      <div className="flex flex-col items-center gap-4 py-16">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-border border-t-primary" />
        <p className="text-muted-foreground">Loading your ID card...</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {card.status !== 'VALID' && (
        <p className="rounded-xl border border-[#FDE68A] bg-[#FFFBEB] px-4 py-3 text-sm text-[#78350F]">
          Your membership is not active now, so anyone who scans the card sees &ldquo;Not valid&rdquo;. After you renew, the same
          card works again.
        </p>
      )}
      {!card.photo && (
        <p className="rounded-xl border border-[#FDE68A] bg-[#FFFBEB] px-4 py-3 text-sm text-[#78350F]">
          The card needs your photo.{' '}
          <Link to="/profile" className="font-semibold underline underline-offset-2">
            Add one to your profile
          </Link>
          , then come back to download it.
        </p>
      )}

      <div className="flex flex-wrap gap-6">
        {[MemberIdCardFront, MemberIdCardBack].map((Side, index) => (
          <div key={index} className="max-w-full overflow-hidden rounded-lg border border-border shadow-md sm:[zoom:1.3]">
            <Side card={card} />
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-3">
        <Button className="h-11 px-5" onClick={download} disabled={downloading || !card.photo}>
          <Download className="h-4 w-4" />
          {downloading ? 'Preparing...' : 'Download ID card'}
        </Button>
        <Button asChild variant="outline" className="h-11 px-5">
          <a href={card.verify_url} target="_blank" rel="noreferrer">
            <ExternalLink className="h-4 w-4" />
            See what a scan shows
          </a>
        </Button>
      </div>
      <p className="max-w-2xl text-sm text-muted-foreground">
        The PDF has two pages in bank card size, front and back. A scan never shows your phone number, address or email. If
        you lose a printed card, tell JSSAA and we will give you a new one.
      </p>
    </div>
  )
}
