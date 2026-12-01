import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, BookOpen, CheckCircle2, Clock, Compass } from 'lucide-react'
import { http } from '../api/http'
import { AppLayout } from '../components/AppLayout'
import { getCourseMedia, LEVEL_LABELS } from '../utils/courseMedia'

export function MyEnrollmentsPage() {
  const [enrollments, setEnrollments] = useState([])
  const [filter, setFilter] = useState('all') // all | active | completed
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    const loadEnrollments = async () => {
      setLoading(true)
      setError('')
      try {
        const res = await http.get('/enrollments/me')
        if (!active) return
        setEnrollments(res.data.data || [])
      } catch (err) {
        if (!active) return
        setError(
          err.response?.data?.error?.message ||
            'Impossible de charger vos formations inscrites.',
        )
      } finally {
        if (active) setLoading(false)
      }
    }

    loadEnrollments()
    return () => {
      active = false
    }
  }, [])

  const filtered = enrollments.filter((item) => {
    if (filter === 'active') return item.status === 'active'
    if (filter === 'completed') return item.status === 'completed'
    return true
  })

  const counts = {
    all: enrollments.length,
    active: enrollments.filter((e) => e.status === 'active').length,
    completed: enrollments.filter((e) => e.status === 'completed').length,
  }

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
              Mes formations
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Suivez votre progression et reprenez exactement là où vous vous êtes arrêté.
            </p>
          </div>
          <Link
            to="/catalogue"
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-500/20 transition hover:bg-indigo-700"
          >
            <Compass className="size-4" />
            Explorer le catalogue
          </Link>
        </div>

        {/* Filtres par statut */}
        <div className="flex flex-wrap gap-2">
          {[
            { key: 'all', label: `Toutes (${counts.all})` },
            { key: 'active', label: `En cours (${counts.active})` },
            { key: 'completed', label: `Terminées (${counts.completed})` },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFilter(tab.key)}
              className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
                filter === tab.key
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'border border-slate-200 bg-white text-slate-600 hover:border-indigo-300 hover:text-indigo-600'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {error && (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        )}

        {loading ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-52 animate-pulse rounded-2xl border border-slate-200/80 bg-white p-5"
              />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
            <BookOpen className="mx-auto size-11 text-slate-300" />
            <h2 className="mt-4 text-base font-bold text-slate-900">
              {enrollments.length === 0
                ? 'Aucune formation inscrite'
                : 'Aucune formation dans cet onglet'}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {enrollments.length === 0
                ? 'Explorez le catalogue public pour démarrer votre premier cours.'
                : 'Changez de filtre pour voir vos autres inscriptions.'}
            </p>
            {enrollments.length === 0 && (
              <Link
                to="/catalogue"
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                Voir les formations
                <ArrowRight className="size-4" />
              </Link>
            )}
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((enrollment) => {
              const course = enrollment.course || {}
              const media = getCourseMedia(course)
              return (
                <article
                  key={enrollment.id}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs transition hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md hover:shadow-indigo-500/5"
                >
                  {/* Photo de couverture du cours */}
                  <div className="relative h-40 overflow-hidden bg-slate-900">
                    <img
                      src={media.cover}
                      alt={course.title || 'Formation'}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <div className={`absolute inset-0 bg-gradient-to-tr ${media.overlay}`} />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/65 via-transparent to-transparent" />

                    <div className="absolute left-3.5 top-3.5 flex flex-wrap gap-1.5">
                      <span
                        className={`rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-bold ${media.pillText}`}
                      >
                        {media.label}
                      </span>
                      <span className="rounded-full bg-slate-950/65 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                        {LEVEL_LABELS[course.level] || 'Tous niveaux'}
                      </span>
                    </div>

                    <span
                      className={`absolute bottom-3 right-3.5 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold shadow-xs ${
                        enrollment.status === 'completed'
                          ? 'bg-emerald-500 text-white'
                          : 'bg-white/95 text-amber-700'
                      }`}
                    >
                      {enrollment.status === 'completed' ? (
                        <>
                          <CheckCircle2 className="size-3.5" />
                          Terminée
                        </>
                      ) : (
                        <>
                          <Clock className="size-3.5" />
                          En cours
                        </>
                      )}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <h2 className="line-clamp-2 text-base font-bold text-slate-900 group-hover:text-indigo-600">
                        {course.title || 'Formation'}
                      </h2>
                      <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-500">
                        {course.description || 'Accédez aux modules et leçons interactives.'}
                      </p>
                    </div>

                    <div className="mt-5 space-y-4">
                      <div>
                        <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
                          <span>Avancement</span>
                          <span className="text-indigo-600">{enrollment.progress_percent}%</span>
                        </div>
                        <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-violet-500 transition-all"
                            style={{ width: `${enrollment.progress_percent}%` }}
                          />
                        </div>
                      </div>

                      <Link
                        to={`/courses/${enrollment.course_id}`}
                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-600"
                      >
                        {enrollment.status === 'completed'
                          ? 'Revoir le cours'
                          : 'Reprendre le cours'}
                        <ArrowRight className="size-4" />
                      </Link>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </div>
    </AppLayout>
  )
}
