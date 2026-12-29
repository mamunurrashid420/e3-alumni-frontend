import { useEffect, useState } from 'react'
import { apiClient } from '@/api/client'
import { JobCard } from '@/components/jobs/JobCard'
import type { JobListing } from '@/types/api'

/** All jobs, newest first (the homepage shows only the latest few). */
export function JobsPage() {
  const [jobs, setJobs] = useState<JobListing[]>([])
  const [status, setStatus] = useState<'loading' | 'loaded' | 'error'>('loading')

  useEffect(() => {
    apiClient
      .getJobs()
      .then((res) => {
        setJobs(res.data)
        setStatus('loaded')
      })
      .catch(() => setStatus('error'))
  }, [])

  return (
    <section className="w-full py-12 md:py-16">
      <div className="w-full max-w-[1920px] mx-auto px-4 sm:px-8 md:px-12 lg:px-16 xl:px-20 2xl:px-[320px] box-border">
        <h1
          className="text-3xl md:text-4xl lg:text-5xl font-semibold leading-tight text-center"
          style={{ color: '#021E40' }}
        >
          Job Opportunity
        </h1>

        {status !== 'loaded' || jobs.length === 0 ? (
          <p className="text-center mt-6" style={{ color: '#696868' }} role={status === 'error' ? 'alert' : undefined}>
            {status === 'loading'
              ? 'Loading...'
              : status === 'error'
                ? 'Jobs could not be loaded. Please try again later.'
                : 'No job openings at the moment.'}
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 justify-items-center mt-8">
            {jobs.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
