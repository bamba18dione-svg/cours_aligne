export const LEVEL_LABELS = {
  debutant: 'Débutant',
  intermediaire: 'Intermédiaire',
  avance: 'Avancé',
}

const TOPIC_PHOTOS = [
  {
    match: /(react|frontend|vue|angular|interface|tailwind|css)/i,
    cover:
      'https://images.unsplash.com/photo-1633356122544-f134324a6cee?auto=format&fit=crop&w=1000&q=80',
  },
  {
    match: /(node|express|api|backend|nest|typescript|javascript)/i,
    cover:
      'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1000&q=80',
  },
  {
    match: /(sql|mysql|postgres|base|database|donn)/i,
    cover:
      'https://images.unsplash.com/photo-1544383835-bda2bc66a55d?auto=format&fit=crop&w=1000&q=80',
  },
  {
    match: /(python|data|ia|machine|analytics|bi|stat)/i,
    cover:
      'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1000&q=80',
  },
  {
    match: /(sécur|secur|auth|jwt|docker|devops|cloud|linux)/i,
    cover:
      'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1000&q=80',
  },
  {
    match: /(design|ux|ui|figma|produit|gestion|projet|agile)/i,
    cover:
      'https://images.unsplash.com/photo-1522542550221-31fd19575a2d?auto=format&fit=crop&w=1000&q=80',
  },
  {
    match: /(mobile|flutter|android|ios)/i,
    cover:
      'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?auto=format&fit=crop&w=1000&q=80',
  },
]

const CATEGORY_FALLBACKS = {
  Dev: {
    label: 'Développement',
    pill: 'bg-indigo-50 text-indigo-700',
    pillText: 'text-indigo-700',
    avatarBg: 'bg-gradient-to-br from-indigo-500 to-violet-600',
    roleSubtitle: 'Formateur développement web',
    cover:
      'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1000&q=80',
    overlay: 'from-indigo-950/65 via-violet-900/30 to-indigo-500/20',
  },
  Data: {
    label: 'Data & IA',
    pill: 'bg-emerald-50 text-emerald-700',
    pillText: 'text-emerald-700',
    avatarBg: 'bg-gradient-to-br from-emerald-500 to-teal-600',
    roleSubtitle: 'Formateur data & analytique',
    cover:
      'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1000&q=80',
    overlay: 'from-emerald-950/65 via-teal-900/30 to-emerald-500/20',
  },
  other: {
    label: 'Métiers & Pratique',
    pill: 'bg-slate-100 text-slate-700',
    pillText: 'text-slate-700',
    avatarBg: 'bg-gradient-to-br from-slate-600 to-slate-800',
    roleSubtitle: 'Formateur certifié',
    cover:
      'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1000&q=80',
    overlay: 'from-slate-950/65 via-slate-800/30 to-indigo-500/20',
  },
}

export function getCourseMedia(course) {
  const category = course?.category || 'other'
  const base = CATEGORY_FALLBACKS[category] || CATEGORY_FALLBACKS.other
  const haystack = `${course?.title || ''} ${course?.description || ''}`
  const matched = TOPIC_PHOTOS.find((item) => item.match.test(haystack))

  return {
    ...base,
    cover: course?.thumbnail_url || matched?.cover || base.cover,
  }
}

export function getInitials(name) {
  if (!name) return 'CA'
  const parts = name.trim().split(/\s+/)
  return parts
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('')
}
