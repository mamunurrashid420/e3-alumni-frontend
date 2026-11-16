import { useEffect, useMemo } from 'react'
import { Input } from '@/components/ui/input'
import { ENGLISH_NAME_HINT, type ExamFieldValues, type ExamGender } from './examFields'

function todayIso(): string {
  const d = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

interface ScholarshipExamFieldsProps {
  value: ExamFieldValues
  onChange: (v: ExamFieldValues) => void
  isExam: boolean
}

/**
 * Parents' names (asked for every scholarship, required for exam ones) plus the extra candidate
 * details only exam scholarships collect (printed on the admit card).
 */
export function ScholarshipExamFields({ value, onChange, isExam }: ScholarshipExamFieldsProps) {
  const photoPreview = useMemo(() => (value.photo ? URL.createObjectURL(value.photo) : null), [value.photo])

  useEffect(() => {
    return () => {
      if (photoPreview) URL.revokeObjectURL(photoPreview)
    }
  }, [photoPreview])

  const set = <K extends keyof ExamFieldValues>(key: K, v: ExamFieldValues[K]) => onChange({ ...value, [key]: v })
  const required = <span className="text-red-600">*</span>

  return (
    <>
      <div>
        <label className="block text-sm font-medium text-black-700 mb-1">Father&apos;s name {isExam && required}</label>
        <Input
          value={value.father_name}
          onChange={(e) => set('father_name', e.target.value)}
          placeholder="Father's name"
          required={isExam}
          className="w-full"
        />
        {isExam && <p className="mt-1 text-xs text-gray-500">{ENGLISH_NAME_HINT}</p>}
      </div>
      <div>
        <label className="block text-sm font-medium text-black-700 mb-1">Mother&apos;s name {isExam && required}</label>
        <Input
          value={value.mother_name}
          onChange={(e) => set('mother_name', e.target.value)}
          placeholder="Mother's name"
          required={isExam}
          className="w-full"
        />
        {isExam && <p className="mt-1 text-xs text-gray-500">{ENGLISH_NAME_HINT}</p>}
      </div>
      {isExam && (
        <div className="space-y-4 rounded-md border border-amber-200 bg-amber-50/50 p-3">
          <p className="text-sm text-gray-700">This scholarship has an exam. These details are printed on your admit card.</p>
          <div>
            <label className="block text-sm font-medium text-black-700 mb-1">EIIN {required}</label>
            <Input
              value={value.eiin}
              onChange={(e) => set('eiin', e.target.value.replace(/\D/g, '').slice(0, 6))}
              inputMode="numeric"
              placeholder="6-digit school EIIN"
              required
              className="w-full"
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-black-700 mb-1">Date of birth {required}</label>
              <Input
                type="date"
                value={value.date_of_birth}
                max={todayIso()}
                onChange={(e) => set('date_of_birth', e.target.value)}
                required
                className="w-full"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-black-700 mb-1">Gender {required}</label>
              <select
                value={value.gender}
                onChange={(e) => set('gender', e.target.value as ExamGender)}
                required
                className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm"
              >
                <option value="">Select gender</option>
                <option value="MALE">Male</option>
                <option value="FEMALE">Female</option>
                <option value="OTHER">Other</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-black-700 mb-1">Photo {required}</label>
            <div className="flex items-center gap-3">
              <Input
                type="file"
                accept="image/jpeg,image/png"
                onChange={(e) => set('photo', e.target.files?.[0] ?? null)}
                required
                className="w-full"
              />
              {photoPreview && (
                <img src={photoPreview} alt="Photo preview" className="h-16 w-14 shrink-0 rounded border object-cover" />
              )}
            </div>
            <p className="mt-1 text-xs text-gray-500">Passport-size photo, JPG or PNG, up to 5 MB.</p>
          </div>
        </div>
      )}
    </>
  )
}
