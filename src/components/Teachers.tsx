import { useEffect, useState } from 'react'
import { apiClient } from '@/api/client'
import type { PublicTeacher, TeachersResponse } from '@/types/api'

function TeacherCard({ teacher }: { teacher: PublicTeacher }) {
  const details = [
    teacher.department && `Department: ${teacher.department}`,
    teacher.class_teacher_of && `Class teacher: ${teacher.class_teacher_of}`,
    teacher.highest_educational_degree,
  ].filter(Boolean) as string[]

  return (
    <article className="flex flex-col rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden transition-shadow hover:shadow-md">
      <div className="flex justify-center pt-6 pb-2">
        {teacher.photo ? (
          <img
            src={teacher.photo}
            alt=""
            className="h-24 w-24 rounded-full object-cover ring-2 ring-gray-100"
          />
        ) : (
          <div className="h-24 w-24 rounded-full bg-gray-100 flex items-center justify-center text-black/60 text-2xl font-medium">
            {teacher.name.charAt(0)}
          </div>
        )}
      </div>
      <div className="px-4 pb-4 text-center space-y-1 text-black">
        <h3 className="font-semibold text-black">
          {teacher.is_deceased && <span className="font-normal">Late </span>}
          {teacher.name}
        </h3>
        {teacher.name_bangla && <p className="text-sm text-black">{teacher.name_bangla}</p>}
        {teacher.post && <p className="text-sm font-medium text-black">{teacher.post}</p>}
        {details.map((line) => (
          <p key={line} className="text-sm text-black">
            {line}
          </p>
        ))}
      </div>
    </article>
  )
}

function TeacherGrid({ teachers }: { teachers: PublicTeacher[] }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {teachers.map((teacher) => (
        <TeacherCard key={teacher.id} teacher={teacher} />
      ))}
    </div>
  )
}

/** The public Teachers & Staff page: current staff, then former teachers (retired, and deceased marked "Late"). */
export function Teachers() {
  const [data, setData] = useState<TeachersResponse | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    apiClient
      .getTeachers()
      .then(setData)
      .catch(() => setError('Failed to load data'))
  }, [])

  const loading = data === null && error === null

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          <div className="bg-primary-custom text-white px-6 py-4">
            <h1 className="text-2xl sm:text-3xl font-bold">Teachers &amp; Staff</h1>
            <p className="text-sm sm:text-base mt-1 opacity-90">Our teachers and staff, present and past</p>
          </div>
          <div className="p-4 sm:p-6 space-y-10">
            {loading && (
              <div className="flex justify-center py-12">
                <div className="w-8 h-8 border-4 border-gray-200 border-t-primary-custom rounded-full animate-spin" />
              </div>
            )}
            {error && <p className="text-center py-8 text-red-600">{error}</p>}
            {data && data.current.length === 0 && data.former.length === 0 && (
              <p className="text-center py-8 text-black">No teachers to display.</p>
            )}
            {data && data.current.length > 0 && (
              <section aria-labelledby="current-teachers">
                <h2 id="current-teachers" className="text-xl font-semibold text-black mb-4">
                  Current teachers &amp; staff
                </h2>
                <TeacherGrid teachers={data.current} />
              </section>
            )}
            {data && data.former.length > 0 && (
              <section aria-labelledby="former-teachers">
                <h2 id="former-teachers" className="text-xl font-semibold text-black mb-4">
                  Former teachers
                </h2>
                <TeacherGrid teachers={data.former} />
              </section>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
