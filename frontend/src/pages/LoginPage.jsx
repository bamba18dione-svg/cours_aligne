import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { http } from '../api/http'

import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
  KeyRound,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
  Star,
  User as UserIcon,
  Users,
} from 'lucide-react'

const DEMO_ACCOUNTS = {
  learner: { email: 'learner@cours-alygne.test', password: 'Password123!' },
  teacher: { email: 'teacher@cours-alygne.test', password: 'Password123!' },
  admin: { email: 'admin@cours-alygne.test', password: 'Password123!' },
}

export function LoginPage({ defaultMode = 'login' }) {
  const navigate = useNavigate()
  const location = useLocation()
  const redirectTo = location.state?.from || '/tableau-de-bord'
  const infoMessage = location.state?.message || ''

  const [mode, setMode] = useState(defaultMode)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [passwordConfirmation, setPasswordConfirmation] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const passwordChecks = [
    { label: '8 caractères min.', ok: password.length >= 8 },
    { label: '1 majuscule (A-Z)', ok: /[A-Z]/.test(password) },
    { label: '1 minuscule (a-z)', ok: /[a-z]/.test(password) },
    { label: '1 chiffre (0-9)', ok: /[0-9]/.test(password) },
  ]

  const switchMode = (nextMode) => {
    setMode(nextMode)
    setError('')
  }

  const fillDemoAccount = (role) => {
    const account = DEMO_ACCOUNTS[role]
    if (!account) return
    setMode('login')
    setEmail(account.email)
    setPassword(account.password)
    setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (mode === 'register' && password !== passwordConfirmation) {
      setError('Les deux mots de passe ne correspondent pas.')
      return
    }

    setLoading(true)

    try {
      const response =
        mode === 'login'
          ? await http.post('/auth/login', { email, password })
          : await http.post('/auth/register', {
              name,
              email,
              password,
              password_confirmation: passwordConfirmation,
            })

      // Le backend renvoie : { success: true, data: { user, access_token, refresh_token } }
      const { access_token, refresh_token, user } = response.data.data

      localStorage.setItem('access_token', access_token)
      localStorage.setItem('refresh_token', refresh_token)
      localStorage.setItem('user', JSON.stringify(user))

      navigate(redirectTo, { replace: true })
    } catch (err) {
      const fieldErrors = err.response?.data?.error?.details?.fieldErrors
      const firstFieldError = fieldErrors
        ? Object.values(fieldErrors).flat()[0]
        : null
      const message =
        firstFieldError ||
        err.response?.data?.error?.message ||
        'Impossible de se connecter au serveur backend.'
      setError(message)
    } finally {
      setLoading(false)
    }
  }
  return (
    <div className="min-h-screen bg-[#fbfbfd] lg:grid lg:grid-cols-2">
      {/* COLONNE GAUCHE : FORMULAIRE DE CONNEXION */}
      <div className="flex flex-col justify-between px-6 py-6 sm:px-10">
        {/* Barre du haut : Logo + Retour à l'app */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="grid size-10 place-items-center rounded-xl bg-gradient-to-br from-[#6d5dfc] to-[#8b5cf6] text-white shadow-md shadow-indigo-500/30">
              <GraduationCap className="size-5" />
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

          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 transition hover:text-slate-800"
          >
            <ArrowLeft className="size-3.5" />
            <span>Retour à l&apos;app</span>
          </Link>
        </div>

        {/* Bloc central du formulaire */}
        <div className="mx-auto my-8 w-full max-w-[390px]">
          {/* Badge */}
          <span className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-[11px] font-semibold text-indigo-600">
            <Sparkles className="size-3" />
            {mode === 'login' ? 'Content de vous revoir' : 'Bienvenue sur Cours-Alygne'}
          </span>

          {/* Titre et sous-titre */}
          <h1 className="text-[28px] font-extrabold leading-tight tracking-tight text-slate-900">
            {mode === 'login'
              ? 'Connectez-vous à votre espace'
              : 'Créez votre compte apprenant'}
          </h1>
          <p className="mt-2 text-xs text-slate-500">
            {mode === 'login'
              ? 'Retrouvez vos formations, votre progression et vos certificats.'
              : 'Inscrivez-vous gratuitement pour accéder aux cours et suivre votre progression.'}
          </p>

          {/* Onglets Connexion / Inscription */}
          <div className="mt-6 grid grid-cols-2 rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => switchMode('login')}
              className={`rounded-lg py-2 text-xs font-semibold transition ${
                mode === 'login'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Connexion
            </button>
            <button
              type="button"
              onClick={() => switchMode('register')}
              className={`rounded-lg py-2 text-xs font-semibold transition ${
                mode === 'register'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Inscription
            </button>
          </div>

          {/* Message d'information quand un visiteur est redirigé vers /login */}
          {infoMessage && !error && (
            <div className="mt-4 rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-2.5 text-xs font-semibold text-indigo-700">
              {infoMessage}
            </div>
          )}

          {/* Message d'erreur renvoyé par le backend */}
          {error && (
            <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
              {error}
            </div>
          )}

          {/* Formulaire */}
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            {/* Nom complet (uniquement en mode Inscription) */}
            {mode === 'register' && (
              <div>
                <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Nom complet
                </label>
                <div className="relative">
                  <UserIcon className="pointer-events-none absolute left-3.5 top-3 size-4 text-slate-400" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    minLength={2}
                    placeholder="Awa Ndiaye"
                    className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>
              </div>
            )}

            {/* Adresse email */}
            <div>
              <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Adresse email
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-3 size-4 text-slate-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="vous@exemple.fr"
                  className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>
            </div>

            {/* Mot de passe */}
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Mot de passe
                </label>
                {mode === 'login' && (
                  <a
                    href="#"
                    className="text-[11px] font-semibold text-indigo-600 transition hover:text-indigo-700"
                  >
                    Oublié ?
                  </a>
                )}
              </div>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-3 size-4 text-slate-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="••••••••••"
                  className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-10 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-2.5 text-slate-400 transition hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
            </div>

            {/* Confirmation & règles de mot de passe (uniquement en mode Inscription) */}
            {mode === 'register' && (
              <>
                <div>
                  <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    Confirmation du mot de passe
                  </label>
                  <div className="relative">
                    <KeyRound className="pointer-events-none absolute left-3.5 top-3 size-4 text-slate-400" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={passwordConfirmation}
                      onChange={(e) => setPasswordConfirmation(e.target.value)}
                      required
                      placeholder="••••••••••"
                      className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-slate-200 bg-white p-3">
                  {passwordChecks.map((rule) => (
                    <div
                      key={rule.label}
                      className={`flex items-center gap-1.5 text-[11px] font-medium ${
                        rule.ok ? 'text-emerald-600' : 'text-slate-400'
                      }`}
                    >
                      <CheckCircle2 className="size-3.5 shrink-0" />
                      <span>{rule.label}</span>
                    </div>
                  ))}
                </div>
              </>
            )}

            {/* Case à cocher Rester connecté (uniquement en mode Connexion) */}
            {mode === 'login' && (
              <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-600">
                <input
                  type="checkbox"
                  className="size-3.5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />
                <span>Rester connecté sur cet appareil</span>
              </label>
            )}

            {/* Bouton principal */}
            <button
              type="submit"
              disabled={loading}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#5b4df6] via-[#6852f7] to-[#7456f8] px-5 text-sm font-bold text-white shadow-lg shadow-indigo-500/30 transition hover:brightness-110 disabled:opacity-50"
            >
              <ArrowRight className="size-4" />
              <span>
                {loading
                  ? mode === 'login'
                    ? 'Connexion en cours...'
                    : 'Création du compte...'
                  : mode === 'login'
                    ? 'Se connecter'
                    : 'Créer mon compte'}
              </span>
            </button>
          </form>

          {/* Comptes de démonstration (uniquement en mode Connexion) */}
          {mode === 'login' && (
            <div className="mt-5 rounded-xl border border-slate-200/80 bg-white p-3.5">
              <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                <Users className="size-3.5" />
                Comptes de démonstration
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => fillDemoAccount('learner')}
                  className={`rounded-lg border px-3 py-1 text-[11px] font-semibold transition ${
                    email === DEMO_ACCOUNTS.learner.email
                      ? 'border-indigo-400 bg-indigo-50 text-indigo-700'
                      : 'border-slate-200 bg-slate-50/70 text-slate-700 hover:border-indigo-300 hover:text-indigo-600'
                  }`}
                >
                  Apprenant
                </button>
                <button
                  type="button"
                  onClick={() => fillDemoAccount('teacher')}
                  className={`rounded-lg border px-3 py-1 text-[11px] font-semibold transition ${
                    email === DEMO_ACCOUNTS.teacher.email
                      ? 'border-indigo-400 bg-indigo-50 text-indigo-700'
                      : 'border-slate-200 bg-slate-50/70 text-slate-700 hover:border-indigo-300 hover:text-indigo-600'
                  }`}
                >
                  Formateur
                </button>
                <button
                  type="button"
                  onClick={() => fillDemoAccount('admin')}
                  className={`rounded-lg border px-3 py-1 text-[11px] font-semibold transition ${
                    email === DEMO_ACCOUNTS.admin.email
                      ? 'border-indigo-400 bg-indigo-50 text-indigo-700'
                      : 'border-slate-200 bg-slate-50/70 text-slate-700 hover:border-indigo-300 hover:text-indigo-600'
                  }`}
                >
                  Admin
                </button>
              </div>
            </div>
          )}

          {/* Séparateur OU CONTINUER AVEC */}
          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-slate-200" />
            <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Ou continuer avec
            </span>
            <div className="h-px flex-1 bg-slate-200" />
          </div>

          {/* Boutons Google / GitHub */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              className="flex h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              <svg className="size-4" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.49 12.27c0-.79-.07-1.55-.2-2.27H12v4.3h6.44a5.5 5.5 0 0 1-2.39 3.61v3h3.87c2.26-2.08 3.57-5.15 3.57-8.64Z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.96-1.07 7.95-2.91l-3.87-3c-1.07.72-2.45 1.15-4.08 1.15-3.14 0-5.8-2.12-6.75-4.97H1.25v3.1A12 12 0 0 0 12 24Z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.25 14.27A7.2 7.2 0 0 1 4.88 12c0-.79.14-1.56.37-2.27v-3.1H1.25A12 12 0 0 0 0 12c0 1.94.46 3.77 1.25 5.37l4-3.1Z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.76c1.76 0 3.34.61 4.59 1.8l3.44-3.44C17.95 1.19 15.23 0 12 0A12 12 0 0 0 1.25 6.63l4 3.1C6.2 6.88 8.86 4.76 12 4.76Z"
                />
              </svg>
              <span>Google</span>
            </button>

            <button
              type="button"
              className="flex h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              <svg className="size-4 fill-slate-900" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.7-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.09-.12-.29-.52-1.47.11-3.06 0 0 .97-.31 3.18 1.18a11.1 11.1 0 0 1 5.79 0c2.21-1.49 3.18-1.18 3.18-1.18.63 1.59.23 2.77.11 3.06.74.8 1.19 1.83 1.19 3.09 0 4.42-2.69 5.39-5.26 5.68.41.36.78 1.06.78 2.14 0 1.55-.01 2.8-.01 3.18 0 .31.21.68.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
              </svg>
              <span>GitHub</span>
            </button>
          </div>

          {/* Encadré de sécurité en bas */}
          <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-slate-200/70 bg-slate-50/80 p-3">
            <ShieldCheck className="mt-0.5 size-4 shrink-0 text-emerald-500" />
            <p className="text-[11px] leading-relaxed text-slate-500">
              Vos sessions sont protégées et visibles dans votre profil. Chaque connexion est
              journalisée pour votre sécurité.
            </p>
          </div>
        </div>

        <div />
      </div>

      {/* COLONNE DROITE : VISUEL + PROGRESSION + TÉMOIGNAGE + STATS */}
      <div
        className="relative hidden overflow-hidden bg-cover bg-center p-10 text-white lg:flex lg:flex-col lg:justify-between xl:p-12"
        style={{
          backgroundImage:
            "url('https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1400&q=80')",
        }}
      >
        {/* Voile dégradé indigo / violet par-dessus l'image */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#2d1466]/90 via-[#3c1e78]/82 to-[#171238]/92" />

        {/* Haut : note + slogan */}
        <div className="relative z-10">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-[11px] font-semibold text-white backdrop-blur-md">
            <Star className="size-3.5 fill-amber-400 text-amber-400" />
            4,9 / 5 · 1 200+ avis vérifiés
          </span>

          <h2 className="mt-6 max-w-md text-4xl font-extrabold leading-[1.12] tracking-tight text-white">
            Apprenez ce soir ce que vous appliquerez demain.
          </h2>
          <p className="mt-3 max-w-md text-xs leading-relaxed text-indigo-100/85">
            Des parcours courts et structurés, une progression visible, et des formateurs qui
            répondent vraiment.
          </p>
        </div>

        {/* Milieu : Carte apprenants actifs + barre de progression */}
        <div className="relative z-10 my-6 space-y-4">
          <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-md">
            <div className="flex items-center gap-3">
              {/* Avatars empilés */}
              <div className="flex -space-x-2">
                <img
                  src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=80&q=80"
                  alt="Apprenante 1"
                  className="size-8 rounded-full border-2 border-indigo-900 object-cover"
                />
                <img
                  src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=80&q=80"
                  alt="Apprenant 2"
                  className="size-8 rounded-full border-2 border-indigo-900 object-cover"
                />
                <img
                  src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=80&q=80"
                  alt="Apprenante 3"
                  className="size-8 rounded-full border-2 border-indigo-900 object-cover"
                />
                <span className="grid size-8 place-items-center rounded-full border-2 border-indigo-900 bg-indigo-500 text-[10px] font-bold text-white">
                  +12k
                </span>
              </div>

              <div>
                <p className="text-xs font-bold text-white">12 400 apprenants actifs</p>
                <p className="text-[11px] text-indigo-200/80">
                  rejoignent une leçon chaque semaine
                </p>
              </div>
            </div>

            {/* Sous-carte React & TypeScript */}
            <div className="mt-4 rounded-xl border border-white/10 bg-slate-950/35 p-3.5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-bold text-white">React &amp; TypeScript</p>
                  <p className="mt-0.5 text-[11px] text-indigo-200/75">
                    Module 2 · Prochaine leçon de 12 min
                  </p>
                </div>
                <span className="text-xs font-bold text-white">64 %</span>
              </div>
              <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-white/15">
                <div className="h-full w-[64%] rounded-full bg-gradient-to-r from-indigo-400 via-violet-300 to-white" />
              </div>
            </div>
          </div>

          {/* Témoignage */}
          <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-md">
            <p className="text-xs italic leading-relaxed text-indigo-100/90">
              « La barre de progression me motive énormément. Je reprends ma leçon exactement là
              où je m&apos;étais arrêtée, sur mobile comme sur ordinateur. »
            </p>
            <div className="mt-3 flex items-center gap-2.5">
              <img
                src="https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=80&q=80"
                alt="Camille Renard"
                className="size-8 rounded-full border border-white/30 object-cover"
              />
              <div>
                <p className="text-xs font-bold text-white">Camille Renard</p>
                <p className="text-[11px] text-indigo-200/75">Apprenante · parcours Data</p>
              </div>
            </div>
          </div>
        </div>

        {/* Bas : 3 cartes statistiques */}
        <div className="relative z-10 grid grid-cols-3 gap-3">
          <div className="rounded-2xl border border-white/15 bg-slate-950/25 px-3 py-3.5 text-center backdrop-blur-md">
            <Users className="mx-auto size-4 text-indigo-200" />
            <p className="mt-1.5 text-lg font-extrabold text-white">12 400</p>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-indigo-200/75">
              Apprenants
            </p>
          </div>
          <div className="rounded-2xl border border-white/15 bg-slate-950/25 px-3 py-3.5 text-center backdrop-blur-md">
            <GraduationCap className="mx-auto size-4 text-indigo-200" />
            <p className="mt-1.5 text-lg font-extrabold text-white">320</p>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-indigo-200/75">
              Cours
            </p>
          </div>
          <div className="rounded-2xl border border-white/15 bg-slate-950/25 px-3 py-3.5 text-center backdrop-blur-md">
            <ShieldCheck className="mx-auto size-4 text-indigo-200" />
            <p className="mt-1.5 text-lg font-extrabold text-white">3</p>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-indigo-200/75">
              Rôles sécurisés
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
