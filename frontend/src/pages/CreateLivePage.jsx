import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  Globe,
  Lock,
  Radio,
  ShieldCheck,
  Users,
} from 'lucide-react'
import { http } from '../api/http'
import { AppLayout } from '../components/AppLayout'

const QUICK_DURATIONS = [
  { label: '1 h', minutes: 60 },
  { label: '1 h 30', minutes: 90 },
  { label: '2 h', minutes: 120 },
  { label: '3 h', minutes: 180 },
]

const GUEST_MODES = [
  {
    value: 'enrolled_only',
    title: 'Aucun lien',
    description: 'Uniquement les apprenants inscrits à vos cours.',
    previewPill: null,
    icon: Lock,
  },
  {
    value: 'public_direct',
    title: 'Entrée libre',
    description: 'Nom et email, puis admission immédiate.',
    previewPill: 'Lien invité · entrée libre',
    icon: Globe,
  },
  {
    value: 'public_waiting_room',
    title: 'Salle d’attente',
    description: 'Vous acceptez chaque invité avant son entrée.',
    previewPill: 'Lien invité · validation requise',
    icon: ShieldCheck,
  },
]

function toDatetimeLocalValue(date) {
  const pad = (n) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours(),
  )}:${pad(date.getMinutes())}`
}

export function CreateLivePage() {
  const navigate = useNavigate()
  const currentUser = (() => {
    const raw = localStorage.getItem('user')
    return raw ? JSON.parse(raw) : null
  })()

  const [courses, setCourses] = useState([])
  const [courseId, setCourseId] = useState('')
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [startsAt, setStartsAt] = useState(() =>
    toDatetimeLocalValue(new Date(Date.now() + 10 * 60_000)),
  )
  const [endsAt, setEndsAt] = useState(() =>
    toDatetimeLocalValue(new Date(Date.now() + 70 * 60_000)),
  )
  const [capacity, setCapacity] = useState(30)
  const [accessType, setAccessType] = useState('enrolled_only')

  const [loadingCourses, setLoadingCourses] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    const loadMyCourses = async () => {
      try {
        const res = await http.get('/courses', {
          params: {
            per_page: 50,
            is_published: 'true',
            ...(currentUser?.id ? { teacher_id: currentUser.id } : {}),
          },
        })
        if (cancelled) return
        const list = res.data.courses || []
        setCourses(list)
        if (list[0]) setCourseId(list[0].id)
      } catch {
        if (!cancelled) setError('Impossible de charger vos cours publiés.')
      } finally {
        if (!cancelled) setLoadingCourses(false)
      }
    }
    loadMyCourses()
    return () => {
      cancelled = true
    }
  }, [currentUser?.id])

  const applyQuickDuration = (minutes) => {
    const start = new Date(startsAt)
    if (Number.isNaN(start.getTime())) return
    setEndsAt(toDatetimeLocalValue(new Date(start.getTime() + minutes * 60_000)))
  }

  const computedMinutes = (() => {
    const s = new Date(startsAt)
    const e = new Date(endsAt)
    if (Number.isNaN(s.getTime()) || Number.isNaN(e.getTime()) || e <= s) return 0
    return Math.round((e - s) / 60000)
  })()

  const durationLabel = (() => {
    if (computedMinutes <= 0) return 'Durée invalide'
    const h = Math.floor(computedMinutes / 60)
    const m = computedMinutes % 60
    if (h === 0) return `${m} min`
    return m === 0 ? `${h} h` : `${h} h ${m}`
  })()

  const selectedCourse = courses.find((c) => c.id === courseId)
  const selectedMode = GUEST_MODES.find((m) => m.value === accessType) || GUEST_MODES[0]

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)

    try {
      const response = await http.post('/teacher/lives', {
        course_id: courseId,
        title,
        description: description.trim() || undefined,
        starts_at: new Date(startsAt).toISOString(),
        ends_at: new Date(endsAt).toISOString(),
        capacity: Number(capacity),
        access_type: accessType,
      })
      navigate(`/formateur/directs/${response.data.data.id}`)
    } catch (err) {
      const fieldErrors = err.response?.data?.error?.details?.fieldErrors
      const firstField = fieldErrors ? Object.values(fieldErrors).flat()[0] : null
      setError(
        firstField || err.response?.data?.error?.message || 'Impossible de programmer la séance.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AppLayout>
      <div className="space-y-5">
        <div>
          <Link
            to="/formateur/directs"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:border-indigo-300 hover:text-indigo-600"
          >
            <ArrowLeft className="size-3.5" />
            Retour à mes directs
          </Link>
        </div>

        <div className="grid items-start gap-6 lg:grid-cols-12">
        {/* FORMULAIRE DE PROGRAMMATION */}
        <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8 lg:col-span-8">
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Programmer un direct
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Le cours doit être publié. Vous pourrez ouvrir la salle et partager le lien d&apos;invitation depuis la fiche du direct.
          </p>

          {error && (
            <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            {/* Cours concerné */}
            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700">
                Cours concerné
              </label>
              <select
                required
                disabled={loadingCourses}
                value={courseId}
                onChange={(e) => setCourseId(e.target.value)}
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
              >
                {courses.length === 0 ? (
                  <option value="">Aucun cours publié trouvé</option>
                ) : (
                  courses.map((course) => (
                    <option key={course.id} value={course.id}>
                      {course.title}
                    </option>
                  ))
                )}
              </select>
            </div>

            {/* Titre */}
            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700">
                Titre de la séance
              </label>
              <input
                type="text"
                required
                minLength={3}
                maxLength={160}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ex. Atelier pratique Hooks & API REST"
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            {/* Description avec compteur 0/5000 */}
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label className="text-xs font-bold text-slate-700">
                  Consignes ou description <span className="font-normal text-slate-400">(facultatif)</span>
                </label>
                <span className="text-[11px] font-medium text-slate-400">
                  {description.length}/5000
                </span>
              </div>
              <textarea
                rows={3}
                maxLength={5000}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Objectifs de la séance, prérequis ou questions à préparer..."
                className="w-full rounded-xl border border-slate-200 bg-white p-3.5 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            {/* Dates début / fin + durées rapides */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-700">
                  Début de la séance
                </label>
                <input
                  type="datetime-local"
                  required
                  value={startsAt}
                  onChange={(e) => setStartsAt(e.target.value)}
                  className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-700">
                  Fin de la séance
                </label>
                <input
                  type="datetime-local"
                  required
                  value={endsAt}
                  onChange={(e) => setEndsAt(e.target.value)}
                  className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-slate-50 p-3.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold text-slate-600">Durée rapide :</span>
                {QUICK_DURATIONS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => applyQuickDuration(preset.minutes)}
                    className={`rounded-lg border px-3 py-1 text-xs font-semibold transition ${
                      computedMinutes === preset.minutes
                        ? 'border-indigo-500 bg-indigo-600 text-white'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-indigo-300'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
              <span className="rounded-full bg-indigo-100 px-3 py-1 text-xs font-bold text-indigo-700">
                {durationLabel}
              </span>
            </div>

            {/* Nombre de places */}
            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700">
                Nombre de places
              </label>
              <input
                type="number"
                required
                min={1}
                max={30}
                value={capacity}
                onChange={(e) => setCapacity(e.target.value)}
                className="h-11 w-40 rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-semibold text-slate-900 outline-none focus:border-indigo-500"
              />
              <p className="mt-1 text-[11px] text-slate-400">
                Entre 1 et 30 participants, invités compris.
              </p>
            </div>

            {/* Lien pour les invités (3 modes) */}
            <div>
              <p className="text-xs font-bold text-slate-700">Lien pour les invités</p>
              <p className="mt-0.5 text-[11px] text-slate-500">
                Choisissez qui peut assister au direct sans compte Cours-Alygne.
              </p>
              <div className="mt-3 grid gap-3 sm:grid-cols-3">
                {GUEST_MODES.map((mode) => {
                  const Icon = mode.icon
                  const active = accessType === mode.value
                  return (
                    <button
                      key={mode.value}
                      type="button"
                      onClick={() => setAccessType(mode.value)}
                      className={`flex flex-col items-start rounded-2xl border p-4 text-left transition ${
                        active
                          ? 'border-indigo-500 bg-indigo-50/70 ring-2 ring-indigo-500/20'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <span
                        className={`grid size-8 place-items-center rounded-xl ${
                          active ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        <Icon className="size-4" />
                      </span>
                      <p className="mt-3 text-xs font-extrabold text-slate-900">{mode.title}</p>
                      <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
                        {mode.description}
                      </p>
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-5">
              <Link
                to="/formateur/directs"
                className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Annuler
              </Link>
              <button
                type="submit"
                disabled={submitting || !courseId}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#5b4df6] to-[#7456f8] px-6 py-2.5 text-xs font-bold text-white shadow-md shadow-indigo-500/25 transition hover:brightness-110 disabled:opacity-50"
              >
                <Radio className="size-4" />
                {submitting ? 'Programmation...' : 'Programmer la séance'}
              </button>
            </div>
          </form>
        </section>

        {/* SIDEBAR DROITE : APERÇU APPRENANT EN DIRECT + CHECKLIST */}
        <aside className="space-y-5 lg:sticky lg:top-20 lg:col-span-4">
          <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm">
            <p className="text-[10px] font-bold uppercase tracking-widest text-indigo-600">
              Aperçu apprenant
            </p>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-bold text-indigo-700">
                Bientôt
              </span>
              {selectedMode.previewPill && (
                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                  {selectedMode.previewPill}
                </span>
              )}
            </div>

            <h2 className="mt-3 text-base font-extrabold text-slate-900">
              {title.trim() || 'Titre de votre séance'}
            </h2>
            <p className="mt-1 text-xs font-medium text-indigo-600">
              {selectedCourse?.title || 'Sélectionnez un cours'}
            </p>

            <div className="mt-4 space-y-2 border-t border-slate-100 pt-4 text-xs text-slate-600">
              <p className="flex items-center gap-2">
                <Calendar className="size-3.5 text-slate-400" />
                {startsAt
                  ? new Date(startsAt).toLocaleString('fr-FR', {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    })
                  : '—'}
              </p>
              <p className="flex items-center gap-2">
                <Clock className="size-3.5 text-slate-400" />
                Durée prévue : <strong>{durationLabel}</strong>
              </p>
              <p className="flex items-center gap-2">
                <Users className="size-3.5 text-slate-400" />
                <strong>{capacity}</strong> places disponibles
              </p>
            </div>
          </div>

          <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm">
            <h3 className="text-sm font-extrabold text-slate-900">
              Prêt pour une classe fluide ?
            </h3>
            <ul className="mt-3 space-y-2.5 text-xs text-slate-600">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-500" />
                <span>Testez le partage d&apos;écran avant le début.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-500" />
                <span>Utilisez un casque pour éviter l&apos;écho.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-500" />
                <span>La salle est limitée à 30 participants, invités compris.</span>
              </li>
            </ul>
          </div>
        </aside>
        </div>
      </div>
    </AppLayout>
  )
}
