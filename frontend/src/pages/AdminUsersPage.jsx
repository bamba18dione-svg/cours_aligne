import { useEffect, useState } from 'react'
import { KeyRound, Search, Shield, UserCheck, UserX } from 'lucide-react'
import { http } from '../api/http'
import { AppLayout } from '../components/AppLayout'

const ROLE_OPTIONS = [
  { value: '', label: 'Tous les rôles' },
  { value: 'learner', label: 'Apprenants' },
  { value: 'teacher', label: 'Formateurs' },
  { value: 'admin', label: 'Administrateurs' },
]

export function AdminUsersPage() {
  const currentUser = (() => {
    const raw = localStorage.getItem('user')
    return raw ? JSON.parse(raw) : null
  })()

  const [users, setUsers] = useState([])
  const [meta, setMeta] = useState({ page: 1, total_pages: 1, total: 0 })
  const [page, setPage] = useState(1)
  const [roleFilter, setRoleFilter] = useState('')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [busyId, setBusyId] = useState(null)
  const [feedback, setFeedback] = useState('')
  const [error, setError] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    let active = true
    const fetchUsers = async () => {
      setLoading(true)
      setError('')
      try {
        const params = new URLSearchParams({ page: String(page), per_page: '12' })
        if (roleFilter) params.set('role', roleFilter)
        if (search.trim()) params.set('search', search.trim())

        const res = await http.get(`/users?${params.toString()}`)
        if (!active) return
        setUsers(res.data.data || [])
        setMeta(res.data.meta || { page: 1, total_pages: 1, total: 0 })
      } catch (err) {
        if (!active) return
        setError(
          err.response?.data?.error?.message ||
            'Impossible de charger la liste des utilisateurs.',
        )
      } finally {
        if (active) setLoading(false)
      }
    }

    fetchUsers()
    return () => {
      active = false
    }
  }, [page, roleFilter, search, refreshKey])

  const handleRoleChange = async (userId, newRole) => {
    setBusyId(userId)
    setError('')
    setFeedback('')
    try {
      await http.patch(`/users/${userId}/role`, { role: newRole })
      setFeedback('Rôle mis à jour avec succès.')
      setRefreshKey((k) => k + 1)
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Impossible de modifier ce rôle.')
    } finally {
      setBusyId(null)
    }
  }

  const handleToggleActive = async (account) => {
    setBusyId(account.id)
    setError('')
    setFeedback('')
    try {
      await http.patch(`/users/${account.id}/active`, { is_active: !account.is_active })
      setFeedback(
        account.is_active ? 'Compte désactivé avec succès.' : 'Compte réactivé avec succès.',
      )
      setRefreshKey((k) => k + 1)
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Impossible de changer le statut.')
    } finally {
      setBusyId(null)
    }
  }

  const handleRevokeSessions = async (userId) => {
    setBusyId(userId)
    setError('')
    setFeedback('')
    try {
      await http.post(`/users/${userId}/revoke-sessions`)
      setFeedback('Toutes les sessions actives de cet utilisateur ont été révoquées.')
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Erreur lors de la révocation des sessions.')
    } finally {
      setBusyId(null)
    }
  }

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-indigo-600">
              <Shield className="size-3.5" />
              Administration
            </div>
            <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900">
              Gestion des utilisateurs
            </h1>
            <p className="mt-0.5 text-sm text-slate-500">
              {meta.total} compte{meta.total > 1 ? 's' : ''} enregistré{meta.total > 1 ? 's' : ''}.
            </p>
          </div>
        </div>

        {/* Filtres */}
        <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setPage(1)
                setSearch(e.target.value)
              }}
              placeholder="Rechercher par nom ou email..."
              className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <select
            value={roleFilter}
            onChange={(e) => {
              setPage(1)
              setRoleFilter(e.target.value)
            }}
            className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 focus:border-indigo-500 focus:outline-none"
          >
            {ROLE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {feedback && (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
            {feedback}
          </div>
        )}
        {error && (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        )}

        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Utilisateur</th>
                  <th className="px-5 py-3.5">Rôle</th>
                  <th className="px-5 py-3.5">Statut</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={4} className="px-5 py-10 text-center text-sm text-slate-500">
                      Chargement des comptes...
                    </td>
                  </tr>
                ) : users.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-5 py-10 text-center text-sm text-slate-500">
                      Aucun utilisateur ne correspond à votre recherche.
                    </td>
                  </tr>
                ) : (
                  users.map((account) => {
                    const isSelf = account.id === currentUser?.id
                    const isBusy = busyId === account.id
                    return (
                      <tr key={account.id} className="hover:bg-slate-50/60">
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-700">
                              {(account.name || '?')[0].toUpperCase()}
                            </span>
                            <div>
                              <p className="font-semibold text-slate-900">
                                {account.name}{' '}
                                {isSelf && (
                                  <span className="ml-1 rounded bg-indigo-50 px-1.5 py-0.5 text-[10px] font-bold text-indigo-600">
                                    Vous
                                  </span>
                                )}
                              </p>
                              <p className="text-xs text-slate-500">{account.email}</p>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-3.5">
                          <select
                            disabled={isSelf || isBusy}
                            value={account.role}
                            onChange={(e) => handleRoleChange(account.id, e.target.value)}
                            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 focus:border-indigo-500 focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400"
                          >
                            <option value="learner">Apprenant</option>
                            <option value="teacher">Formateur</option>
                            <option value="admin">Administrateur</option>
                          </select>
                        </td>

                        <td className="px-5 py-3.5">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                              account.is_active
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-rose-50 text-rose-700'
                            }`}
                          >
                            {account.is_active ? 'Actif' : 'Désactivé'}
                          </span>
                        </td>

                        <td className="px-5 py-3.5 text-right">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              disabled={isSelf || isBusy}
                              onClick={() => handleToggleActive(account)}
                              title={account.is_active ? 'Désactiver le compte' : 'Réactiver le compte'}
                              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-40 ${
                                account.is_active
                                  ? 'border-rose-200 text-rose-600 hover:bg-rose-50'
                                  : 'border-emerald-200 text-emerald-700 hover:bg-emerald-50'
                              }`}
                            >
                              {account.is_active ? (
                                <>
                                  <UserX className="size-3.5" />
                                  Désactiver
                                </>
                              ) : (
                                <>
                                  <UserCheck className="size-3.5" />
                                  Activer
                                </>
                              )}
                            </button>

                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleRevokeSessions(account.id)}
                              title="Révoquer toutes les sessions"
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-600 transition hover:border-indigo-300 hover:text-indigo-600 disabled:opacity-40"
                            >
                              <KeyRound className="size-3.5" />
                              Sessions
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>

          {meta.total_pages > 1 && (
            <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3 text-xs text-slate-600">
              <span>
                Page {meta.page} sur {meta.total_pages}
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                  className="rounded-lg border border-slate-200 px-3 py-1.5 font-semibold disabled:opacity-40"
                >
                  Précédent
                </button>
                <button
                  type="button"
                  disabled={page >= meta.total_pages}
                  onClick={() => setPage((p) => p + 1)}
                  className="rounded-lg border border-slate-200 px-3 py-1.5 font-semibold disabled:opacity-40"
                >
                  Suivant
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  )
}
