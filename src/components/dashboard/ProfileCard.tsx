import { useRef, useState } from 'react'
import { Edit, Camera, Loader2 } from 'lucide-react'
import { Link } from '@tanstack/react-router'
import { useAuthStore } from '@/stores/authStore'
import { apiClient } from '@/api/client'
import { AuthenticatedImage } from '@/components/AuthenticatedImage'
import { toast } from 'sonner'

export function ProfileCard() {
  const { user, setUser } = useAuthStore()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [isUploading, setIsUploading] = useState(false)

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }

  const userName = user?.name || 'Member'
  const initials = getInitials(userName)
  const memberId = user?.member_id || 'N/A'
  const primaryMemberType = user?.primary_member_type || 'N/A'
  const currentPosts = user?.current_posts ?? []
  const photoUrl = user?.profile?.photo ?? null

  const membershipExpiresLabel = user?.membership_expires_at
    ? new Date(user.membership_expires_at).toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : user?.primary_member_type === 'LIFETIME'
      ? 'Never'
      : 'N/A'

  const handlePhotoClick = () => {
    if (isUploading) return
    fileInputRef.current?.click()
  }

  const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (!user?.profile) {
      toast.error('Profile not available. Please complete your profile first.')
      e.target.value = ''
      return
    }
    if (!['image/jpeg', 'image/jpg', 'image/png'].includes(file.type)) {
      toast.error('Please choose a JPG or PNG image')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be under 5MB')
      return
    }
    try {
      setIsUploading(true)
      const updated = await apiClient.updateMemberProfile({ photo: file })
      setUser(updated)
      toast.success('Photo updated')
    } catch (err: unknown) {
      const message = err && typeof err === 'object' && 'message' in err ? String((err as { message: unknown }).message) : 'Failed to update photo'
      toast.error(message)
    } finally {
      setIsUploading(false)
      e.target.value = ''
    }
  }

  const expiresAt = user?.membership_expires_at ? new Date(user.membership_expires_at) : null
  const isExpired = expiresAt !== null && expiresAt < new Date()

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-white shadow-sm">
      <div className="relative h-20 bg-gradient-to-r from-[#021E40] to-[#3B60C9]">
        <Link
          to="/profile"
          className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-lg bg-white/15 px-2.5 py-1.5 text-xs font-medium text-white ring-1 ring-white/25 transition-colors hover:bg-white/25"
        >
          <Edit className="h-3.5 w-3.5" />
          Edit profile
        </Link>
      </div>

      <div className="px-5 pb-5 text-center">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/jpg,image/png"
          className="hidden"
          onChange={handlePhotoChange}
          disabled={isUploading}
        />
        <button
          type="button"
          onClick={handlePhotoClick}
          disabled={isUploading}
          title="Change photo"
          className="group relative mx-auto -mt-12 mb-3 flex h-24 w-24 items-center justify-center overflow-hidden rounded-full bg-[#E2E7EF] ring-4 ring-white focus:outline-none focus-visible:ring-[#3B60C9] disabled:opacity-60"
        >
          {photoUrl ? (
            <AuthenticatedImage src={photoUrl} alt={userName} className="h-full w-full object-cover" />
          ) : (
            <span className="text-2xl font-bold text-[#5B6475]">{initials}</span>
          )}
          <span className="pointer-events-none absolute inset-0 flex items-center justify-center rounded-full bg-black/40 opacity-0 transition-opacity group-hover:opacity-100">
            {isUploading ? <Loader2 className="h-7 w-7 animate-spin text-white" /> : <Camera className="h-7 w-7 text-white" />}
          </span>
        </button>
        <h4 className="text-lg font-bold text-[#111827]">{userName}</h4>
        {currentPosts.length > 0 && <p className="mt-0.5 text-sm text-muted-foreground">{currentPosts.join(', ')}</p>}

        <dl className="mt-4 divide-y divide-border rounded-xl bg-muted text-left text-sm">
          <div className="flex items-center justify-between gap-3 px-4 py-2.5">
            <dt className="text-muted-foreground">Member ID</dt>
            <dd className="font-mono font-semibold text-[#111827]">{memberId}</dd>
          </div>
          <div className="flex items-center justify-between gap-3 px-4 py-2.5">
            <dt className="text-muted-foreground">Membership</dt>
            <dd className="font-semibold capitalize text-[#111827]">{primaryMemberType.toLowerCase()}</dd>
          </div>
          <div className="flex items-center justify-between gap-3 px-4 py-2.5">
            <dt className="text-muted-foreground">Expires</dt>
            <dd className="flex items-center gap-2 font-semibold text-[#111827]">
              {membershipExpiresLabel}
              {expiresAt && (
                <span
                  className={
                    isExpired
                      ? 'rounded-full bg-[#FEE2E2] px-2 py-0.5 text-[11px] font-semibold text-[#B91C1C]'
                      : 'rounded-full bg-[#DCFCE7] px-2 py-0.5 text-[11px] font-semibold text-[#166534]'
                  }
                >
                  {isExpired ? 'Expired' : 'Active'}
                </span>
              )}
            </dd>
          </div>
        </dl>
      </div>
    </div>
  )
}
