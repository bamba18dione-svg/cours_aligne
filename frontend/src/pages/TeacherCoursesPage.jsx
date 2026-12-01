import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Eye,
  Plus,
  Radio,
  Send,
  X,
} from 'lucide-react'
import { http } from '../api/http'
import { AppLayout } from '../components/AppLayout'
import { getCourseMedia, LEVEL_LABELS } from '../utils/courseMedia'

const LEVEL_OPTIONS = [
  { value: 'debutant', label: 'Débutant' },
  { value: 'intermediaire', label: 'Intermédiaire' },
  { value: 'avance', label: 'Avancé' },
]

const CATEGORY_OPTIONS = [
  { value: 'Dev', label: 'Développement' },
  { value: 'Data', label: 'Data & IA' },
  { value: 'other', label: 'Autres' },
]

export function TeacherCoursesPage() {
  const user = (() => {
    const raw = localStorage.getItem('user')
    return raw ? JSON.parse(raw) : null
  })()

  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [publishingId, setPublishingId] = useState(null)

  const [form, setForm] = useState({
    title: '',
    description: '',
    level: 'debutant',
    category: 'Dev',
    is_published: false,
  })
  const [formError, setFormError] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    if (!user?.id) return
    let active = true
    const fetchCourses = async () => {
      setLoading(true)
      setError('')
      try {
        const query =
          user.role === 'admin'
            ? '/courses?per_page=50'
            : `/courses?teacher_id=${user.id}&per_page=50`
        const res = await http.get(query)
        if (!active) return
        setCourses(res.data.courses || [])
      } catch (err) {
        if (!active) return
        setError(
          err.response?.data?.error?.message || 'Impossible de charger vos formations.',
        )
      } finally {
        if (active) setLoading(false)
      }
    }

    fetchCourses()
    return () => {
      active = false
    }
  }, [user?.id, user?.role, refreshKey])

  const handleCreateCourse = async (e) => {
    e.preventDefault()
    setFormError('')
    if (form.title.trim().length < 3) {
      setFormError('Le titre doit contenir au moins 3 caractères.')
      return
    }
    if (form.description.trim().length < 10) {
      setFormError('La description doit contenir au moins 10 caractères.')
      return
    }

    setSubmitting(true)
    try {
      await http.post('/courses', {
        title: form.title.trim(),
        description: form.description.trim(),
        level: form.level,
        category: form.category,
        is_published: form.is_published,
      })
      setForm({
        title: '',
        description: '',
        level: 'debutant',
        category: 'Dev',
        is_published: false,
      })
      setShowCreateForm(false)
      setRefreshKey((k) => k + 1)
    } catch (err) {
      setFormError(
        err.response?.data?.error?.message || 'Erreur lors de la création de la formation.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  const handlePublish = async (courseId) => {
    setPublishingId(courseId)
    setError('')
    try {
      await http.post(`/courses/${courseId}/publish`)
      setRefreshKey((k) => k + 1)
    } catch (err) {
      setError(
        err.response?.data?.error?.message || 'Impossible de publier cette formation.',
      )
    } finally {
      setPublishingId(null)
    }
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
              Créez, publiez et gérez vos formations pédagogiques.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link
              to="/formateur/directs/creer"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-indigo-300 hover:text-indigo-600"
            >
              <Radio className="size-4" />
              Programmer un direct
            </Link>
            <button
              type="button"
              onClick={() => setShowCreateForm((v) => !v)}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-500/20 transition hover:bg-indigo-700"
            >
              {showCreateForm ? <X className="size-4" /> : <Plus className="size-4" />}
              {showCreateForm ? 'Fermer le formulaire' : 'Créer un cours'}
            </button>
          </div>
        </div>

        {/* Formulaire création rapide */}
        {showCreateForm && (
          <form
            onSubmit={handleCreateCourse}
            className="rounded-2xl border border-indigo-200 bg-white p-6 shadow-sm"
          >
            <h2 className="text-base font-bold text-slate-900">Nouvelle formation</h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Vous pourrez ensuite y ajouter vos modules et leçons détaillées.
            </p>

            {formError && (
              <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                {formError}
              </div>
            )}

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Titre de la formation *
                </label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                  placeholder="Ex. Architecture API Node.js & TypeScript"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Niveau
                </label>
                <select
                  value={form.level}
                  onChange={(e) => setForm((f) => ({ ...f, level: e.target.value }))}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
                >
                  {LEVEL_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Catégorie
                </label>
                <select
                  value={form.category}
                  onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
                >
                  {CATEGORY_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Description *
                </label>
                <textarea
                  rows={3}
                  required
                  value={form.description}
                  onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  placeholder="Décrivez les objectifs pédagogiques et les compétences visées..."
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
                />
              </div>

              <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm text-slate-700 sm:col-span-2">
                <input
                  type="checkbox"
                  checked={form.is_published}
                  onChange={(e) => setForm((f) => ({ ...f, is_published: e.target.checked }))}
                  className="size-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />
                Publier immédiatement dans le catalogue public
              </label>
            </div>

            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setShowCreateForm(false)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                Annuler
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
              >
                <Send className="size-4" />
                {submitting ? 'Création...' : 'Enregistrer la formation'}
              </button>
            </div>
          </form>
        )}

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
        ) : courses.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
            <BookOpen className="mx-auto size-11 text-slate-300" />
            <h2 className="mt-4 text-base font-bold text-slate-900">
              Aucune formation créée pour l’instant
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Lancez votre premier cours et publiez-le auprès de vos apprenants.
            </p>
            <button
              type="button"
              onClick={() => setShowCreateForm(true)}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              <Plus className="size-4" />
              Créer un cours
            </button>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {courses.map((course) => {
              const media = getCourseMedia(course)
              return (
                <article
                  key={course.id}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs transition hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md"
                >
                  {/* Photo de couverture du cours */}
                  <div className="relative h-40 overflow-hidden bg-slate-900">
                    <img
                      src={media.cover}
                      alt={course.title}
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
                        {LEVEL_LABELS[course.level] || course.level}
                      </span>
                    </div>

                    <span
                      className={`absolute bottom-3 right-3.5 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold shadow-xs ${
                        course.is_published
                          ? 'bg-emerald-500 text-white'
                          : 'bg-amber-400 text-slate-950'
                      }`}
                    >
                      {course.is_published ? (
                        <>
                          <CheckCircle2 className="size-3.5" />
                          Publié
                        </>
                      ) : (
                        'Brouillon'
                      )}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <h2 className="line-clamp-2 text-base font-bold text-slate-900 group-hover:text-indigo-600">
                        {course.title}
                      </h2>
                      <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-500">
                        {course.description}
                      </p>
                    </div>

                    <div className="mt-5 space-y-3 border-t border-slate-100 pt-4">
                      <div className="flex items-center justify-between text-xs text-slate-500">
                        <span>
                          {course.modules_count ?? 0} module
                          {(course.modules_count ?? 0) > 1 ? 's' : ''}
                        </span>
                        <span>
                          {course.enrollments_count ?? 0} inscrit
                          {(course.enrollments_count ?? 0) > 1 ? 's' : ''}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <Link
                          to={`/courses/${course.id}`}
                          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-3 py-2 text-xs font-semibold text-white transition hover:bg-indigo-600"
                        >
                          <Eye className="size-3.5" />
                          Ouvrir
                          <ArrowRight className="size-3.5" />
                        </Link>
                        {!course.is_published && (
                          <button
                            type="button"
                            disabled={publishingId === course.id}
                            onClick={() => handlePublish(course.id)}
                            className="rounded-xl bg-emerald-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-60"
                          >
                            {publishingId === course.id ? '...' : 'Publier'}
                          </button>
                        )}
                      </div>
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
