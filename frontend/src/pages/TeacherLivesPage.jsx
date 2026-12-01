import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  Calendar,
  Clock,
  Plus,
  Radio,
  Users,
} from 'lucide-react'
import { http } from '../api/http'
import { AppLayout } from '../components/AppLayout'

const STATUS_BADGES = {
  scheduled: { label: 'Programmée', cls: 'bg-indigo-50 text-indigo-700 ring-indigo-200' },
  live: { label: 'En direct', cls: 'bg-rose-50 text-rose-700 ring-rose-200' },
  ended: { label: 'Terminée', cls: 'bg-slate-100 text-slate-600 ring-slate-200' },
  cancelled: { label: 'Annulée', cls: 'bg-amber-50 text-amber-700 ring-amber-200' },
}

function formatDuration(startsAt, endsAt) {
  if (!startsAt || !endsAt) return '1 h'
  const diffMin = Math.max(1, Math.round((new Date(endsAt) - new Date(startsAt)) / 60000))
  const hours = Math.floor(diffMin / 60)
  const mins = diffMin % 60
  if (hours === 0) return `${mins} min`
  return mins === 0 ? `${hours} h` : `${hours} h ${mins}`
}

export function TeacherLivesPage() {
  const navigate = useNavigate()
  const [lives, setLives] = useState([])
  const [summary, setSummary] = useState({ scheduled: 0, live: 0, ended: 0, max_capacity: 30 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    const fetchLives = async () => {
      setLoading(true)
      setError('')
      try {
        const res = await http.get('/teacher/lives')
        if (cancelled) return
        setLives(res.data.data.lives || [])
        setSummary(res.data.data.summary || { scheduled: 0, live: 0, ended: 0, max_capacity: 30 })
      } catch (err) {
        if (cancelled) return
        if (err.response?.status === 401) {
          navigate('/login', { replace: true })
          return
        }
        setError(err.response?.data?.error?.message || 'Impossible de charger vos directs.')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    fetchLives()
    return () => {
      cancelled = true
    }
  }, [navigate])

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-indigo-600">
              Résumé des séances
            </p>
            <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Mes cours en direct
            </h1>
          </div>
          <Link
            to="/formateur/directs/creer"
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#5b4df6] to-[#7456f8] px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-indigo-500/25 transition hover:brightness-110"
          >
            <Plus className="size-4" />
            Programmer un direct
          </Link>
        </div>

        {/* KPI Summary Banner */}
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
            <p className="text-xs font-semibold text-slate-500">Séances programmées</p>
            <p className="mt-2 text-3xl font-extrabold text-indigo-600">{summary.scheduled}</p>
          </div>
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
            <p className="text-xs font-semibold text-slate-500">En cours maintenant</p>
            <p className="mt-2 text-3xl font-extrabold text-rose-600">{summary.live}</p>
          </div>
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
            <p className="text-xs font-semibold text-slate-500">Capacité par salle</p>
            <p className="mt-2 text-3xl font-extrabold text-slate-900">
              {summary.max_capacity} <span className="text-sm font-semibold text-slate-400">places max</span>
            </p>
          </div>
        </div>

        {error && (
          <div className="mt-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
            {error}
          </div>
        )}

        {/* Session Calendar List */}
        <section className="mt-8">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Votre calendrier
          </p>

          {loading ? (
            <div className="mt-4 space-y-3">
              {[1, 2].map((n) => (
                <div key={n} className="h-24 animate-pulse rounded-2xl border border-slate-200 bg-white" />
              ))}
            </div>
          ) : lives.length === 0 ? (
            <div className="mt-4 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
              <Radio className="mx-auto size-10 text-slate-300" />
              <h2 className="mt-3 text-base font-bold text-slate-800">
                Aucune séance en direct programmée
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Programmez votre premier cours en direct avec lien d&apos;invitation et salle d&apos;attente.
              </p>
              <Link
                to="/formateur/directs/creer"
                className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-indigo-700"
              >
                <Plus className="size-4" />
                Programmer un direct
              </Link>
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              {lives.map((session) => {
                const badge = STATUS_BADGES[session.status] || STATUS_BADGES.ended
                const startDate = session.starts_at ? new Date(session.starts_at) : null
                const endDate = session.ends_at ? new Date(session.ends_at) : null

                return (
                  <article
                    key={session.id}
                    className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:border-indigo-200 sm:flex-row sm:items-center"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ring-1 ${badge.cls}`}
                        >
                          {session.status === 'live' && <Radio className="size-3 animate-pulse" />}
                          {badge.label}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                          <Users className="size-3" />
                          {session.reserved_count ?? 0}/{session.capacity} places
                        </span>
                      </div>

                      <h2 className="text-base font-extrabold text-slate-900">{session.title}</h2>
                      <p className="text-xs font-medium text-indigo-600">
                        {session.course?.title || 'Cours associé'}
                      </p>

                      {startDate && (
                        <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-slate-500">
                          <span className="inline-flex items-center gap-1.5">
                            <Calendar className="size-3.5 text-slate-400" />
                            {startDate.toLocaleDateString('fr-FR', {
                              weekday: 'short',
                              day: 'numeric',
                              month: 'long',
                            })}
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <Clock className="size-3.5 text-slate-400" />
                            {startDate.toLocaleTimeString('fr-FR', {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                            {endDate
                              ? `–${endDate.toLocaleTimeString('fr-FR', {
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })}`
                              : ''}{' '}
                            · {formatDuration(session.starts_at, session.ends_at)}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      {session.status === 'live' && (
                        <Link
                          to={`/live/${session.public_token}`}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-rose-700"
                        >
                          <Radio className="size-3.5" />
                          Entrer
                        </Link>
                      )}
                      <Link
                        to={`/formateur/directs/${session.id}`}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 transition hover:border-indigo-300 hover:text-indigo-600"
                      >
                        Détails
                        <ArrowRight className="size-3.5" />
                      </Link>
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </section>
      </div>
    </AppLayout>
  )
}
