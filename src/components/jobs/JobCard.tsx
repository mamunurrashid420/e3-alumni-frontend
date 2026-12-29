import { Link } from '@tanstack/react-router'
import { Button } from '@/components/ui/button'
import type { JobListing } from '@/types/api'

const PLACEHOLDER_LOGO = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100"%3E%3Crect fill="%23eee" width="100" height="100"/%3E%3Ctext x="50" y="55" font-size="40" fill="%23999" text-anchor="middle"%3E?%3C/text%3E%3C/svg%3E'

/** One job, as shown on the homepage and on the page of all jobs. */
export function JobCard({ job }: { job: JobListing }) {
  const { id, logo, title, description, status } = job

  return (
    <div
      className="flex flex-col items-center p-6 md:p-8 gap-6 md:gap-8 rounded-2xl w-full max-w-[416px]"
      style={{
        border: '1px solid #EFEFEF',
        boxShadow: '0px 0px 16px rgba(0, 0, 0, 0.4)',
      }}
    >
      <div className="w-[80px] h-[80px] md:w-[100px] md:h-[100px] flex items-center justify-center">
        <img
          src={logo || PLACEHOLDER_LOGO}
          alt="Company logo"
          className="w-full h-full object-contain"
        />
      </div>

      <div className="flex flex-col items-center gap-4 md:gap-6 w-full max-w-[368px]">
        <h3 
          className="text-xl font-semibold text-center leading-[23px]"
          style={{ color: '#121212', letterSpacing: '0.01em' }}
        >
          {title}
        </h3>
        <p 
          className="text-base leading-[26px] text-center"
          style={{ color: '#000000' }}
        >
          {description}
        </p>
        {status === 'active' ? (
          <Link to="/jobs/$id" params={{ id: String(id) }}>
            <Button
              className="h-12 px-6 rounded-md text-xl font-semibold"
              style={{
                background: '#2ACA55',
                color: '#FFFFFF',
                letterSpacing: '0.01em'
              }}
            >
              Apply Now
            </Button>
          </Link>
        ) : (
          <Button
            className="h-12 px-6 rounded-md text-xl font-semibold"
            style={{
              background: '#BFBFBF',
              color: '#FFFFFF',
              letterSpacing: '0.01em'
            }}
            disabled
          >
            Expired
          </Button>
        )}
      </div>
    </div>
  )
}
