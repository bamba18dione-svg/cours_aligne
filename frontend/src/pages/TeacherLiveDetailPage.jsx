import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Calendar,
  Check,
  Clock,
  Copy,
  Link2,
  PhoneOff,
  Play,
  Radio,
  Users,
  XCircle,
} from 'lucide-react'
import { http } from '../api/http'
import { AppLayout } from '../components/AppLayout'

const MODE_DESCRIPTIONS = {
  enrolled_only: 'Uniquement les apprenants inscrits à vos cours',
  public_direct: 'Entrée libre (nom + email, admission immédiate)',
  public_waiting_room: 'Salle d’attente avec validation manuelle',
}

export function TeacherLiveDetailPage() {
  const { liveId } = useParams()
  const navigate = useNavigate()

  const [live, setLive] = useState(null)
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [copied, setCopied] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    const loadDetail = async () => {
      setLoading(true)
      setError('')
      try {
        const res = await http.get(`/teacher/lives/${liveId}`)
        if (cancelled) return
        setLive(res.data.data.live)
        setRequests(res.data.data.requests || [])
      } catch (err) {
        if (cancelled) return
        setError(err.response?.data?.error?.message || 'Séance introuvable.')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    loadDetail()
    return () => {
      cancelled = true
    }
  }, [liveId])

  const handleAction = async (endpoint) => {
    setBusy(true)
    setError('')
    try {
      const res = await http.post(`/lives/${liveId}/${endpoint}`)
      setLive((prev) => ({ ...prev, ...res.data.data }))
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Action impossible.')
    } finally {
      setBusy(false)
    }
  }

  const inviteUrl = live ? `${window.location.origin}/live/${live.public_token}` : ''

  const handleCopy = async () => {
    if (!inviteUrl) return
    await navigator.clipboard.writeText(inviteUrl)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  if (loading) {
    return (
      <AppLayout>
        <div className="flex min-h-[50vh] items-center justify-center text-sm font-semibold text-slate-500">
          Chargement de la séance...
        </div>
      </AppLayout>
    )
  }

  if (!live) {
    return (
      <AppLayout>
        <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 p-6">
          <p className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
            {error || 'Séance introuvable.'}
          </p>
          <Link to="/formateur/directs" className="text-xs font-bold text-indigo-600 hover:underline">
            ← Retour à mes directs
          </Link>
        </div>
      </AppLayout>
    )
  }

  const approvedGuests = requests.filter((r) => r.status === 'approved')
  const reservedCount = live.reserved_count ?? approvedGuests.length
  const availableSeats = Math.max(0, live.capacity - reservedCount)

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
        <div className="space-y-6 lg:col-span-8">
          {/* En-tête de pilotage */}
          <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                live.status === 'live'
                  ? 'bg-rose-50 text-rose-700'
                  : live.status === 'scheduled'
                    ? 'bg-indigo-50 text-indigo-700'
                    : 'bg-slate-100 text-slate-600'
              }`}
            >
              {live.status === 'live' && <Radio className="size-3.5 animate-pulse" />}
              {live.status === 'live'
                ? 'En direct'
                : live.status === 'scheduled'
                  ? 'Programmée'
                  : live.status === 'cancelled'
                    ? 'Annulée'
                    : 'Terminée'}
            </span>

            <h1 className="mt-3 text-2xl font-extrabold text-slate-900">{live.title}</h1>
            <p className="mt-1 text-xs font-semibold text-indigo-600">
              {live.course?.title || 'Cours'}
            </p>
            {live.description && (
              <p className="mt-3 whitespace-pre-line text-sm text-slate-600">{live.description}</p>
            )}

            {error && (
              <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700">
                {error}
              </div>
            )}

            {/* Boutons de cycle de vie */}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              {live.status === 'scheduled' && (
                <>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleAction('start')}
                    className="inline-flex h-11 items-center gap-2 rounded-xl bg-rose-600 px-5 text-xs font-bold text-white shadow-md shadow-rose-600/25 transition hover:bg-rose-700 disabled:opacity-50"
                  >
                    <Play className="size-4" />
                    Démarrer le direct
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleAction('cancel')}
                    className="inline-flex h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 transition hover:border-rose-200 hover:text-rose-600"
                  >
                    <XCircle className="size-4" />
                    Annuler la séance
                  </button>
                </>
              )}

              {live.status === 'live' && (
                <>
                  <button
                    type="button"
                    onClick={() => navigate(`/live/${live.public_token}`)}
                    className="inline-flex h-11 items-center gap-2 rounded-xl bg-gradient-to-r from-[#5b4df6] to-[#7456f8] px-5 text-xs font-bold text-white shadow-md shadow-indigo-500/25 transition hover:brightness-110"
                  >
                    <Radio className="size-4" />
                    Entrer dans la salle
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleAction('end')}
                    className="inline-flex h-11 items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 text-xs font-bold text-rose-700 transition hover:bg-rose-100"
                  >
                    <PhoneOff className="size-4" />
                    Terminer
                  </button>
                </>
              )}

              {(live.status === 'ended' || live.status === 'cancelled') && (
                <p className="text-xs font-medium text-slate-500">
                  La salle est fermée et ne peut plus être rejointe.
                </p>
              )}
            </div>
          </section>

          {/* Lien d'invitation */}
          <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm">
            <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              <Link2 className="size-3.5" />
              Invitation extérieure
            </p>
            <h2 className="mt-1 text-base font-extrabold text-slate-900">
              Lien d&apos;invitation du direct
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              {MODE_DESCRIPTIONS[live.access_type]} · {approvedGuests.length} invité(s) admis.
            </p>

            <div className="mt-4 flex flex-col gap-2 sm:flex-row">
              <input
                type="text"
                readOnly
                value={inviteUrl}
                className="h-10 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-mono text-slate-700"
              />
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-4 text-xs font-bold text-white transition hover:bg-indigo-600"
              >
                {copied ? <Check className="size-3.5 text-emerald-400" /> : <Copy className="size-3.5" />}
                {copied ? 'Copié !' : 'Copier le lien'}
              </button>
            </div>
          </section>

          {/* Admissions / Places réservées */}
          <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Admissions
                </p>
                <h2 className="mt-1 text-base font-extrabold text-slate-900">
                  Places réservées ({reservedCount}/{live.capacity})
                </h2>
              </div>
            </div>

            {approvedGuests.length === 0 ? (
              <p className="mt-4 text-xs text-slate-400">
                Aucun invité n&apos;a encore rejoint via le lien d&apos;invitation.
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-slate-100">
                {approvedGuests.map((guest) => (
                  <li key={guest.id} className="flex items-center justify-between py-2.5 text-xs">
                    <div>
                      <p className="font-bold text-slate-800">{guest.guest_name}</p>
                      {guest.guest_email && (
                        <p className="text-[11px] text-slate-400">{guest.guest_email}</p>
                      )}
                    </div>
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700">
                      Admis
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        {/* SIDEBAR COMPTEURS */}
        <aside className="space-y-5 lg:col-span-4">
          <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm">
            <h2 className="text-sm font-extrabold text-slate-900">Déroulement de la séance</h2>
            <div className="mt-4 space-y-3 text-xs text-slate-600">
              <p className="flex items-center gap-2">
                <Calendar className="size-4 text-indigo-500" />
                <span>
                  Début :{' '}
                  <strong>
                    {live.starts_at
                      ? new Date(live.starts_at).toLocaleString('fr-FR', {
                          dateStyle: 'medium',
                          timeStyle: 'short',
                        })
                      : '—'}
                  </strong>
                </span>
              </p>
              <p className="flex items-center gap-2">
                <Clock className="size-4 text-indigo-500" />
                <span>
                  Fin prévue :{' '}
                  <strong>
                    {live.ends_at
                      ? new Date(live.ends_at).toLocaleString('fr-FR', {
                          dateStyle: 'medium',
                          timeStyle: 'short',
                        })
                      : '—'}
                  </strong>
                </span>
              </p>
            </div>

            <div className="mt-5 grid grid-cols-3 divide-x divide-slate-200 rounded-2xl bg-slate-50 py-3.5 text-center">
              <div>
                <p className="text-lg font-extrabold text-indigo-600">{reservedCount}</p>
                <p className="text-[10px] font-semibold uppercase text-slate-400">Réservées</p>
              </div>
              <div>
                <p className="text-lg font-extrabold text-slate-900">{live.capacity}</p>
                <p className="text-[10px] font-semibold uppercase text-slate-400">Capacité</p>
              </div>
              <div>
                <p className="text-lg font-extrabold text-emerald-600">{availableSeats}</p>
                <p className="text-[10px] font-semibold uppercase text-slate-400">Libres</p>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-slate-200/80 bg-white p-5 text-xs text-slate-500 shadow-sm">
            <p className="flex items-center gap-2 font-bold text-slate-800">
              <Users className="size-4 text-indigo-500" />
              Capacité maîtrisée
            </p>
            <p className="mt-1.5 leading-relaxed">
              Le backend bloque automatiquement les nouvelles entrées dès que les{' '}
              <strong>{live.capacity} places</strong> sont occupées.
            </p>
          </div>
        </aside>
        </div>
      </div>
    </AppLayout>
  )
}
