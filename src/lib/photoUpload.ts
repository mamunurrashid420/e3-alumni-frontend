/** Largest file the server accepts. */
export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024

/** Photos are reduced to this many pixels on their longest side before upload. */
const MAX_SIDE = 1600

const SERVER_PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp']

/** Size that fits inside `max` on the longest side; small pictures keep their size. */
export function fitWithin(width: number, height: number, max: number): { width: number; height: number } {
  const scale = Math.min(1, max / Math.max(width, height))
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) }
}

/** Why a file can't be uploaded as it is, or null when it can. */
export function uploadProblem(file: { size: number; type: string }, types: string[]): string | null {
  if (!types.includes(file.type)) {
    return types.includes('application/pdf') ? 'Choose a PDF, JPG or PNG file.' : 'Choose a JPG, PNG or WebP photo.'
  }
  if (file.size > MAX_UPLOAD_BYTES) return 'The file is larger than 10 MB. Choose a smaller one.'
  return null
}

/**
 * Make a phone photo small enough to send quickly: a JPG of at most 1600px. A picture the browser
 * cannot open is sent as it is when the server would accept it (`types`). Throws a message for the person otherwise.
 */
export async function preparePhoto(file: File, types: string[] = SERVER_PHOTO_TYPES): Promise<File> {
  let bitmap: ImageBitmap
  try {
    bitmap = await createImageBitmap(file)
  } catch {
    const problem = uploadProblem(file, types)
    if (problem) throw new Error(problem)
    return file
  }

  const { width, height } = fitWithin(bitmap.width, bitmap.height, MAX_SIDE)
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d')
  if (context) {
    // Transparent PNGs would otherwise turn black in a JPG.
    context.fillStyle = '#ffffff'
    context.fillRect(0, 0, width, height)
    context.drawImage(bitmap, 0, 0, width, height)
  }
  bitmap.close()

  const blob = context ? await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.88)) : null
  const originalProblem = uploadProblem(file, types)
  if (blob && (originalProblem !== null || blob.size < file.size)) {
    return new File([blob], file.name.replace(/\.[^.]*$/, '') + '.jpg', { type: 'image/jpeg' })
  }
  if (originalProblem) throw new Error(originalProblem)
  return file
}
