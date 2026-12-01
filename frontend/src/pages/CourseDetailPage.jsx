import { useEffect, useRef, useState } from 'react'
import { StartLiveModal } from '../components/StartLiveModal'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  BadgeCheck,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Layers,
  Play,
  PlayCircle,
  Radio,
  Star,
  Users,
  Video,
} from 'lucide-react'
import { http } from '../api/http'
import { AppLayout } from '../components/AppLayout'
import { getCourseMedia, getInitials, LEVEL_LABELS } from '../utils/courseMedia'

function ProgressRing({ percent, size = 56 }) {
  const strokeWidth = 5
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (Math.min(100, Math.max(0, percent)) / 100) * circumference

  return (
    <div className="relative inline-flex shrink-0 items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#e2e8f0"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={percent === 100 ? '#10b981' : '#5b4df6'}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-all duration-500"
        />
      </svg>
      <span className="absolute text-xs font-extrabold text-slate-900">{percent}%</span>
    </div>
  )
}

export function CourseDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const playerRef = useRef(null)

  const [course, setCourse] = useState(null)
  const [enrollment, setEnrollment] = useState(null)
  const [completedLessonIds, setCompletedLessonIds] = useState([])
  const [activeLessonId, setActiveLessonId] = useState(null)
  const [expandedModules, setExpandedModules] = useState([])

  const [activeLive, setActiveLive] = useState(null)
 const [showLiveModal, setShowLiveModal] = useState(false)
 const currentUser = (() => {
  const raw = localStorage.getItem('user')
  return raw ? JSON.parse(raw) : null
})()

  const [loading, setLoading] = useState(true)
  const [enrolling, setEnrolling] = useState(false)
  const [togglingLesson, setTogglingLesson] = useState(false)
  const [error, setError] = useState('')
  const [actionError, setActionError] = useState('')

  useEffect(() => {
    let cancelled = false

    const fetchCourseAndEnrollment = async () => {
      setLoading(true)
      setError('')

      try {
        
          const [courseRes, enrollmentsRes, liveRes] = await Promise.all([
          http.get(`/courses/${id}`),
          http.get('/enrollments/me').catch(() => ({ data: { data: [] } })),
          http.get(`/courses/${id}/live`).catch(() => ({ data: { data: { live: null } } })),
        ])
        

        if (cancelled) return

        const loadedCourse = courseRes.data.data
        setCourse(loadedCourse)
        setActiveLive(liveRes.data?.data?.live || null)
        const firstModule = loadedCourse.modules?.[0]
        const firstLesson = firstModule?.lessons?.[0]
        setActiveLessonId(firstLesson ? firstLesson.id : null)
        setExpandedModules(firstModule ? [firstModule.id] : [])

        const myEnrollments = enrollmentsRes.data?.data || []
        const currentEnrollment = myEnrollments.find((item) => item.course_id === id) || null
        setEnrollment(currentEnrollment)

        const doneIds = (currentEnrollment?.lesson_progresses || [])
          .filter((lp) => lp.is_completed)
          .map((lp) => lp.lesson_id)
        setCompletedLessonIds(doneIds)
      } catch (err) {
        if (cancelled) return
        if (err.response?.status === 401) {
          navigate('/login', { replace: true })
          return
        }
        setError(err.response?.data?.error?.message || 'Impossible de charger ce cours.')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    fetchCourseAndEnrollment()
    return () => {
      cancelled = true
    }
  }, [id, navigate])

  const handleEnroll = async () => {
    setActionError('')
    setEnrolling(true)
    try {
      const response = await http.post(`/courses/${id}/enroll`)
      setEnrollment(response.data.data)
      setCourse((prev) =>
        prev
          ? { ...prev, enrollments_count: (prev.enrollments_count ?? 0) + 1 }
          : prev,
      )
    } catch (err) {
      setActionError(
        err.response?.data?.error?.message || 'Impossible de vous inscrire à ce cours.',
      )
    } finally {
      setEnrolling(false)
    }
  }

  const handleToggleLessonCompleted = async (lessonId) => {
    if (!enrollment) {
      setActionError('Inscrivez-vous d’abord au cours pour suivre votre progression.')
      return
    }

    setActionError('')
    setTogglingLesson(true)
    const currentlyDone = completedLessonIds.includes(lessonId)

    try {
      const response = await http.put(
        `/enrollments/${enrollment.id}/lessons/${lessonId}/progress`,
        { is_completed: !currentlyDone },
      )

      const updatedEnrollment = response.data.data.enrollment
      setEnrollment((prev) => ({ ...prev, ...updatedEnrollment }))
      setCompletedLessonIds((prev) =>
        currentlyDone ? prev.filter((item) => item !== lessonId) : [...prev, lessonId],
      )
    } catch (err) {
      setActionError(
        err.response?.data?.error?.message || 'Impossible de mettre à jour la progression.',
      )
    } finally {
      setTogglingLesson(false)
    }
  }

  const toggleModule = (moduleId) => {
    setExpandedModules((prev) =>
      prev.includes(moduleId) ? prev.filter((item) => item !== moduleId) : [...prev, moduleId],
    )
  }

  if (loading) {
    return (
      <AppLayout>
        <div className="flex min-h-[50vh] items-center justify-center text-sm font-semibold text-slate-500">
          Chargement du cours...
        </div>
      </AppLayout>
    )
  }

  if (error || !course) {
    return (
      <AppLayout>
        <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 p-6">
          <p className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
            {error || 'Cours introuvable.'}
          </p>
          <Link to="/catalogue" className="text-xs font-bold text-indigo-600 hover:underline">
            ← Retour au catalogue
          </Link>
        </div>
      </AppLayout>
    )
  }

  const meta = getCourseMedia(course)
  const modules = course.modules || []
  const allLessons = modules.flatMap((mod) =>
    (mod.lessons || []).map((lesson) => ({
      ...lesson,
      moduleTitle: mod.title,
      moduleId: mod.id,
    })),
  )

  const currentIndex = allLessons.findIndex((l) => l.id === activeLessonId)
  const activeLesson = currentIndex >= 0 ? allLessons[currentIndex] : allLessons[0] || null
  const prevLesson = currentIndex > 0 ? allLessons[currentIndex - 1] : null
  const nextLesson =
    currentIndex >= 0 && currentIndex < allLessons.length - 1
      ? allLessons[currentIndex + 1]
      : null

  const totalLessons = allLessons.length
  const completedCount = completedLessonIds.filter((lid) =>
    allLessons.some((l) => l.id === lid),
  ).length
  const progressPercent =
    enrollment?.progress_percent ??
    (totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0)

  const durationMinutes = course.duration_minutes ?? 0
  const enrollmentsCount = course.enrollments_count ?? 0
  const teacherName = course.teacher?.name || 'Formateur Cours-Alygne'
  const isActiveLessonDone = activeLesson ? completedLessonIds.includes(activeLesson.id) : false
    const allExpanded = modules.length > 0 && expandedModules.length === modules.length
  const isCourseTeacher =
    currentUser?.role === 'teacher' && currentUser.id === course.teacher_id

  const toggleAllModules = () => {
    if (allExpanded) {
      setExpandedModules([])
    } else {
      setExpandedModules(modules.map((m) => m.id))
    }
  }

  const scrollToPlayer = () => {
    const firstPending = allLessons.find((l) => !completedLessonIds.includes(l.id))
    if (firstPending) {
      setActiveLessonId(firstPending.id)
      if (!expandedModules.includes(firstPending.moduleId)) {
        setExpandedModules((prev) => [...prev, firstPending.moduleId])
      }
    }
    playerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <AppLayout>
      <div className="space-y-5">
        <div>
          <Link
            to="/catalogue"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:border-indigo-300 hover:text-indigo-600"
          >
            <ArrowLeft className="size-3.5" />
            <span>Retour au catalogue</span>
          </Link>
        </div>

        {/* CARTE HERO DU COURS (STYLE READDY : INFOS À GAUCHE + VISUEL & PROGRESSION À DROITE) */}
        <section className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm lg:grid lg:grid-cols-12">
          {/* Colonne gauche : infos du cours */}
          <div className="p-6 sm:p-8 lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`rounded-full px-3 py-1 text-xs font-bold ${meta.pill}`}>
                {meta.label}
              </span>
              <span className="rounded-full bg-sky-50 px-3 py-1 text-xs font-bold text-sky-700">
                {LEVEL_LABELS[course.level] || course.level}
              </span>
              <span
                className={`rounded-full px-3 py-1 text-xs font-bold ${
                  course.is_published
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-amber-50 text-amber-700'
                }`}
              >
                {course.is_published ? 'Publié' : 'Brouillon'}
              </span>
            </div>

            <h1 className="mt-4 text-2xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-3xl">
              {course.title}
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-500">{course.description}</p>

            {/* Statistiques du cours */}
            <div className="mt-5 flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-600">
              <span className="inline-flex items-center gap-1 text-slate-800">
                <Star className="size-3.5 fill-amber-400 text-amber-400" />
                4.9
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Users className="size-3.5 text-slate-400" />
                {enrollmentsCount} {enrollmentsCount > 1 ? 'apprenants' : 'apprenant'}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Layers className="size-3.5 text-slate-400" />
                {modules.length} {modules.length > 1 ? 'modules' : 'module'}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="size-3.5 text-slate-400" />
                {durationMinutes} min
              </span>
            </div>

            {/* Formateur */}
            <div className="mt-5 flex items-center gap-3">
              <span
                className={`grid size-10 shrink-0 place-items-center rounded-full text-xs font-extrabold text-white shadow-sm ${meta.avatarBg}`}
              >
                {getInitials(teacherName)}
              </span>
              <div>
                <p className="inline-flex items-center gap-1 text-xs font-bold text-slate-900">
                  {teacherName}
                  <BadgeCheck className="size-3.5 text-indigo-500" />
                </p>
                <p className="text-[11px] text-slate-400">{meta.roleSubtitle}</p>
              </div>
            </div>

            {/* Boutons d'action */}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              {enrollment ? (
                <>
                  <span className="inline-flex h-11 items-center gap-2 rounded-xl bg-emerald-500 px-5 text-xs font-bold text-white shadow-md shadow-emerald-500/25">
                    <CheckCircle2 className="size-4" />
                    {progressPercent === 100 ? 'Cours terminé' : 'Inscription active'}
                  </span>
                  <button
                    type="button"
                    onClick={scrollToPlayer}
                    className="inline-flex h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 text-xs font-bold text-slate-800 transition hover:bg-slate-50"
                  >
                    <PlayCircle className="size-4 text-slate-600" />
                    Reprendre la leçon
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  disabled={enrolling}
                  onClick={handleEnroll}
                  className="inline-flex h-11 items-center gap-2 rounded-xl bg-gradient-to-r from-[#5b4df6] to-[#7456f8] px-6 text-xs font-bold text-white shadow-lg shadow-indigo-500/30 transition hover:brightness-110 disabled:opacity-50"
                >
                  <CheckCircle2 className="size-4" />
                                    {enrolling ? 'Inscription en cours...' : 'S’inscrire à ce cours'}
                </button>
              )}

              {activeLive && (
                <button
                  type="button"
                  onClick={() => navigate(`/live/${activeLive.public_token}`)}
                  className="inline-flex h-11 items-center gap-2 rounded-xl bg-rose-600 px-5 text-xs font-bold text-white shadow-md shadow-rose-600/25 transition hover:bg-rose-700"
                >
                  <Radio className="size-4 animate-pulse" />
                  {isCourseTeacher ? 'Ouvrir mon live en cours' : 'Rejoindre le live'}
                </button>
              )}

              {isCourseTeacher && !activeLive && (
                <button
                  type="button"
                  onClick={() => setShowLiveModal(true)}
                  className="inline-flex h-11 items-center gap-2 rounded-xl bg-rose-600 px-5 text-xs font-bold text-white shadow-md shadow-rose-600/25 transition hover:bg-rose-700"
                >
                  <Radio className="size-4" />
                  Démarrer un live
                </button>
              )}
            
            </div>

            {actionError && (
              <p className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700">
                {actionError}
              </p>
            )}
          </div>

          {/* Colonne droite : image couverture + carte progression flottante */}
          <div className="relative min-h-[240px] bg-slate-900 lg:col-span-5">
            <img
              src={meta.cover}
              alt={course.title}
              className="h-full w-full object-cover"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/50 via-transparent to-transparent" />

            {/* Carte progression flottante en bas à droite */}
            <div className="absolute bottom-4 right-4 flex items-center gap-3 rounded-2xl bg-white/95 px-4 py-3 shadow-xl backdrop-blur-md">
              <ProgressRing percent={progressPercent} size={48} />
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Progression
                </p>
                <p className="text-xs font-extrabold text-slate-900">
                  {completedCount}/{totalLessons} leçons
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* GRILLE PRINCIPALE : 2 COLONNES (GAUCHE = LECTEUR + PROGRAMME + À PROPOS / DROITE = PROGRESSION + FORMATEUR) */}
        <main className="mt-6 grid items-start gap-6 lg:grid-cols-12">
          {/* COLONNE GAUCHE */}
          <div className="space-y-6 lg:col-span-8">
            {/* 1. LECTEUR DE LEÇON */}
            <section
              ref={playerRef}
              className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm"
            >
              {activeLesson ? (
                <>
                  {/* Zone lecteur sombre */}
                  <div className="relative flex min-h-[270px] flex-col items-center justify-center overflow-hidden bg-slate-900 p-6 text-center text-white sm:min-h-[320px]">
                    <img
                      src={meta.cover}
                      alt=""
                      className="pointer-events-none absolute inset-0 h-full w-full scale-105 object-cover opacity-20 blur-sm"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#1e1b4b]/90 via-[#312e81]/80 to-[#1e1b4b]/95" />

                    <div className="relative z-10 flex w-full max-w-md flex-col items-center">
                      {activeLesson.video_url ? (
                        <a
                          href={activeLesson.video_url}
                          target="_blank"
                          rel="noreferrer"
                          className="grid size-14 place-items-center rounded-full border border-white/25 bg-white/15 text-white backdrop-blur-md transition hover:scale-105 hover:bg-indigo-500"
                        >
                          <Play className="ml-0.5 size-6 fill-white" />
                        </a>
                      ) : (
                        <span className="grid size-14 place-items-center rounded-full border border-white/25 bg-white/15 text-white backdrop-blur-md">
                          <Play className="ml-0.5 size-6 fill-white" />
                        </span>
                      )}

                      <p className="mt-4 text-[11px] font-bold uppercase tracking-widest text-indigo-200">
                        Leçon {currentIndex + 1} sur {totalLessons}
                        {activeLesson.duration_minutes
                          ? ` · ${activeLesson.duration_minutes} min`
                          : ''}
                      </p>
                      <h2 className="mt-1.5 text-lg font-extrabold leading-snug text-white sm:text-xl">
                        {activeLesson.title}
                      </h2>

                      {/* Barre de lecture stylisée */}
                      <div className="mt-5 flex w-full items-center gap-3 text-[11px] text-indigo-200/80">
                        <span>0:00</span>
                        <div className="h-1 flex-1 overflow-hidden rounded-full bg-white/20">
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${
                              isActiveLessonDone ? 'w-full bg-emerald-400' : 'w-1/3 bg-indigo-400'
                            }`}
                          />
                        </div>
                        <span>
                          {activeLesson.duration_minutes
                            ? `${activeLesson.duration_minutes}:00`
                            : '10:00'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Description de la leçon + bouton Terminée */}
                  <div className="p-6">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <h3 className="text-base font-extrabold text-slate-900">
                          {activeLesson.title}
                        </h3>
                        <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-slate-500">
                          <Video className="size-3.5 text-slate-400" />
                          <span>
                            {activeLesson.moduleTitle}
                            {activeLesson.duration_minutes
                              ? ` · ${activeLesson.duration_minutes} minutes`
                              : ''}
                          </span>
                        </p>
                      </div>

                      <button
                        type="button"
                        disabled={togglingLesson}
                        onClick={() => handleToggleLessonCompleted(activeLesson.id)}
                        className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition disabled:opacity-50 ${
                          isActiveLessonDone
                            ? 'border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                            : 'border border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-600 hover:text-white'
                        }`}
                      >
                        <Check className="size-3.5" />
                        <span>
                          {isActiveLessonDone ? 'Terminée' : 'Marquer comme terminée'}
                        </span>
                      </button>
                    </div>

                    <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-slate-600">
                      {activeLesson.content}
                    </p>

                    {/* Navigation Précédente / Suivante */}
                    <div className="mt-6 flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
                      <button
                        type="button"
                        disabled={!prevLesson}
                        onClick={() => prevLesson && setActiveLessonId(prevLesson.id)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-40"
                      >
                        <ChevronLeft className="size-4" />
                        Leçon précédente
                      </button>

                      <button
                        type="button"
                        disabled={!nextLesson}
                        onClick={() => nextLesson && setActiveLessonId(nextLesson.id)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white transition hover:bg-indigo-600 disabled:opacity-40"
                      >
                        Leçon suivante
                        <ChevronRight className="size-4" />
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <div className="p-12 text-center">
                  <BookOpen className="mx-auto size-10 text-slate-300" />
                  <h2 className="mt-3 text-base font-bold text-slate-800">
                    Aucune leçon disponible pour ce cours
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Les modules et leçons n&apos;ont pas encore été ajoutés à ce cours.
                  </p>
                </div>
              )}
            </section>

            {/* 2. PROGRAMME DU COURS (ACCORDÉONS MODULES 01, 02, 03...) */}
            <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-base font-extrabold text-slate-900">Programme du cours</h2>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {modules.length} {modules.length > 1 ? 'modules' : 'module'} · {totalLessons}{' '}
                    {totalLessons > 1 ? 'leçons' : 'leçon'} · {durationMinutes} minutes
                  </p>
                </div>

                {modules.length > 0 && (
                  <button
                    type="button"
                    onClick={toggleAllModules}
                    className="text-xs font-bold text-indigo-600 transition hover:text-indigo-700"
                  >
                    {allExpanded ? 'Tout replier' : 'Tout déplier'}
                  </button>
                )}
              </div>

              {modules.length === 0 ? (
                <p className="mt-4 text-xs text-slate-400">Aucun module enregistré.</p>
              ) : (
                <div className="mt-5 space-y-3">
                  {modules.map((mod, modIndex) => {
                    const modLessons = mod.lessons || []
                    const modDoneCount = modLessons.filter((l) =>
                      completedLessonIds.includes(l.id),
                    ).length
                    const isOpen = expandedModules.includes(mod.id)

                    return (
                      <div
                        key={mod.id}
                        className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white"
                      >
                        <button
                          type="button"
                          onClick={() => toggleModule(mod.id)}
                          className="flex w-full items-center justify-between gap-3 p-4 text-left transition hover:bg-slate-50/80"
                        >
                          <div className="flex min-w-0 items-center gap-3.5">
                            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-slate-100 text-xs font-extrabold text-slate-700">
                              {String(modIndex + 1).padStart(2, '0')}
                            </span>
                            <div className="min-w-0">
                              <h3 className="truncate text-sm font-extrabold text-slate-900">
                                {mod.title}
                              </h3>
                              {mod.description && (
                                <p className="mt-0.5 truncate text-xs text-slate-500">
                                  {mod.description}
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="flex shrink-0 items-center gap-2 text-xs font-semibold text-slate-500">
                            <span>
                              {modDoneCount}/{modLessons.length}
                            </span>
                            <ChevronDown
                              className={`size-4 text-slate-400 transition-transform duration-200 ${
                                isOpen ? 'rotate-180' : ''
                              }`}
                            />
                          </div>
                        </button>

                        {isOpen && modLessons.length > 0 && (
                          <ul className="divide-y divide-slate-100 border-t border-slate-100 bg-slate-50/50">
                            {modLessons.map((lesson) => {
                              const isActive = activeLesson?.id === lesson.id
                              const isDone = completedLessonIds.includes(lesson.id)

                              return (
                                <li key={lesson.id}>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setActiveLessonId(lesson.id)
                                      playerRef.current?.scrollIntoView({
                                        behavior: 'smooth',
                                        block: 'nearest',
                                      })
                                    }}
                                    className={`flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-xs transition ${
                                      isActive
                                        ? 'bg-indigo-50/90 font-bold text-indigo-700'
                                        : 'font-medium text-slate-700 hover:bg-white'
                                    }`}
                                  >
                                    <span className="flex min-w-0 items-center gap-2.5">
                                      {isDone ? (
                                        <CheckCircle2 className="size-4 shrink-0 text-emerald-500" />
                                      ) : (
                                        <PlayCircle
                                          className={`size-4 shrink-0 ${
                                            isActive ? 'text-indigo-600' : 'text-slate-400'
                                          }`}
                                        />
                                      )}
                                      <span className="truncate">{lesson.title}</span>
                                    </span>

                                    {lesson.duration_minutes && (
                                      <span className="shrink-0 text-[11px] text-slate-400">
                                        {lesson.duration_minutes} min
                                      </span>
                                    )}
                                  </button>
                                </li>
                              )
                            })}
                          </ul>
                        )}
                      </div>
                    )
                  })}
                </div>
              )}
            </section>

            {/* 3. À PROPOS DE CE COURS */}
            <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
              <h2 className="text-base font-extrabold text-slate-900">À propos de ce cours</h2>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                {course.description}
              </p>

              <div className="mt-5 grid gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
                  <BookOpen className="size-4 text-indigo-500" />
                  <p className="mt-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Niveau
                  </p>
                  <p className="mt-0.5 text-xs font-extrabold text-slate-900">
                    {LEVEL_LABELS[course.level] || course.level}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
                  <Layers className="size-4 text-indigo-500" />
                  <p className="mt-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Structure
                  </p>
                  <p className="mt-0.5 text-xs font-extrabold text-slate-900">
                    {modules.length} modules · {totalLessons} leçons
                  </p>
                </div>

                <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
                  <Clock className="size-4 text-indigo-500" />
                  <p className="mt-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Durée totale
                  </p>
                  <p className="mt-0.5 text-xs font-extrabold text-slate-900">
                    {durationMinutes} minutes
                  </p>
                </div>
              </div>
            </section>
          </div>

          {/* COLONNE DROITE (STICKY : VOTRE PROGRESSION + LE FORMATEUR) */}
          <aside className="space-y-6 lg:sticky lg:top-20 lg:col-span-4">
            {/* Carte Votre progression */}
            <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
              <div className="flex items-center gap-4">
                <ProgressRing percent={progressPercent} size={56} />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-extrabold text-slate-900">Votre progression</p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {completedCount} leçons sur {totalLessons}
                  </p>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        progressPercent === 100 ? 'bg-emerald-500' : 'bg-[#5b4df6]'
                      }`}
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                </div>
              </div>

              <ul className="mt-6 space-y-2.5 border-t border-slate-100 pt-5 text-xs text-slate-600">
                <li className="flex items-center gap-2.5">
                  <Check className="size-3.5 shrink-0 text-emerald-500" />
                  <span>
                    {modules.length} {modules.length > 1 ? 'modules structurés' : 'module structuré'}
                  </span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="size-3.5 shrink-0 text-emerald-500" />
                  <span>
                    {totalLessons} {totalLessons > 1 ? 'leçons vidéo et texte' : 'leçon vidéo et texte'}
                  </span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="size-3.5 shrink-0 text-emerald-500" />
                  <span>Suivi de progression automatique</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="size-3.5 shrink-0 text-emerald-500" />
                  <span>Accès multi-appareils sécurisé</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="size-3.5 shrink-0 text-emerald-500" />
                  <span>Certificat à la fin du parcours</span>
                </li>
              </ul>

              {enrollment ? (
                <button
                  type="button"
                  onClick={scrollToPlayer}
                  className="mt-6 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-xs font-bold text-slate-800 transition hover:bg-slate-50"
                >
                  <PlayCircle className="size-4" />
                  <span>Continuer la formation</span>
                </button>
              ) : (
                <button
                  type="button"
                  disabled={enrolling}
                  onClick={handleEnroll}
                  className="mt-6 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#5b4df6] to-[#7456f8] px-4 text-xs font-bold text-white shadow-md shadow-indigo-500/25 transition hover:brightness-110 disabled:opacity-50"
                >
                  <PlayCircle className="size-4" />
                  <span>{enrolling ? 'Inscription...' : 'Commencer la formation'}</span>
                </button>
              )}

              <p className="mt-2.5 text-center text-[11px] text-slate-400">
                Inscription immédiate · sans frais
              </p>
            </div>

            {/* Carte Le formateur */}
            <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
              <h2 className="text-sm font-extrabold text-slate-900">Le formateur</h2>

              <div className="mt-4 flex items-center gap-3">
                <span
                  className={`grid size-11 shrink-0 place-items-center rounded-full text-xs font-extrabold text-white shadow-sm ${meta.avatarBg}`}
                >
                  {getInitials(teacherName)}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-slate-900">{teacherName}</p>
                  <p className="truncate text-[11px] text-slate-400">{meta.roleSubtitle}</p>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-3 divide-x divide-slate-200/70 rounded-xl bg-slate-50 py-3 text-center">
                <div>
                  <p className="text-sm font-extrabold text-slate-900">{modules.length}</p>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    Modules
                  </p>
                </div>
                <div>
                  <p className="text-sm font-extrabold text-slate-900">4,9</p>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    Note
                  </p>
                </div>
                <div>
                  <p className="text-sm font-extrabold text-slate-900">{enrollmentsCount}</p>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    Apprenants
                  </p>
                </div>
              </div>

              <p className="mt-3.5 text-xs leading-relaxed text-slate-500">
                Accompagne les apprenants sur les architectures modernes, la qualité du code et les
                bonnes pratiques en production.
              </p>
            </div>
          </aside>
                </main>
      </div>

      {showLiveModal && (
        <StartLiveModal
          courseId={course.id}
          courseTitle={course.title}
          onClose={() => setShowLiveModal(false)}
          onStarted={(live) => {
            setActiveLive(live)
            setShowLiveModal(false)
            navigate(`/live/${live.public_token}`)
          }}
        />
      )}
    </AppLayout>
  )
}
    
  

