/** Roll numbers print zero-padded to 4 digits (wider numbers print as is). */
export function formatRollNumber(n: number): string {
  return String(n).padStart(4, '0')
}

/** "2014-05-01" → "01/05/2014"; empty input gives an empty string. */
export function formatDmy(isoDate: string | null | undefined): string {
  if (!isoDate) return ''
  const [y, m, d] = isoDate.slice(0, 10).split('-')
  return y && m && d ? `${d}/${m}/${y}` : ''
}
