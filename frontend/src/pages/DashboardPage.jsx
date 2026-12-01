import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  Compass,
  Plus,
  Radio,
  Sparkles,
  TrendingUp,
  Users,
} from 'lucide-react'
import { http } from '../api/http'
import { AppLayout } from '../components/AppLayout'
import { getCourseMedia, LEVEL_LABELS } from '../utils/courseMedia'

function formatDateTime(value) {
  if (!value) return '—'
  return new Date(value).toLocaleString('fr-FR', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function DashboardPage() {
  const user = (() => {
    const raw = localStorage.getItem('user')
    return raw ? JSON.parse(raw) : null
  })()

  const role = user?.role || 'learner'
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Données selon le rôle
  const [enrollments, setEnrollments] = useState([])
  const [recommendedCourses, setRecommendedCourses] = useState([])
  const [teacherCourses, setTeacherCourses] = useState([])
  const [teacherLives, setTeacherLives] = useState([])
  const [livesSummary, setLivesSummary] = useState({ scheduled: 0, live: 0, ended: 0 })
  const [adminUsers, setAdminUsers] = useState([])
  const [adminUsersTotal, setAdminUsersTotal] = useState(0)
  const [totalCourses, setTotalCourses] = useState(0)

  useEffect(() => {
    let active = true
    const loadDashboard = async () => {
      setLoading(true)
      setError('')
      try {
        if (role === 'teacher') {
          const [coursesRes, livesRes] = await Promise.all([
            http.get(`/courses?teacher_id=${user.id}&per_page=50`),
            http.get('/teacher/lives'),
          ])
          if (!active) return
          setTeacherCourses(coursesRes.data.courses || [])
          setTeacherLives(livesRes.data.data?.lives || [])
          setLivesSummary(
            livesRes.data.data?.summary || { scheduled: 0, live: 0, ended: 0 },
          )
        } else if (role === 'admin') {
          const [usersRes, coursesRes] = await Promise.all([
            http.get('/users?page=1&per_page=6'),
            http.get('/courses?page=1&per_page=6'),
          ])
          if (!active) return
          setAdminUsers(usersRes.data.data || [])
          setAdminUsersTotal(usersRes.data.meta?.total ?? (usersRes.data.data?.length || 0))
          setRecommendedCourses(coursesRes.data.courses || [])
          setTotalCourses(coursesRes.data.Extra?.total ?? (coursesRes.data.courses?.length || 0))
        } else {
          const [enrollRes, coursesRes] = await Promise.all([
            http.get('/enrollments/me'),
            http.get('/courses?page=1&per_page=3'),
          ])
          if (!active) return
          setEnrollments(enrollRes.data.data || [])
          setRecommendedCourses(coursesRes.data.courses || [])
        }
      } catch (err) {
        if (!active) return
        setError(
          err.response?.data?.error?.message ||
            'Impossible de charger les données de votre tableau de bord.',
        )
      } finally {
        if (active) setLoading(false)
      }
    }

    loadDashboard()
    return () => {
      active = false
    }
  }, [role, user?.id])

  const firstName = user?.name?.split(' ')[0] || 'Utilisateur'

  // Calculs Apprenant
  const activeEnrollments = enrollments.filter((e) => e.status === 'active')
  const completedEnrollments = enrollments.filter((e) => e.status === 'completed')
  const avgProgress = enrollments.length
    ? Math.round(
        enrollments.reduce((acc, item) => acc + (item.progress_percent || 0), 0) /
          enrollments.length,
      )
    : 0

  // Calculs Formateur
  const publishedTeacherCourses = teacherCourses.filter((c) => c.is_published).length
  const draftTeacherCourses = teacherCourses.length - publishedTeacherCourses
  const upcomingOrLiveSessions = teacherLives
    .filter((l) => l.status === 'live' || l.status === 'scheduled')
    .slice(0, 4)

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Bandeau de bienvenue */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#4f46e5] via-[#6366f1] to-[#7c3aed] p-6 text-white shadow-lg shadow-indigo-500/15 sm:p-8">
          <div className="pointer-events-none absolute -right-16 -top-16 size-56 rounded-full bg-white/10 blur-2xl" />
          <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur-sm">
                <Sparkles className="size-3.5" />
                {role === 'teacher'
                  ? 'Espace Formateur'
                  : role === 'admin'
                    ? 'Espace Administration'
                    : 'Espace Apprenant'}
              </span>
              <h1 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">
                Bonjour, {firstName}
              </h1>
              <p className="mt-1.5 max-w-xl text-sm text-indigo-100">
                {role === 'teacher'
                  ? 'Pilotez vos formations, suivez vos apprenants et animez vos sessions en direct depuis un seul espace.'
                  : role === 'admin'
                    ? 'Supervisez les comptes utilisateurs, les rôles et l’ensemble du catalogue pédagogique.'
                    : 'Retrouvez vos formations en cours, suivez votre progression et explorez de nouveaux parcours.'}
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5">
              {role === 'teacher' && (
                <>
                  <Link
                    to="/formateur/cours"
                    className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-indigo-700 shadow-sm transition hover:bg-indigo-50"
                  >
                    <Plus className="size-4" />
                    Mes cours
                  </Link>
                  <Link
                    to="/formateur/directs/creer"
                    className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/20"
                  >
                    <Radio className="size-4" />
                    Programmer un direct
                  </Link>
                </>
              )}

              {role === 'admin' && (
                <Link
                  to="/admin/utilisateurs"
                  className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-indigo-700 shadow-sm transition hover:bg-indigo-50"
                >
                  <Users className="size-4" />
                  Gérer les utilisateurs
                </Link>
              )}

              {role === 'learner' && (
                <Link
                  to="/catalogue"
                  className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-indigo-700 shadow-sm transition hover:bg-indigo-50"
                >
                  <Compass className="size-4" />
                  Explorer le catalogue
                </Link>
              )}
            </div>
          </div>
        </section>

        {error && (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        )}

        {loading ? (
          <div className="grid gap-4 sm:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-28 animate-pulse rounded-2xl border border-slate-200/80 bg-white p-5"
              />
            ))}
          </div>
        ) : (
          <>
            {/* ===================== VUE APPRENANT ===================== */}
            {role === 'learner' && (
              <>
                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Formations en cours
                      </span>
                      <span className="grid size-9 place-items-center rounded-xl bg-indigo-50 text-indigo-600">
                        <BookOpen className="size-4" />
                      </span>
                    </div>
                    <p className="mt-3 text-3xl font-extrabold text-slate-900">
                      {activeEnrollments.length}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Sur {enrollments.length} inscription{enrollments.length > 1 ? 's' : ''}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Formations terminées
                      </span>
                      <span className="grid size-9 place-items-center rounded-xl bg-emerald-50 text-emerald-600">
                        <Award className="size-4" />
                      </span>
                    </div>
                    <p className="mt-3 text-3xl font-extrabold text-slate-900">
                      {completedEnrollments.length}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">Parcours validés à 100 %</p>
                  </div>

                  <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Progression moyenne
                      </span>
                      <span className="grid size-9 place-items-center rounded-xl bg-violet-50 text-violet-600">
                        <TrendingUp className="size-4" />
                      </span>
                    </div>
                    <p className="mt-3 text-3xl font-extrabold text-slate-900">{avgProgress}%</p>
                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-violet-500"
                        style={{ width: `${avgProgress}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Reprendre mes formations */}
                <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <h2 className="text-lg font-bold text-slate-900">Reprendre l’apprentissage</h2>
                      <p className="text-sm text-slate-500">
                        Vos formations inscrites et votre avancement en temps réel.
                      </p>
                    </div>
                    <Link
                      to="/mes-formations"
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
                    >
                      Tout voir
                      <ArrowRight className="size-4" />
                    </Link>
                  </div>

                  {enrollments.length === 0 ? (
                    <div className="mt-6 rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 p-8 text-center">
                      <BookOpen className="mx-auto size-10 text-slate-300" />
                      <p className="mt-3 text-sm font-semibold text-slate-700">
                        Vous n’êtes inscrit à aucune formation pour le moment.
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        Parcourez le catalogue public et inscrivez-vous en un clic.
                      </p>
                      <Link
                        to="/catalogue"
                        className="mt-4 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700"
                      >
                        Découvrir les cours
                        <ArrowRight className="size-4" />
                      </Link>
                    </div>
                  ) : (
                    <div className="mt-5 grid gap-4 md:grid-cols-2">
                      {enrollments.slice(0, 4).map((enrollment) => {
                        const media = getCourseMedia(enrollment.course)
                        return (
                          <Link
                            key={enrollment.id}
                            to={`/courses/${enrollment.course_id}`}
                            className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 transition hover:border-indigo-300 hover:shadow-md hover:shadow-indigo-500/5"
                          >
                            <div className="relative h-32 overflow-hidden bg-slate-900">
                              <img
                                src={media.cover}
                                alt={enrollment.course?.title || 'Formation'}
                                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                              />
                              <div className={`absolute inset-0 bg-gradient-to-tr ${media.overlay}`} />
                              <div className="absolute left-3 top-3 flex items-center gap-1.5">
                                <span className="rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-bold text-indigo-700">
                                  {LEVEL_LABELS[enrollment.course?.level] || 'Formation'}
                                </span>
                              </div>
                              <span
                                className={`absolute bottom-2.5 right-3 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                                  enrollment.status === 'completed'
                                    ? 'bg-emerald-500 text-white'
                                    : 'bg-white/95 text-amber-700'
                                }`}
                              >
                                {enrollment.status === 'completed' ? (
                                  <>
                                    <CheckCircle2 className="size-3" />
                                    Terminé
                                  </>
                                ) : (
                                  'En cours'
                                )}
                              </span>
                            </div>

                            <div className="flex flex-1 flex-col justify-between p-4">
                              <h3 className="line-clamp-2 text-sm font-bold text-slate-900 group-hover:text-indigo-600">
                                {enrollment.course?.title || 'Formation'}
                              </h3>
                              <div className="mt-3">
                                <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
                                  <span>Progression</span>
                                  <span className="text-indigo-600">
                                    {enrollment.progress_percent}%
                                  </span>
                                </div>
                                <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                                  <div
                                    className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-violet-500 transition-all"
                                    style={{ width: `${enrollment.progress_percent}%` }}
                                  />
                                </div>
                              </div>
                            </div>
                          </Link>
                        )
                      })}
                    </div>
                  )}
                </section>

                {/* Suggestions du catalogue */}
                {recommendedCourses.length > 0 && (
                  <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <h2 className="text-lg font-bold text-slate-900">À découvrir</h2>
                        <p className="text-sm text-slate-500">
                          Formations populaires disponibles dans le catalogue.
                        </p>
                      </div>
                      <Link
                        to="/catalogue"
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
                      >
                        Catalogue complet
                        <ArrowRight className="size-4" />
                      </Link>
                    </div>
                    <div className="mt-4 grid gap-4 md:grid-cols-3">
                      {recommendedCourses.map((course) => {
                        const media = getCourseMedia(course)
                        return (
                          <Link
                            key={course.id}
                            to={`/courses/${course.id}`}
                            className="group overflow-hidden rounded-2xl border border-slate-200/80 transition hover:border-indigo-300 hover:shadow-md"
                          >
                            <div className="relative h-28 overflow-hidden bg-slate-900">
                              <img
                                src={media.cover}
                                alt={course.title}
                                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                              />
                              <div className={`absolute inset-0 bg-gradient-to-tr ${media.overlay}`} />
                              <span className="absolute left-2.5 top-2.5 rounded-full bg-white/95 px-2 py-0.5 text-[10px] font-bold text-slate-800">
                                {media.label} • {LEVEL_LABELS[course.level] || course.level}
                              </span>
                            </div>
                            <div className="p-4">
                              <h3 className="line-clamp-2 text-sm font-bold text-slate-900 group-hover:text-indigo-600">
                                {course.title}
                              </h3>
                              <p className="mt-1 line-clamp-2 text-xs text-slate-500">
                                {course.description}
                              </p>
                            </div>
                          </Link>
                        )
                      })}
                    </div>
                  </section>
                )}
              </>
            )}

            {/* ===================== VUE FORMATEUR ===================== */}
            {role === 'teacher' && (
              <>
                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Mes formations
                      </span>
                      <span className="grid size-9 place-items-center rounded-xl bg-indigo-50 text-indigo-600">
                        <BookOpen className="size-4" />
                      </span>
                    </div>
                    <p className="mt-3 text-3xl font-extrabold text-slate-900">
                      {teacherCourses.length}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {publishedTeacherCourses} publiée{publishedTeacherCourses > 1 ? 's' : ''} •{' '}
                      {draftTeacherCourses} brouillon{draftTeacherCourses > 1 ? 's' : ''}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Directs programmés
                      </span>
                      <span className="grid size-9 place-items-center rounded-xl bg-violet-50 text-violet-600">
                        <Calendar className="size-4" />
                      </span>
                    </div>
                    <p className="mt-3 text-3xl font-extrabold text-slate-900">
                      {livesSummary.scheduled || 0}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">Sessions planifiées à venir</p>
                  </div>

                  <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Directs en cours
                      </span>
                      <span className="grid size-9 place-items-center rounded-xl bg-rose-50 text-rose-600">
                        <Radio className="size-4" />
                      </span>
                    </div>
                    <p className="mt-3 text-3xl font-extrabold text-slate-900">
                      {livesSummary.live || 0}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {livesSummary.ended || 0} session{(livesSummary.ended || 0) > 1 ? 's' : ''}{' '}
                      terminée{(livesSummary.ended || 0) > 1 ? 's' : ''}
                    </p>
                  </div>
                </div>

                <div className="grid gap-6 lg:grid-cols-2">
                  {/* Prochains directs */}
                  <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <h2 className="text-lg font-bold text-slate-900">Sessions en direct</h2>
                        <p className="text-sm text-slate-500">
                          Vos prochains directs et sessions actives.
                        </p>
                      </div>
                      <Link
                        to="/formateur/directs"
                        className="inline-flex items-center gap-1 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
                      >
                        Gérer
                        <ArrowRight className="size-4" />
                      </Link>
                    </div>

                    {upcomingOrLiveSessions.length === 0 ? (
                      <div className="mt-5 rounded-xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center">
                        <p className="text-sm font-medium text-slate-600">
                          Aucun direct programmé pour le moment.
                        </p>
                        <Link
                          to="/formateur/directs/creer"
                          className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                        >
                          <Plus className="size-3.5" />
                          Programmer un direct
                        </Link>
                      </div>
                    ) : (
                      <div className="mt-4 space-y-3">
                        {upcomingOrLiveSessions.map((session) => (
                          <Link
                            key={session.id}
                            to={`/formateur/directs/${session.id}`}
                            className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 p-4 transition hover:border-indigo-300 hover:bg-indigo-50/30"
                          >
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <span
                                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold ${
                                    session.status === 'live'
                                      ? 'bg-rose-100 text-rose-700'
                                      : 'bg-indigo-100 text-indigo-700'
                                  }`}
                                >
                                  {session.status === 'live' ? 'EN DIRECT' : 'Programmé'}
                                </span>
                                <span className="text-xs text-slate-500">
                                  {formatDateTime(session.scheduled_start_at || session.started_at)}
                                </span>
                              </div>
                              <p className="mt-1 truncate text-sm font-bold text-slate-900">
                                {session.title}
                              </p>
                            </div>
                            <ArrowRight className="size-4 shrink-0 text-slate-400" />
                          </Link>
                        ))}
                      </div>
                    )}
                  </section>

                  {/* Mes cours récents */}
                  <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <h2 className="text-lg font-bold text-slate-900">Mes cours récents</h2>
                        <p className="text-sm text-slate-500">
                          Accès rapide à vos formations publiées et brouillons.
                        </p>
                      </div>
                      <Link
                        to="/formateur/cours"
                        className="inline-flex items-center gap-1 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
                      >
                        Tout voir
                        <ArrowRight className="size-4" />
                      </Link>
                    </div>

                    {teacherCourses.length === 0 ? (
                      <div className="mt-5 rounded-xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center">
                        <p className="text-sm font-medium text-slate-600">
                          Vous n’avez pas encore créé de formation.
                        </p>
                        <Link
                          to="/formateur/cours"
                          className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                        >
                          <Plus className="size-3.5" />
                          Créer ma première formation
                        </Link>
                      </div>
                    ) : (
                      <div className="mt-4 space-y-3">
                        {teacherCourses.slice(0, 4).map((course) => {
                          const media = getCourseMedia(course)
                          return (
                            <Link
                              key={course.id}
                              to={`/courses/${course.id}`}
                              className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 p-3 transition hover:border-indigo-300 hover:bg-indigo-50/30"
                            >
                              <div className="flex min-w-0 items-center gap-3">
                                <img
                                  src={media.cover}
                                  alt={course.title}
                                  className="size-12 shrink-0 rounded-lg object-cover"
                                />
                                <div className="min-w-0">
                                  <div className="flex items-center gap-2">
                                    <span
                                      className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                                        course.is_published
                                          ? 'bg-emerald-100 text-emerald-700'
                                          : 'bg-amber-100 text-amber-700'
                                      }`}
                                    >
                                      {course.is_published ? 'Publié' : 'Brouillon'}
                                    </span>
                                    <span className="text-xs text-slate-500">
                                      {course.modules_count ?? 0} module
                                      {(course.modules_count ?? 0) > 1 ? 's' : ''}
                                    </span>
                                  </div>
                                  <p className="mt-1 truncate text-sm font-bold text-slate-900">
                                    {course.title}
                                  </p>
                                </div>
                              </div>
                              <ArrowRight className="size-4 shrink-0 text-slate-400" />
                            </Link>
                          )
                        })}
                      </div>
                    )}
                  </section>
                </div>
              </>
            )}

            {/* ===================== VUE ADMIN ===================== */}
            {role === 'admin' && (
              <>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Utilisateurs inscrits
                      </span>
                      <span className="grid size-9 place-items-center rounded-xl bg-indigo-50 text-indigo-600">
                        <Users className="size-4" />
                      </span>
                    </div>
                    <p className="mt-3 text-3xl font-extrabold text-slate-900">{adminUsersTotal}</p>
                    <Link
                      to="/admin/utilisateurs"
                      className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                    >
                      Administrer les comptes
                      <ArrowRight className="size-3.5" />
                    </Link>
                  </div>

                  <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Formations au catalogue
                      </span>
                      <span className="grid size-9 place-items-center rounded-xl bg-violet-50 text-violet-600">
                        <BookOpen className="size-4" />
                      </span>
                    </div>
                    <p className="mt-3 text-3xl font-extrabold text-slate-900">{totalCourses}</p>
                    <Link
                      to="/catalogue"
                      className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                    >
                      Consulter le catalogue
                      <ArrowRight className="size-3.5" />
                    </Link>
                  </div>
                </div>

                <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <h2 className="text-lg font-bold text-slate-900">Derniers comptes créés</h2>
                      <p className="text-sm text-slate-500">
                        Aperçu rapide des utilisateurs de la plateforme.
                      </p>
                    </div>
                    <Link
                      to="/admin/utilisateurs"
                      className="inline-flex items-center gap-1 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
                    >
                      Gestion complète
                      <ArrowRight className="size-4" />
                    </Link>
                  </div>

                  <div className="mt-4 overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead>
                        <tr className="border-b border-slate-200 text-xs font-semibold uppercase tracking-wide text-slate-500">
                          <th className="py-2.5 pr-4">Utilisateur</th>
                          <th className="py-2.5 pr-4">Rôle</th>
                          <th className="py-2.5">Statut</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {adminUsers.map((account) => (
                          <tr key={account.id}>
                            <td className="py-3 pr-4">
                              <p className="font-semibold text-slate-900">{account.name}</p>
                              <p className="text-xs text-slate-500">{account.email}</p>
                            </td>
                            <td className="py-3 pr-4">
                              <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
                                {account.role}
                              </span>
                            </td>
                            <td className="py-3">
                              <span
                                className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                  account.is_active
                                    ? 'bg-emerald-50 text-emerald-700'
                                    : 'bg-rose-50 text-rose-700'
                                }`}
                              >
                                {account.is_active ? 'Actif' : 'Désactivé'}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              </>
            )}
          </>
        )}
      </div>
    </AppLayout>
  )
}
