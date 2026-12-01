import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  CheckCircle2,
  Laptop,
  LogOut,
  Save,
  ShieldCheck,
  Trash2,
  User as UserIcon,
} from 'lucide-react'
import { http } from '../api/http'
import { AppLayout } from '../components/AppLayout'

const ROLE_LABELS = {
  learner: 'Apprenant',
  teacher: 'Formateur',
  admin: 'Administrateur',
}

function formatDate(value) {
  if (!value) return '—'
  return new Date(value).toLocaleString('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function ProfilePage() {
  const navigate = useNavigate()
  const [profile, setProfile] = useState(null)
  const [name, setName] = useState('')
  const [sessions, setSessions] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [feedback, setFeedback] = useState('')
  const [error, setError] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    let active = true
    const fetchProfileData = async () => {
      setLoading(true)
      setError('')
      try {
        const [meRes, sessionsRes] = await Promise.all([
          http.get('/auth/me'),
          http.get('/auth/sessions'),
        ])
        if (!active) return
        const meData = meRes.data.data
        setProfile(meData)
        setName(meData?.name || '')
        setSessions(sessionsRes.data.data || [])
      } catch (err) {
        if (!active) return
        setError(
          err.response?.data?.error?.message || 'Impossible de charger les informations du profil.',
        )
      } finally {
        if (active) setLoading(false)
      }
    }

    fetchProfileData()
    return () => {
      active = false
    }
  }, [refreshKey])

  const handleSaveProfile = async (e) => {
    e.preventDefault()
    if (name.trim().length < 2) {
      setError('Le nom doit contenir au moins 2 caractères.')
      return
    }
    setSaving(true)
    setError('')
    setFeedback('')
    try {
      const res = await http.patch('/auth/profile', { name: name.trim() })
      const updated = res.data.data
      setProfile(updated)
      localStorage.setItem('user', JSON.stringify(updated))
      setFeedback('Votre profil a bien été mis à jour.')
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Erreur lors de la mise à jour du profil.')
    } finally {
      setSaving(false)
    }
  }

  const handleRevokeSession = async (sessionId) => {
    setError('')
    setFeedback('')
    try {
      await http.delete(`/auth/sessions/${sessionId}`)
      setFeedback('Session révoquée avec succès.')
      setRefreshKey((k) => k + 1)
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Impossible de révoquer cette session.')
    }
  }

  const handleLogoutAll = async () => {
    setError('')
    try {
      await http.post('/auth/logout-all')
    } catch {
      // Nettoyage local même en cas d'erreur
    } finally {
      localStorage.removeItem('access_token')
      localStorage.removeItem('refresh_token')
      localStorage.removeItem('user')
      navigate('/login', { replace: true })
    }
  }

  return (
    <AppLayout>
      <div className="mx-auto max-w-4xl space-y-6">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">Mon profil</h1>
          <p className="mt-1 text-sm text-slate-500">
            Gérez vos informations personnelles et vos sessions connectées.
          </p>
        </div>

        {feedback && (
          <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
            <CheckCircle2 className="size-4 shrink-0" />
            {feedback}
          </div>
        )}
        {error && (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        )}

        {loading ? (
          <div className="h-56 animate-pulse rounded-2xl border border-slate-200/80 bg-white" />
        ) : (
          <>
            {/* Informations personnelles */}
            <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
              <div className="flex flex-wrap items-center gap-4 border-b border-slate-100 pb-5">
                <div className="grid size-14 place-items-center rounded-2xl bg-gradient-to-br from-[#5b4df6] to-[#7c3aed] text-xl font-extrabold text-white shadow-md shadow-indigo-500/20">
                  {(profile?.name || 'U')[0].toUpperCase()}
                </div>
                <div>
                  <h2 className="text-lg font-bold text-slate-900">{profile?.name}</h2>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
                    <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 font-semibold text-indigo-700">
                      {ROLE_LABELS[profile?.role] || profile?.role}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 font-semibold text-emerald-700">
                      <ShieldCheck className="size-3.5" />
                      {profile?.email_verified_at ? 'Email vérifié' : 'Email non vérifié'}
                    </span>
                  </div>
                </div>
              </div>

              <form onSubmit={handleSaveProfile} className="mt-5 space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                      Nom complet
                    </label>
                    <div className="relative">
                      <UserIcon className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                      Adresse email
                    </label>
                    <input
                      type="email"
                      disabled
                      value={profile?.email || ''}
                      className="w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-500"
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
                  >
                    <Save className="size-4" />
                    {saving ? 'Enregistrement...' : 'Enregistrer les modifications'}
                  </button>
                </div>
              </form>
            </section>

            {/* Sessions actives */}
            <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">Sessions actives</h2>
                  <p className="text-sm text-slate-500">
                    Appareils actuellement connectés à votre compte.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleLogoutAll}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-bold text-rose-700 transition hover:bg-rose-100"
                >
                  <LogOut className="size-3.5" />
                  Déconnecter tous les appareils
                </button>
              </div>

              <div className="mt-5 space-y-3">
                {sessions.length === 0 ? (
                  <p className="text-sm text-slate-500">Aucune session active trouvée.</p>
                ) : (
                  sessions.map((session) => (
                    <div
                      key={session.session_id}
                      className="flex flex-col gap-3 rounded-xl border border-slate-200/80 p-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex items-start gap-3">
                        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-slate-100 text-slate-600">
                          <Laptop className="size-5" />
                        </span>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="text-sm font-semibold text-slate-900">
                              {session.is_current ? 'Cet appareil' : 'Appareil connecté'}
                            </p>
                            {session.is_current && (
                              <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700">
                                Session actuelle
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 truncate text-xs text-slate-500">
                            IP : {session.ip_address || 'Inconnue'} • Dernière activité :{' '}
                            {formatDate(session.last_used_at)}
                          </p>
                          {session.user_agent && (
                            <p className="mt-0.5 line-clamp-1 text-[11px] text-slate-400">
                              {session.user_agent}
                            </p>
                          )}
                        </div>
                      </div>

                      {!session.is_current && (
                        <button
                          type="button"
                          onClick={() => handleRevokeSession(session.session_id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:border-rose-300 hover:text-rose-600"
                        >
                          <Trash2 className="size-3.5" />
                          Révoquer
                        </button>
                      )}
                    </div>
                  ))
                )}
              </div>
            </section>
          </>
        )}
      </div>
    </AppLayout>
  )
}
