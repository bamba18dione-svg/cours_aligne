import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  BadgeCheck,
  BookOpen,
  CheckCircle2,
  Clock,
  GraduationCap,
  Hand,
  Layers,
  MessageSquare,
  PlayCircle,
  Radio,
  Search,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Users,
  Video,
} from 'lucide-react'
import { http } from '../api/http'
import { PublicHeader } from '../components/PublicHeader'
import { getCourseMedia, getInitials, LEVEL_LABELS } from '../utils/courseMedia'

const CATEGORY_TABS = [
  { value: '', label: 'Toutes les thématiques' },
  { value: '1', label: 'Développement' },
  { value: '2', label: 'Data & IA' },
  { value: '3', label: 'Métiers & Pratique' },
]

const ADVANTAGES = [
  {
    title: 'Modules progressifs & concrets',
    desc: 'Chaque formation combine chapitres ciblés, ressources écrites, vidéos et validation instantanée de vos acquis.',
    icon: Layers,
    accent: 'bg-indigo-50 text-indigo-600',
  },
  {
    title: 'Classes en direct interactives',
    desc: 'Rejoignez des séances live jusqu’à 30 participants avec salle d’attente, chat temps réel, main levée et réactions.',
    icon: Video,
    accent: 'bg-rose-50 text-rose-600',
  },
  {
    title: 'Suivi automatique d’avancement',
    desc: 'Votre progression est sauvegardée en base de données après chaque leçon pour reprendre sans jamais perdre le fil.',
    icon: TrendingUp,
    accent: 'bg-emerald-50 text-emerald-600',
  },
  {
    title: 'Sécurité & rôles maîtrisés',
    desc: 'Authentification JWT, gestion des sessions actives et espaces dédiés selon que vous soyez apprenant ou formateur.',
    icon: ShieldCheck,
    accent: 'bg-violet-50 text-violet-600',
  },
]

const ROLE_SPACES = [
  {
    id: 'learner',
    label: 'Espace Apprenant',
    badge: 'Progression guidée',
    headline: 'Suivez vos cours à votre rythme, sans distraction',
    description:
      'Retrouvez toutes vos formations actives, mesurez votre taux de complétion en direct et accédez aux sessions live de vos formateurs en un clic.',
    bullets: [
      'Tableau de bord personnel avec progression moyenne et cours à reprendre',
      'Validation de chaque leçon avec mise à jour immédiate du pourcentage',
      'Accès prioritaire aux classes virtuelles liées à vos formations',
    ],
    ctaLabel: 'Créer mon compte apprenant',
    ctaTo: '/register',
  },
  {
    id: 'teacher',
    label: 'Espace Formateur',
    badge: 'Studio pédagogique',
    headline: 'Créez vos parcours et animez vos directs de A à Z',
    description:
      'Construisez vos cours en brouillon puis publiez-les, programmez vos séances live, partagez un lien d’invitation externe et pilotez votre salle d’attente.',
    bullets: [
      'Création et publication rapide de formations avec modules et leçons',
      'Planification de directs avec capacité maîtrisée et contrôle des invités',
      'Console live avec file de mains levées, chat et réactions pédagogiques',
    ],
    ctaLabel: 'Accéder à l’espace formateur',
    ctaTo: '/login',
  },
  {
    id: 'admin',
    label: 'Administration',
    badge: 'Gouvernance & contrôle',
    headline: 'Supervisez les comptes, les rôles et la sécurité',
    description:
      'Une console dédiée pour piloter les utilisateurs inscrits, attribuer les rôles formateur ou apprenant et révoquer les sessions à distance.',
    bullets: [
      'Annuaire complet filtrable par nom, email ou rôle',
      'Attribution de rôles et activation/désactivation instantanée des comptes',
      'Révocation centralisée des sessions JWT en cas de besoin',
    ],
    ctaLabel: 'Connexion administrateur',
    ctaTo: '/login',
  },
]

export function VisitorLandingPage() {
  const navigate = useNavigate()
  const { hash } = useLocation()
  const [courses, setCourses] = useState([])
  const [totalCourses, setTotalCourses] = useState(0)
  const [selectedCategory, setSelectedCategory] = useState('')
  const [heroQuery, setHeroQuery] = useState('')
  const [activeSpace, setActiveSpace] = useState('learner')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!hash) return
    const target = document.getElementById(hash.slice(1))
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' })
    }
  }, [hash])

  const currentUser = (() => {
    const raw = localStorage.getItem('user')
    const token = localStorage.getItem('access_token')
    return raw && token ? JSON.parse(raw) : null
  })()

  useEffect(() => {
    let cancelled = false
    const loadCourses = async () => {
      setLoading(true)
      try {
        const res = await http.get('/courses', {
          params: {
            page: 1,
            per_page: 6,
            ...(selectedCategory ? { categorie: selectedCategory } : {}),
          },
        })
        if (cancelled) return
        setCourses(res.data.courses || [])
        if (!selectedCategory) {
          setTotalCourses(res.data.Extra?.total ?? (res.data.courses || []).length)
        }
      } catch {
        // Garde la page accessible même en cas d'indisponibilité temporaire
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    loadCourses()
    return () => {
      cancelled = true
    }
  }, [selectedCategory])

  const handleHeroSearch = (e) => {
    e.preventDefault()
    const q = heroQuery.trim()
    navigate(q ? `/catalogue?recherche=${encodeURIComponent(q)}` : '/catalogue')
  }

  const spotlightCourse = courses[0] || null
  const spotlightMedia = getCourseMedia(spotlightCourse)
  const selectedSpaceData =
    ROLE_SPACES.find((item) => item.id === activeSpace) || ROLE_SPACES[0]

  const totalLessonsPreview = courses.reduce((sum, c) => sum + (c.lessons_count ?? 0), 0)
  const totalEnrolledPreview = courses.reduce((sum, c) => sum + (c.enrollments_count ?? 0), 0)

  return (
    <div className="min-h-screen bg-[#f8f9fc] text-slate-900">
      <PublicHeader />

      {/* HERO VISITEUR : RECHERCHE DIRECTE + APERÇU RÉEL D'UN COURS & D'UN LIVE */}
      <section className="relative overflow-hidden border-b border-slate-200/80 bg-gradient-to-b from-white via-indigo-50/35 to-[#f8f9fc]">
        <div className="pointer-events-none absolute -left-24 top-10 size-72 rounded-full bg-indigo-400/10 blur-3xl" />
        <div className="pointer-events-none absolute -right-24 bottom-0 size-80 rounded-full bg-violet-400/15 blur-3xl" />

        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:py-16">
          {/* Colonne gauche : proposition de valeur + barre de recherche */}
          <div className="lg:col-span-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-white px-3.5 py-1 text-[11px] font-bold text-indigo-700 shadow-2xs">
              <Sparkles className="size-3.5 text-amber-500" />
              Formation continue · Modules pratiques &amp; classes live
            </span>

            <h1 className="mt-5 text-4xl font-extrabold leading-[1.08] tracking-tight text-slate-900 sm:text-5xl">
              Montez en compétence par{' '}
              <span className="bg-gradient-to-r from-[#5b4df6] to-[#7c3aed] bg-clip-text text-transparent">
                la pratique et le direct
              </span>
            </h1>

            <p className="mt-4 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base">
              Explorez librement nos parcours en développement, data et métiers du numérique, suivez
              votre avancement leçon par leçon et échangez en direct avec vos formateurs.
            </p>

            {/* Recherche rapide directement depuis la page visiteur */}
            <form
              onSubmit={handleHeroSearch}
              className="mt-6 flex flex-col gap-2 rounded-2xl border border-slate-200/90 bg-white p-2 shadow-lg shadow-indigo-950/5 sm:flex-row sm:items-center"
            >
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={heroQuery}
                  onChange={(e) => setHeroQuery(e.target.value)}
                  placeholder="Rechercher un sujet : React, SQL, Node.js, Python..."
                  className="h-11 w-full rounded-xl bg-transparent pl-10 pr-3 text-sm text-slate-900 outline-none placeholder:text-slate-400"
                />
              </div>
              <button
                type="submit"
                className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#5b4df6] to-[#7456f8] px-5 text-xs font-bold text-white shadow-md shadow-indigo-500/25 transition hover:brightness-110"
              >
                <span>Trouver un cours</span>
                <ArrowRight className="size-4" />
              </button>
            </form>

            {/* Accès rapide + chiffres réels */}
            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-semibold text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="size-4 text-emerald-500" />
                {totalCourses || courses.length} formations publiées
              </span>
              <span className="inline-flex items-center gap-1.5">
                <PlayCircle className="size-4 text-indigo-500" />
                {totalLessonsPreview} leçons disponibles
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Radio className="size-4 text-rose-500" />
                Sessions en direct intégrées
              </span>
            </div>
          </div>

          {/* Colonne droite : Bento dynamique avec vrai cours + carte Live interactif */}
          <div className="lg:col-span-6">
            <div className="relative">
              {/* Carte principale avec vraie photo de cours */}
              <div className="overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-2xl shadow-indigo-950/10">
                <div className="relative h-56 overflow-hidden bg-slate-900">
                  <img
                    src={spotlightMedia.cover}
                    alt={spotlightCourse?.title || 'Formation en ligne'}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-900/35 to-transparent" />

                  <div className="absolute left-4 top-4 flex items-center gap-2">
                    <span className="rounded-full bg-white/95 px-3 py-1 text-[11px] font-bold text-indigo-700 shadow-sm">
                      À la une
                    </span>
                    <span className="rounded-full bg-slate-950/60 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-md">
                      {spotlightMedia.label}
                    </span>
                  </div>

                  <div className="absolute bottom-4 left-4 right-4 text-white">
                    <p className="text-[11px] font-semibold text-indigo-200">
                      {spotlightCourse?.teacher?.name || 'Équipe pédagogique Cours-Alygne'}
                    </p>
                    <h2 className="mt-0.5 line-clamp-2 text-lg font-extrabold leading-snug">
                      {spotlightCourse?.title || 'Maîtrisez les architectures web modernes'}
                    </h2>
                  </div>
                </div>

                <div className="p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-semibold text-slate-500">
                    <span className="inline-flex items-center gap-1.5">
                      <Layers className="size-3.5 text-indigo-500" />
                      {spotlightCourse?.modules_count ?? 3} modules structurés
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <BookOpen className="size-3.5 text-violet-500" />
                      {spotlightCourse?.lessons_count ?? 12} leçons
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Users className="size-3.5 text-emerald-500" />
                      {Math.max(totalEnrolledPreview, spotlightCourse?.enrollments_count ?? 0)} inscrits
                    </span>
                  </div>

                  {/* Mini encart classe en direct intégrée */}
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-indigo-100 bg-indigo-50/70 p-3.5">
                    <div className="flex items-center gap-2.5">
                      <span className="grid size-9 place-items-center rounded-xl bg-rose-600 text-white shadow-sm shadow-rose-500/30">
                        <Radio className="size-4 animate-pulse" />
                      </span>
                      <div>
                        <p className="text-xs font-extrabold text-slate-900">
                          Classe virtuelle &amp; coaching live
                        </p>
                        <p className="text-[11px] text-slate-600">
                          Chat temps réel, main levée et salle d’attente formateur
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 text-indigo-600">
                      <span className="grid size-7 place-items-center rounded-lg bg-white shadow-2xs">
                        <MessageSquare className="size-3.5" />
                      </span>
                      <span className="grid size-7 place-items-center rounded-lg bg-white shadow-2xs">
                        <Hand className="size-3.5" />
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION FORMATIONS AVEC PHOTOS DE COUVERTURE + FILTRE PAR CATÉGORIE EN DIRECT */}
      <section id="formations" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-widest text-indigo-600">
              Aperçu du catalogue
            </p>
            <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Parcourez nos formations publiées
            </h2>
            <p className="mt-1.5 max-w-2xl text-sm text-slate-500">
              Filtrez directement par domaine pour découvrir les programmes, durées et formateurs
              disponibles sur la plateforme.
            </p>
          </div>

          <Link
            to="/catalogue"
            className="inline-flex shrink-0 items-center gap-1.5 text-xs font-bold text-indigo-600 transition hover:text-indigo-700"
          >
            <span>Ouvrir le catalogue complet ({totalCourses || courses.length})</span>
            <ArrowRight className="size-4" />
          </Link>
        </div>

        {/* Onglets de filtre thématique */}
        <div className="mt-6 flex flex-wrap gap-2">
          {CATEGORY_TABS.map((tab) => (
            <button
              key={tab.value || 'all'}
              type="button"
              onClick={() => setSelectedCategory(tab.value)}
              className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                selectedCategory === tab.value
                  ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-500/25'
                  : 'border border-slate-200 bg-white text-slate-600 hover:border-indigo-300 hover:text-indigo-600'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
              >
                <div className="h-44 animate-pulse bg-slate-200" />
                <div className="space-y-3 p-5">
                  <div className="h-5 w-3/4 animate-pulse rounded bg-slate-200" />
                  <div className="h-4 w-full animate-pulse rounded bg-slate-100" />
                  <div className="h-10 w-full animate-pulse rounded-xl bg-slate-100" />
                </div>
              </div>
            ))}
          </div>
        ) : courses.length === 0 ? (
          <div className="mt-7 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
            <BookOpen className="mx-auto size-10 text-slate-300" />
            <p className="mt-3 text-sm font-bold text-slate-700">
              Aucune formation dans cette catégorie pour le moment.
            </p>
            <button
              type="button"
              onClick={() => setSelectedCategory('')}
              className="mt-3 text-xs font-bold text-indigo-600 hover:underline"
            >
              Afficher toutes les thématiques
            </button>
          </div>
        ) : (
          <div className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {courses.map((course) => {
              const media = getCourseMedia(course)
              const teacherName = course.teacher?.name || 'Formateur Cours-Alygne'
              const modulesCount = course.modules_count ?? 0
              const lessonsCount = course.lessons_count ?? 0
              const durationMinutes = course.duration_minutes ?? 0

              return (
                <article
                  key={course.id}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs transition duration-300 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-xl hover:shadow-indigo-900/5"
                >
                  {/* Photo du cours conservée et enrichie */}
                  <div className="relative h-44 overflow-hidden bg-slate-900">
                    <img
                      src={media.cover}
                      alt={course.title}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <div
                      className={`absolute inset-0 bg-gradient-to-tr ${media.overlay}`}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/65 via-transparent to-transparent" />

                    <div className="absolute left-3.5 top-3.5 flex flex-wrap gap-1.5">
                      <span
                        className={`rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-bold shadow-xs ${media.pillText}`}
                      >
                        {media.label}
                      </span>
                      <span className="rounded-full bg-slate-950/65 px-2.5 py-0.5 text-[11px] font-semibold text-white backdrop-blur-sm">
                        {LEVEL_LABELS[course.level] || course.level}
                      </span>
                    </div>

                    <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between text-[11px] font-semibold text-white">
                      <span className="inline-flex items-center gap-1">
                        <PlayCircle className="size-3.5" />
                        {lessonsCount} leçon{lessonsCount > 1 ? 's' : ''}
                      </span>
                      {durationMinutes > 0 && (
                        <span className="inline-flex items-center gap-1">
                          <Clock className="size-3.5" />
                          {durationMinutes} min
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <h3 className="line-clamp-2 text-base font-extrabold leading-snug text-slate-900 transition group-hover:text-indigo-600">
                        {course.title}
                      </h3>
                      <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-500">
                        {course.description}
                      </p>

                      <div className="mt-4 flex items-center gap-4 text-[11px] font-semibold text-slate-500">
                        <span className="inline-flex items-center gap-1">
                          <Layers className="size-3.5 text-slate-400" />
                          {modulesCount} module{modulesCount > 1 ? 's' : ''}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Users className="size-3.5 text-slate-400" />
                          {course.enrollments_count ?? 0} inscrit
                          {(course.enrollments_count ?? 0) > 1 ? 's' : ''}
                        </span>
                      </div>
                    </div>

                    <div className="mt-5 border-t border-slate-100 pt-4">
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`grid size-8 shrink-0 place-items-center rounded-full text-[11px] font-extrabold text-white ${media.avatarBg}`}
                        >
                          {getInitials(teacherName)}
                        </span>
                        <div className="min-w-0">
                          <p className="inline-flex items-center gap-1 text-xs font-bold text-slate-900">
                            <span className="truncate">{teacherName}</span>
                            <BadgeCheck className="size-3.5 shrink-0 text-indigo-500" />
                          </p>
                          <p className="truncate text-[11px] text-slate-400">
                            {media.roleSubtitle}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => navigate(`/courses/${course.id}`)}
                        className="mt-4 inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-[#f1f3ff] text-xs font-bold text-indigo-600 transition hover:bg-indigo-600 hover:text-white"
                      >
                        <span>Consulter le programme</span>
                        <ArrowRight className="size-3.5" />
                      </button>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </section>

      {/* SECTION ATOUTS PÉDAGOGIQUES (ORIGINALE, 4 CARTES) */}
      <section
        id="atouts"
        className="border-y border-slate-200/80 bg-white py-16"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <p className="text-[11px] font-bold uppercase tracking-widest text-indigo-600">
              Méthode &amp; Outils
            </p>
            <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Conçu pour apprendre vite et pratiquer en direct
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Au-delà des simples vidéos enregistrées, la plateforme réunit suivi structuré et
              interaction temps réel avec les formateurs.
            </p>
          </div>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {ADVANTAGES.map((item) => {
              const Icon = item.icon
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-slate-200/80 bg-[#fbfbfd] p-5 transition hover:border-indigo-200 hover:bg-white hover:shadow-md"
                >
                  <span
                    className={`grid size-11 place-items-center rounded-xl ${item.accent}`}
                  >
                    <Icon className="size-5" />
                  </span>
                  <h3 className="mt-4 text-sm font-extrabold text-slate-900">{item.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-500">{item.desc}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* SECTION INTERACTIVE : UN ESPACE CONNECTÉ ADAPTÉ À CHAQUE PROFIL */}
      <section id="espaces" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-10">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-widest text-indigo-600">
                Expérience sur mesure
              </p>
              <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                Un espace connecté dédié à votre rôle
              </h2>
            </div>

            <div className="flex flex-wrap gap-2">
              {ROLE_SPACES.map((space) => (
                <button
                  key={space.id}
                  type="button"
                  onClick={() => setActiveSpace(space.id)}
                  className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                    activeSpace === space.id
                      ? 'bg-slate-900 text-white shadow-sm'
                      : 'border border-slate-200 bg-slate-50 text-slate-600 hover:border-indigo-300 hover:text-indigo-600'
                  }`}
                >
                  {space.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-8 grid items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="inline-block rounded-full bg-indigo-50 px-3 py-1 text-[11px] font-bold text-indigo-700">
                {selectedSpaceData.badge}
              </span>
              <h3 className="mt-3 text-xl font-extrabold text-slate-900 sm:text-2xl">
                {selectedSpaceData.headline}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                {selectedSpaceData.description}
              </p>

              <ul className="mt-5 space-y-2.5">
                {selectedSpaceData.bullets.map((bullet) => (
                  <li key={bullet} className="flex items-start gap-2.5 text-xs font-medium text-slate-700 sm:text-sm">
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-500" />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>

              <Link
                to={currentUser ? '/tableau-de-bord' : selectedSpaceData.ctaTo}
                className="mt-6 inline-flex h-11 items-center gap-2 rounded-xl bg-gradient-to-r from-[#5b4df6] to-[#7456f8] px-5 text-xs font-bold text-white shadow-md shadow-indigo-500/25 transition hover:brightness-110"
              >
                <span>
                  {currentUser ? 'Ouvrir mon tableau de bord' : selectedSpaceData.ctaLabel}
                </span>
                <ArrowRight className="size-4" />
              </Link>
            </div>

            {/* Aperçu visuel de la sidebar connectée */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex items-center gap-1.5 border-b border-slate-200 pb-3">
                  <span className="size-2.5 rounded-full bg-rose-400" />
                  <span className="size-2.5 rounded-full bg-amber-400" />
                  <span className="size-2.5 rounded-full bg-emerald-400" />
                  <span className="ml-2 text-[11px] font-semibold text-slate-400">
                    {selectedSpaceData.label}
                  </span>
                </div>
                <div className="mt-3 grid grid-cols-12 gap-3">
                  <div className="col-span-5 space-y-1.5 rounded-xl border border-slate-200 bg-white p-2.5">
                    {(activeSpace === 'teacher'
                      ? ['Tableau de bord', 'Mes formations', 'Gérer les directs', 'Catalogue']
                      : activeSpace === 'admin'
                        ? ['Tableau de bord', 'Utilisateurs', 'Catalogue']
                        : ['Tableau de bord', 'Mes formations', 'Catalogue']
                    ).map((item, idx) => (
                      <div
                        key={item}
                        className={`rounded-lg px-2.5 py-1.5 text-[11px] font-bold ${
                          idx === 0
                            ? 'bg-indigo-50 text-indigo-700'
                            : 'text-slate-500'
                        }`}
                      >
                        {item}
                      </div>
                    ))}
                  </div>
                  <div className="col-span-7 space-y-2.5">
                    <div className="rounded-xl bg-gradient-to-r from-[#5b4df6] to-[#7c3aed] p-3 text-white">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-indigo-100">
                        Vue synthétique
                      </p>
                      <p className="mt-1 text-xs font-extrabold">{selectedSpaceData.label}</p>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="rounded-xl border border-slate-200 bg-white p-2.5">
                        <p className="text-[10px] text-slate-400">Cours</p>
                        <p className="mt-0.5 text-sm font-extrabold text-slate-900">
                          {totalCourses || courses.length}
                        </p>
                      </div>
                      <div className="rounded-xl border border-slate-200 bg-white p-2.5">
                        <p className="text-[10px] text-slate-400">Accès live</p>
                        <p className="mt-0.5 text-sm font-extrabold text-emerald-600">Actif</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* BANNIÈRE FINALE ORIGINALE */}
      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#1e1b4b] via-[#3730a3] to-[#6d28d9] p-8 text-white shadow-xl sm:p-12">
          <div className="relative z-10 flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-xl">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold text-indigo-100">
                <Sparkles className="size-3.5 text-amber-300" />
                Prêt à démarrer ?
              </span>
              <h2 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">
                Rejoignez votre prochain parcours dès maintenant
              </h2>
              <p className="mt-2 text-sm text-indigo-100/90">
                Ouvrez un compte en quelques secondes pour suivre vos leçons, sauvegarder vos
                progrès et participer aux sessions en direct.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                to={currentUser ? '/tableau-de-bord' : '/register'}
                className="inline-flex h-11 items-center gap-2 rounded-xl bg-white px-5 text-xs font-extrabold text-indigo-700 shadow-lg transition hover:bg-indigo-50"
              >
                <span>{currentUser ? 'Ouvrir mon espace' : 'Créer un compte gratuit'}</span>
                <ArrowRight className="size-4" />
              </Link>
              <Link
                to="/catalogue"
                className="inline-flex h-11 items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 text-xs font-bold text-white backdrop-blur-sm transition hover:bg-white/20"
              >
                Explorer le catalogue
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* PIED DE PAGE STRUCTURÉ */}
      <footer className="border-t border-slate-200/80 bg-white">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 text-xs text-slate-500 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
          <div className="lg:col-span-2">
            <div className="flex items-center gap-2.5">
              <span className="grid size-8 place-items-center rounded-lg bg-gradient-to-br from-[#5b4df6] to-[#7c3aed] text-white">
                <GraduationCap className="size-4" />
              </span>
              <span className="text-sm font-extrabold text-slate-900">Cours-Alygne</span>
            </div>
            <p className="mt-3 max-w-sm leading-relaxed">
              Plateforme d’apprentissage en ligne combinant formations modulaires, suivi de
              progression et classes virtuelles interactives.
            </p>
          </div>

          <div>
            <p className="font-extrabold uppercase tracking-wider text-slate-900">Découvrir</p>
            <ul className="mt-3 space-y-2">
              <li>
                <Link to="/catalogue" className="transition hover:text-indigo-600">
                  Catalogue des formations
                </Link>
              </li>
              <li>
                <a href="#atouts" className="transition hover:text-indigo-600">
                  Classes en direct
                </a>
              </li>
              <li>
                <a href="#espaces" className="transition hover:text-indigo-600">
                  Espaces dédiés
                </a>
              </li>
            </ul>
          </div>

          <div>
            <p className="font-extrabold uppercase tracking-wider text-slate-900">Accès membre</p>
            <ul className="mt-3 space-y-2">
              <li>
                <Link to="/login" className="transition hover:text-indigo-600">
                  Se connecter
                </Link>
              </li>
              <li>
                <Link to="/register" className="transition hover:text-indigo-600">
                  Créer un compte
                </Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t border-slate-100 py-4 text-center text-[11px] text-slate-400">
          © {new Date().getFullYear()} Cours-Alygne — Plateforme de formation en ligne &amp; classes live.
        </div>
      </footer>
    </div>
  )
}
