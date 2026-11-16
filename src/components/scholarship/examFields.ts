export type ExamGender = '' | 'MALE' | 'FEMALE' | 'OTHER'

export interface ExamFieldValues {
  eiin: string
  father_name: string
  mother_name: string
  date_of_birth: string
  gender: ExamGender
  photo: File | null
}

export const emptyExamFields: ExamFieldValues = {
  eiin: '',
  father_name: '',
  mother_name: '',
  date_of_birth: '',
  gender: '',
  photo: null,
}

export const ENGLISH_NAME_HINT = 'in English, as in school records'

const LABELS: Record<keyof ExamFieldValues, string> = {
  eiin: 'EIIN',
  father_name: "Father's name",
  mother_name: "Mother's name",
  date_of_birth: 'Date of birth',
  gender: 'Gender',
  photo: 'Photo',
}

/** Labels of the exam fields that are still empty. */
export function missingExamFields(v: ExamFieldValues): string[] {
  return (Object.keys(LABELS) as (keyof ExamFieldValues)[])
    .filter((key) => (key === 'photo' ? v.photo === null : String(v[key]).trim() === ''))
    .map((key) => LABELS[key])
}

/** Adds the exam fields to a scholarship application form submission. */
export function appendExamFields(fd: FormData, v: ExamFieldValues): void {
  fd.append('eiin', v.eiin.trim())
  fd.append('father_name', v.father_name.trim())
  fd.append('mother_name', v.mother_name.trim())
  fd.append('date_of_birth', v.date_of_birth)
  fd.append('gender', v.gender)
  if (v.photo) fd.append('photo', v.photo)
}
