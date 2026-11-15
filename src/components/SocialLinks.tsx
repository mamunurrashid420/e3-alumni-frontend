import { Facebook, Linkedin, Twitter, Youtube } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { SiteSettings } from '@/types/api'

const SOCIAL_LINKS: { key: keyof SiteSettings['social']; label: string; Icon: LucideIcon }[] = [
  { key: 'facebook_url', label: 'Facebook', Icon: Facebook },
  { key: 'linkedin_url', label: 'LinkedIn', Icon: Linkedin },
  { key: 'youtube_url', label: 'YouTube', Icon: Youtube },
  { key: 'twitter_url', label: 'Twitter', Icon: Twitter },
]

interface SocialLinksProps {
  social: SiteSettings['social'] | null | undefined
  /** Classes for each link box. */
  linkClassName: string
  iconClassName: string
  order?: (keyof SiteSettings['social'])[]
}

/** One icon per social link that is filled in; nothing at all while settings load or if they fail. */
export function SocialLinks({ social, linkClassName, iconClassName, order }: SocialLinksProps) {
  if (!social) return null

  const links = order
    ? order.map((key) => SOCIAL_LINKS.find((link) => link.key === key)!).filter(Boolean)
    : SOCIAL_LINKS

  return (
    <>
      {links
        .filter(({ key }) => Boolean(social[key]?.trim()))
        .map(({ key, label, Icon }) => (
          <a
            key={key}
            href={social[key] ?? undefined}
            target="_blank"
            rel="noopener noreferrer"
            className={linkClassName}
            aria-label={label}
          >
            <Icon className={iconClassName} />
          </a>
        ))}
    </>
  )
}
