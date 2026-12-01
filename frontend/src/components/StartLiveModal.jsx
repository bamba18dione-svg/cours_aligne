import { useState } from 'react'
import { Globe, Lock, Radio, ShieldCheck, X } from 'lucide-react'
import { http } from '../api/http'

const ACCESS_MODES = [
  {
    value: 'enrolled_only',
    title: 'Accès direct (apprenants inscrits)',
    description: 'Accès immédiat réservé à ceux qui suivent vos cours.',
    icon: Lock,
  },
  {
    value: 'public_direct',
    title: 'Lien public direct (sans salle d’attente)',
    description: 'Toute personne disposant du lien entre directement dans le live.',
    icon: Globe,
  },
  {
    value: 'public_waiting_room',
    title: 'Lien public avec salle d’attente',
    description: 'Vous voyez chaque demande d’entrée et vous acceptez ou refusez.',
    icon: ShieldCheck,
  },
]

export function StartLiveModal({ courseId, courseTitle, onClose, onStarted }) {
  const [title, setTitle] = useState(`Live · ${courseTitle}`)
  const [accessType, setAccessType] = useState('enrolled_only')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const response = await http.post(`/courses/${courseId}/live/start`, {
        title,
        access_type: accessType,
      })
      onStarted(response.data.data)
    } catch (err) {
      setError(
        err.response?.data?.error?.message || 'Impossible de démarrer le live.',
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-xl bg-rose-50 text-rose-600">
              <Radio className="size-5" />
            </span>
            <div>
              <h2 className="text-base font-extrabold text-slate-900">
                Démarrer un cours en direct
              </h2>
              <p className="text-xs text-slate-500">
                Choisissez qui peut rejoindre votre session live.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="size-4" />
          </button>
        </div>

        {error && (
          <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-5">
          <div>
            <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Titre du live
            </label>
            <input
              type="text"
              required
              minLength={3}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div>
            <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Type d&apos;accès au live
            </p>
            <div className="space-y-2.5">
              {ACCESS_MODES.map((mode) => {
                const Icon = mode.icon
                const selected = accessType === mode.value
                return (
                  <button
                    key={mode.value}
                    type="button"
                    onClick={() => setAccessType(mode.value)}
                    className={`flex w-full items-start gap-3 rounded-2xl border p-3.5 text-left transition ${
                      selected
                        ? 'border-indigo-500 bg-indigo-50/60 ring-2 ring-indigo-500/20'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <span
                      className={`mt-0.5 grid size-8 shrink-0 place-items-center rounded-xl ${
                        selected
                          ? 'bg-indigo-600 text-white'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      <Icon className="size-4" />
                    </span>
                    <div>
                      <p className="text-xs font-extrabold text-slate-900">{mode.title}</p>
                      <p className="mt-0.5 text-[11px] leading-relaxed text-slate-500">
                        {mode.description}
                      </p>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-rose-600/25 transition hover:bg-rose-700 disabled:opacity-50"
            >
              <Radio className="size-4" />
              {loading ? 'Lancement...' : 'Lancer le live'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}