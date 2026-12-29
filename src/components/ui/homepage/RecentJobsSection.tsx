import { Link } from '@tanstack/react-router'
import { JobCard } from '@/components/jobs/JobCard'
import { Button } from '@/components/ui/button'
import type { JobListing } from '@/types/api'

/** How many of the newest jobs the homepage shows; the rest are on /jobs. */
const HOMEPAGE_JOBS = 3

interface RecentJobsSectionProps {
  jobs: JobListing[]
  loading: boolean
}

export function RecentJobsSection({ jobs, loading }: RecentJobsSectionProps) {
  return (
    <section id="jobs" className="scroll-mt-[100px] sm:scroll-mt-[122px] lg:scroll-mt-[132px] w-full py-12 md:py-16 flex flex-col items-center gap-6 md:gap-8">
      <div className="w-full max-w-[1920px] mx-auto px-4 sm:px-8 md:px-12 lg:px-16 xl:px-20 2xl:px-[320px] box-border">
        <h2
          className="text-3xl md:text-4xl lg:text-5xl font-semibold leading-tight md:leading-[56px] lg:leading-[72px] text-center"
          style={{ color: '#021E40' }}
        >
          Job Opportunity
        </h2>

        {loading ? (
          <p className="text-center mt-6" style={{ color: '#696868' }}>
            Loading...
          </p>
        ) : jobs.length === 0 ? (
          <p className="text-center mt-6" style={{ color: '#696868' }}>
            No job openings at the moment.
          </p>
        ) : (
          <div className="flex flex-col items-center gap-8 w-full mt-6 md:mt-8">
            <div className="flex w-full flex-col sm:flex-row gap-4 justify-center items-center sm:items-stretch">
              {jobs.slice(0, HOMEPAGE_JOBS).map((job) => (
                <JobCard key={job.id} job={job} />
              ))}
            </div>
            <Button
              asChild
              className="h-12 px-8 rounded-md text-lg font-semibold"
              style={{ background: '#3B60C9', color: '#FFFFFF' }}
            >
              <Link to="/jobs" aria-label="More job opportunities">
                More
              </Link>
            </Button>
          </div>
        )}
      </div>
    </section>
  )
}
