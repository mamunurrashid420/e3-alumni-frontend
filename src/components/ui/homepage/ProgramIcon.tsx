import { BookOpen, GraduationCap, Heart, Laptop, Phone, Trophy, Users } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { ProgramIconKey } from '@/types/api'

const LUCIDE_ICONS: Record<Exclude<ProgramIconKey, 'a-plus'>, LucideIcon> = {
  'graduation-cap': GraduationCap,
  heart: Heart,
  'book-open': BookOpen,
  phone: Phone,
  trophy: Trophy,
  users: Users,
  laptop: Laptop,
}

/** The icon chosen for a program card in the admin; "a-plus" is the "A+" text badge. */
export function ProgramIcon({ icon }: { icon: ProgramIconKey }) {
  if (icon === 'a-plus') {
    return <div className="w-full h-full flex items-center justify-center text-white font-bold text-2xl">A+</div>
  }

  const Icon = LUCIDE_ICONS[icon] ?? GraduationCap
  return <Icon className="w-full h-full" />
}
