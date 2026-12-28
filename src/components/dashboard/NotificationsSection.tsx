import { useEffect, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { ChevronRight, Megaphone } from 'lucide-react'
import { apiClient } from '@/api/client'
import type { NoticeItem } from '@/types/api'

/** The association's latest announcements (the same ones as the public announcement ticker). */
export function NotificationsSection() {
  const [notices, setNotices] = useState<NoticeItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    apiClient
      .getNotices()
      .then((res) => setNotices(res.data))
      .catch(() => setNotices([]))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="rounded-2xl border border-border bg-white p-5 shadow-sm md:p-6">
      <div className="mb-4 flex items-center gap-2">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-primary">
          <Megaphone className="h-4 w-4" />
        </span>
        <h3 className="text-lg font-semibold text-[#111827]">Latest announcements</h3>
      </div>

      {loading ? (
        <div className="space-y-2">
          {[0, 1, 2].map((n) => (
            <div key={n} className="h-12 animate-pulse rounded-lg bg-muted" />
          ))}
        </div>
      ) : notices.length === 0 ? (
        <p className="py-6 text-center text-sm text-muted-foreground">No announcements right now.</p>
      ) : (
        <ul className="divide-y divide-border">
          {notices.slice(0, 5).map((notice) => (
            <li key={notice.id}>
              <Link
                to="/notice/$id"
                params={{ id: String(notice.id) }}
                className="group -mx-2 flex items-center gap-3 rounded-lg px-2 py-3 transition-colors hover:bg-muted"
              >
                <span className="h-2 w-2 shrink-0 rounded-full bg-primary" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium text-[#111827] group-hover:text-primary">{notice.title}</span>
                  <span className="text-xs text-muted-foreground">
                    {new Date(notice.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </span>
                </span>
                <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
