import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import {
  ArrowRight,
  BadgeCheck,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Clock,
  GraduationCap,
  Layers,
  PlayCircle,
  Search,
  Sparkles,
  Star,
  Users,
} from 'lucide-react'
import { http } from '../api/http'
import { AppLayout } from '../components/AppLayout'
import { PublicHeader } from '../components/PublicHeader'
import { getCourseMedia, getInitials, LEVEL_LABELS } from '../utils/courseMedia'

const CATEGORY_OPTIONS = [
  { value: '', label: 'Toutes' },
  { value: '1', label: 'Développement' },
  { value: '2', label: 'Data & IA' },
  { value: '3', label: 'Métiers & Pratique' },
]

export function HomePage() {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const urlSearch = searchParams.get('recherche') || ''

  // Données venant de la base de données via GET /api/courses
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem('user')
    return raw ? JSON.parse(raw) : null
  })
  const [courses, setCourses] = useState([])
  const [pagination, setPagination] = useState({
    page: 1,
    total: 0,
    total_pages: 1,
  })

  // Filtres et recherche envoyés au backend
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState(urlSearch)
  const [prevUrlSearch, setPrevUrlSearch] = useState(urlSearch)
  const [categorie, setCategorie] = useState('')
  const [level, setLevel] = useState('')

  // États de chargement et d'erreur
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  if (urlSearch !== prevUrlSearch) {
    setPrevUrlSearch(urlSearch)
    setSearch(urlSearch)
    setPage(1)
  }

  useEffect(() => {
    let cancelled = false

    const fetchCourses = async () => {
      setLoading(true)
      setError('')

      try {
        const params = {
          page,
          ...(search.trim() ? { recherche: search.trim() } : {}),
          ...(categorie ? { categorie } : {}),
          ...(level ? { level } : {}),
        }

        const response = await http.get('/courses', { params })

        if (cancelled) return

        // Le backend renvoie : { success: true, courses: [...], Extra: {...}, user: {...} }
        setCourses(response.data.courses || [])
        setPagination(
          response.data.Extra || { page: 1, total: 0, total_pages: 1 },
        )
        if (response.data.user) {
            setUser(response.data.user)
            localStorage.setItem('user', JSON.stringify(response.data.user))
            } else {
            setUser(null)
            localStorage.removeItem('access_token')
            localStorage.removeItem('refresh_token')
            localStorage.removeItem('user')
        }   
        
      } catch (err) {
        if (cancelled) return

        if (err.response?.status === 401) {
          localStorage.removeItem('access_token')
          localStorage.removeItem('refresh_token')
          localStorage.removeItem('user')
          navigate('/login', { replace: true })
          return
        }

        setError(
          err.response?.data?.error?.message ||
            'Impossible de charger les cours depuis la base de données.',
        )
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    fetchCourses()

    return () => {
      cancelled = true
    }
  }, [page, search, categorie, level, navigate])

  const handleCategoryChange = (value) => {
    setCategorie(value)
    setPage(1)
  }

  const handleLevelChange = (value) => {
    setLevel(value)
    setPage(1)
  }

  const handleSearchChange = (value) => {
    setSearch(value)
    setPage(1)
  }

  const resetFilters = () => {
    setSearch('')
    setCategorie('')
    setLevel('')
    setPage(1)
    if (searchParams.has('recherche')) {
      setSearchParams({})
    }
  }

  const catalogContent = (
    <>
      {/* BANNIÈRE D'ACCUEIL DU CATALOGUE */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#2d1466] via-[#46238a] to-[#5b4df6] p-6 text-white shadow-xl shadow-indigo-900/15 sm:p-10">
        <div className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-semibold text-indigo-100 backdrop-blur-md">
              <Sparkles className="size-3.5 text-amber-300" />
              Catalogue des formations
            </span>
            <h1 className="mt-4 text-2xl font-extrabold tracking-tight sm:text-4xl">
              {user ? `Explorez les formations, ${user.name.split(' ')[0]}` : 'Toutes nos formations en ligne'}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-indigo-100/90">
              Retrouvez les parcours publiés, filtrez par catégorie ou niveau et suivez votre
              progression module par module.
            </p>
          </div>

          <div className="flex gap-3">
            <div className="rounded-2xl border border-white/15 bg-white/10 px-5 py-3.5 text-center backdrop-blur-md">
              <p className="text-2xl font-extrabold">{pagination.total}</p>
              <p className="text-[11px] font-medium text-indigo-200">Cours disponibles</p>
            </div>
            <div className="rounded-2xl border border-white/15 bg-white/10 px-5 py-3.5 text-center backdrop-blur-md">
              <p className="text-2xl font-extrabold">
                {pagination.page} / {Math.max(1, pagination.total_pages)}
              </p>
              <p className="text-[11px] font-medium text-indigo-200">Page active</p>
            </div>
          </div>
        </div>
      </section>

        {/* BARRE DE RECHERCHE & FILTRES */}
        <section className="mt-8 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            {/* Champ de recherche */}
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-3 size-4 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => handleSearchChange(e.target.value)}
                placeholder="Rechercher un cours par titre ou description..."
                className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-10 pr-4 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            {/* Filtres Catégorie + Niveau */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex rounded-xl bg-slate-100 p-1">
                {CATEGORY_OPTIONS.map((option) => (
                  <button
                    key={option.value || 'all'}
                    type="button"
                    onClick={() => handleCategoryChange(option.value)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                      categorie === option.value
                        ? 'bg-white text-indigo-600 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>

              <select
                value={level}
                onChange={(e) => handleLevelChange(e.target.value)}
                className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 outline-none transition focus:border-indigo-500"
              >
                <option value="">Tous les niveaux</option>
                <option value="debutant">Débutant</option>
                <option value="intermediaire">Intermédiaire</option>
                <option value="avance">Avancé</option>
              </select>
            </div>
          </div>
        </section>

        {/* EN-TÊTE DE LA SECTION COURS (STYLE READDY) */}
        <div className="mt-8 flex items-center justify-between gap-4">
          <p className="text-sm text-slate-500">
            Sélection basée sur votre progression et vos centres d&apos;intérêt.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-indigo-600 transition hover:text-indigo-700"
          >
            <span>Catalogue</span>
            <ArrowRight className="size-3.5" />
          </button>
        </div>

        {/* MESSAGE D'ERREUR */}
        {error && (
          <div className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
            {error}
          </div>
        )}

        {/* GRILLE DE CARTES DE COURS (3 PAR LIGNE + DONNÉES MYSQL) */}
        <section className="mt-4">
          {loading ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
                >
                  <div className="h-44 animate-pulse bg-slate-200" />
                  <div className="space-y-3 p-5">
                    <div className="h-6 w-3/4 animate-pulse rounded-lg bg-slate-200" />
                    <div className="h-4 w-full animate-pulse rounded bg-slate-100" />
                    <div className="h-4 w-2/3 animate-pulse rounded bg-slate-100" />
                    <div className="h-11 w-full animate-pulse rounded-xl bg-slate-100" />
                  </div>
                </div>
              ))}
            </div>
          ) : courses.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
              <BookOpen className="mx-auto size-10 text-slate-300" />
              <h2 className="mt-3 text-base font-bold text-slate-800">
                Aucun cours trouvé dans la base de données
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Essayez un autre filtre ou réinitialisez la recherche.
              </p>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {courses.map((course) => {
                const meta = getCourseMedia(course)
                const lessonsCount = course.lessons_count ?? 0
                const modulesCount = course.modules_count ?? 0
                const durationMinutes = course.duration_minutes ?? 0
                const enrollmentsCount = course.enrollments_count ?? 0
                const teacherName = course.teacher?.name || 'Formateur Cours-Alygne'

                return (
                  <article
                    key={course.id}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-xl"
                  >
                    {/* Image de couverture + badges superposés */}
                    <div className="relative h-44 w-full overflow-hidden bg-slate-900">
                      <img
                        src={meta.cover}
                        alt={course.title}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                      <div
                        className={`pointer-events-none absolute inset-0 bg-gradient-to-t ${meta.overlay}`}
                      />

                      {/* Haut gauche : Catégorie + Niveau */}
                      <div className="absolute left-4 top-4 flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-full bg-white/95 px-3 py-1 text-xs font-bold shadow-sm backdrop-blur-sm ${meta.pillText}`}
                        >
                          {meta.label}
                        </span>
                        <span className="rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-slate-800 shadow-sm backdrop-blur-sm">
                          {LEVEL_LABELS[course.level] || course.level}
                        </span>
                      </div>

                      {/* Bas gauche : Nombre de leçons (depuis la BDD) */}
                      <div className="absolute bottom-3.5 left-4 inline-flex items-center gap-1.5 text-xs font-semibold text-white drop-shadow">
                        <PlayCircle className="size-4" />
                        <span>
                          {lessonsCount} {lessonsCount > 1 ? 'leçons' : 'leçon'}
                        </span>
                      </div>

                      {/* Bas droite : Statut Publié / Brouillon */}
                      <span className="absolute bottom-3.5 right-4 inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-xs font-bold text-slate-800 shadow-md">
                        <Star
                          className={`size-3.5 ${
                            course.is_published
                              ? 'fill-amber-400 text-amber-400'
                              : 'fill-slate-300 text-slate-300'
                          }`}
                        />
                        <span>{course.is_published ? 'Publié' : 'Brouillon'}</span>
                      </span>
                    </div>

                    {/* Contenu de la carte */}
                    <div className="flex flex-1 flex-col justify-between p-5">
                      <div>
                        <h2 className="text-base font-extrabold leading-snug tracking-tight text-slate-900 transition group-hover:text-indigo-600">
                          {course.title}
                        </h2>
                        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-slate-500">
                          {course.description}
                        </p>

                        {/* Métriques depuis MySQL : durée, modules, inscrits */}
                        <div className="mt-4 flex flex-wrap items-center gap-4 text-xs font-medium text-slate-500">
                          <span className="inline-flex items-center gap-1.5">
                            <Clock className="size-3.5 text-slate-400" />
                            {durationMinutes} min
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <Layers className="size-3.5 text-slate-400" />
                            {modulesCount} {modulesCount > 1 ? 'modules' : 'module'}
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <Users className="size-3.5 text-slate-400" />
                            {enrollmentsCount}
                          </span>
                        </div>
                      </div>

                      <div className="mt-5">
                        {/* Formateur (depuis la table users via teacher_id) */}
                        <div className="flex items-center gap-3">
                          <span
                            className={`grid size-9 shrink-0 place-items-center rounded-full text-xs font-extrabold text-white shadow-sm ${meta.avatarBg}`}
                          >
                            {getInitials(teacherName)}
                          </span>
                          <div className="min-w-0">
                            <p className="inline-flex items-center gap-1 text-xs font-bold text-slate-900">
                              <span className="truncate">{teacherName}</span>
                              <BadgeCheck className="size-3.5 shrink-0 text-indigo-500" />
                            </p>
                            <p className="truncate text-[11px] text-slate-400">
                              {meta.roleSubtitle}
                            </p>
                          </div>
                        </div>

                        {/* Bouton Voir le cours */}
                        <button
                          type="button"
                          onClick={() => navigate(`/courses/${course.id}`)}
                          className="mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#f1f3ff] text-xs font-bold text-indigo-600 transition hover:bg-indigo-600 hover:text-white"
                        >
                          <span>Voir le cours</span>
                          <ArrowRight className="size-4" />
                        </button>
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </section>

        {/* PAGINATION (alimentée par Extra du backend) */}
        {!loading && pagination.total_pages > 1 && (
          <nav className="mt-8 flex items-center justify-center gap-3">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-40"
            >
              <ChevronLeft className="size-4" />
              Précédent
            </button>

            <span className="text-xs font-semibold text-slate-600">
              Page {pagination.page} sur {pagination.total_pages}
            </span>

            <button
              type="button"
              disabled={page >= pagination.total_pages}
              onClick={() => setPage((p) => Math.min(pagination.total_pages, p + 1))}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-40"
            >
              Suivant
              <ChevronRight className="size-4" />
            </button>
          </nav>
        )}
    </>
  )

  if (user) {
    return <AppLayout>{catalogContent}</AppLayout>
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#f8f9fc] text-slate-900">
      <PublicHeader />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">{catalogContent}</main>

      {/* PIED DE PAGE VISITEUR */}
      <footer className="mt-16 border-t border-slate-200/80 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            <div className="lg:col-span-2">
              <div className="flex items-center gap-2.5">
                <span className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-[#6d5dfc] to-[#8b5cf6] text-white shadow-md shadow-indigo-500/25">
                  <GraduationCap className="size-4" />
                </span>
                <div>
                  <span className="block text-sm font-extrabold leading-tight tracking-tight text-slate-900">
                    Cours-Alygne
                  </span>
                  <span className="block text-[10px] font-semibold uppercase tracking-widest text-slate-400">
                    Learning Platform
                  </span>
                </div>
              </div>
              <p className="mt-3 max-w-md text-xs leading-relaxed text-slate-500">
                Des parcours courts et structurés en modules et leçons interactives, sécurisés par
                authentification JWT et contrôle d&apos;accès par rôle.
              </p>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                Catégories
              </h3>
              <ul className="mt-3 space-y-2 text-xs text-slate-500">
                <li>
                  <button
                    type="button"
                    onClick={() => handleCategoryChange('1')}
                    className="transition hover:text-indigo-600"
                  >
                    Développement
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleCategoryChange('2')}
                    className="transition hover:text-indigo-600"
                  >
                    Data &amp; SQL
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleCategoryChange('3')}
                    className="transition hover:text-indigo-600"
                  >
                    Autres compétences
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                Navigation
              </h3>
              <ul className="mt-3 space-y-2 text-xs text-slate-500">
                <li>
                  <Link to="/" className="transition hover:text-indigo-600">
                    Accueil visiteur
                  </Link>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="transition hover:text-indigo-600"
                  >
                    Tout le catalogue
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigate('/login')}
                    className="transition hover:text-indigo-600"
                  >
                    Se connecter
                  </button>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-8 flex flex-col items-center justify-between gap-2 border-t border-slate-100 pt-6 text-[11px] text-slate-400 sm:flex-row">
            <p>© {new Date().getFullYear()} Cours-Alygne. Tous droits réservés.</p>
            <p>React · Express 5 · MySQL · Sécurisé par JWT &amp; RBAC</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
