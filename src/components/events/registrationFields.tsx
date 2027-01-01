import { useEffect, useState, type ReactNode } from 'react'
import { ImagePlus, Upload, type LucideIcon } from 'lucide-react'
import { toast } from 'sonner'
import { preparePhoto } from '@/lib/photoUpload'

const labelClass = 'mb-1.5 block text-sm font-medium text-[#374151]'
export const inputClass = 'h-10 w-full rounded-lg bg-white'

export function SectionTitle({ icon: Icon, title }: { icon: LucideIcon; title: string }) {
  return (
    <h4 className="flex items-center gap-2 text-sm font-semibold text-foreground">
      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-accent text-primary">
        <Icon className="h-3.5 w-3.5" />
      </span>
      {title}
    </h4>
  )
}

/** A titled group of fields: one column in narrow places (pop-ups, phones), two when there is room. */
export function FormSection({ icon, title, children }: { icon: LucideIcon; title: string; children: ReactNode }) {
  return (
    <section className="space-y-3">
      <SectionTitle icon={icon} title={title} />
      <div className="grid gap-4 @md:grid-cols-2">{children}</div>
    </section>
  )
}

export function Field({
  label,
  htmlFor,
  required = false,
  wide = false,
  children,
}: {
  label: string
  htmlFor: string
  required?: boolean
  wide?: boolean
  children: ReactNode
}) {
  return (
    <div className={wide ? '@md:col-span-2' : undefined}>
      <label htmlFor={htmlFor} className={labelClass}>
        {label}
        {required && <span className="text-red-600"> *</span>}
      </label>
      {children}
    </div>
  )
}

interface PhotoFieldProps {
  id: string
  label: string
  hint: string
  value: File | null
  onChange: (file: File | null) => void
  /** Told when shrinking a chosen photo starts and ends, so the form can wait for it. */
  onBusy: (busy: boolean) => void
  required?: boolean
  /** Photo used when nothing is chosen (a member's profile photo). */
  currentUrl?: string | null
  wide?: boolean
}

/** Photo picker with a preview; the chosen picture is shrunk before it is kept. */
export function PhotoField({ id, label, hint, value, onChange, onBusy, required = false, currentUrl = null, wide = false }: PhotoFieldProps) {
  const [busy, setBusy] = useState(false)
  const [preview, setPreview] = useState<string | null>(null)
  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview)
  }, [preview])

  const choose = async (input: HTMLInputElement) => {
    const file = input.files?.[0]
    // Cleared so that choosing the same file again still counts as a change.
    input.value = ''
    if (!file) return
    setBusy(true)
    onBusy(true)
    try {
      const photo = await preparePhoto(file)
      setPreview(URL.createObjectURL(photo))
      onChange(photo)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'This photo could not be read.')
    } finally {
      setBusy(false)
      onBusy(false)
    }
  }

  const shown = value ? preview : currentUrl

  return (
    <Field label={label} htmlFor={id} required={required} wide={wide}>
      <input id={id} type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => choose(e.target)} className="peer sr-only" />
      <label
        htmlFor={id}
        className="flex cursor-pointer items-center gap-3 rounded-lg border border-dashed border-input bg-white p-3 transition-colors hover:border-primary hover:bg-accent/60 peer-focus-visible:border-ring peer-focus-visible:ring-[3px] peer-focus-visible:ring-ring/25"
      >
        <span className="flex h-16 w-14 shrink-0 items-center justify-center overflow-hidden rounded-md bg-accent text-primary">
          {shown ? <img src={shown} alt="" className="h-full w-full object-cover" /> : <ImagePlus className="h-5 w-5" />}
        </span>
        <span className="min-w-0 flex-1 text-sm">
          <span className="block truncate font-medium text-foreground">
            {busy ? 'Preparing photo...' : value ? value.name : currentUrl ? 'Using your profile photo' : 'Upload a photo'}
          </span>
          <span className="block text-xs text-muted-foreground">{hint}</span>
        </span>
        <span className="shrink-0 text-sm font-medium text-primary">{shown ? 'Change' : 'Browse'}</span>
      </label>
    </Field>
  )
}

/** Payment receipt picker (PDF or picture). */
export function DocumentField({ id, label, value, onChoose }: { id: string; label: string; value: File | null; onChoose: (file: File) => void }) {
  return (
    <Field label={label} htmlFor={id} wide>
      <input
        id={id}
        type="file"
        accept=".pdf,.jpg,.jpeg,.png"
        onChange={(e) => {
          const file = e.target.files?.[0]
          e.target.value = ''
          if (file) onChoose(file)
        }}
        className="peer sr-only"
      />
      <label
        htmlFor={id}
        className="flex cursor-pointer items-center gap-3 rounded-lg border border-dashed border-input bg-white px-4 py-3 transition-colors hover:border-primary hover:bg-accent/60 peer-focus-visible:border-ring peer-focus-visible:ring-[3px] peer-focus-visible:ring-ring/25"
      >
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent text-primary">
          <Upload className="h-4 w-4" />
        </span>
        <span className="min-w-0 flex-1 text-sm">
          <span className="block truncate font-medium text-foreground">{value ? value.name : 'Upload a receipt or screenshot'}</span>
          <span className="text-xs text-muted-foreground">PDF, JPG or PNG, up to 10 MB</span>
        </span>
        <span className="shrink-0 text-sm font-medium text-primary">{value ? 'Change' : 'Browse'}</span>
      </label>
    </Field>
  )
}
