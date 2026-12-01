# Guide Étape par Étape : Installation du Frontend React + Routage de la Page de Connexion (`/login`) avec le Design Readdy

Ce document repart **de zéro** comme demandé par ton coach :
1. **Étape 1** : Installer proprement le projet React (Vite + TypeScript + React Router + Tailwind CSS).
2. **Étape 2** : Configurer `index.html` et `src/main.tsx`.
3. **Étape 3** : Créer uniquement le **Routage (`src/App.tsx`)** vers la **Page de Connexion (`/login`)**.
4. **Étape 4** : Intégrer le code React propre et lisible de la **Page de Connexion (`src/pages/LoginPage.tsx`)** avec le design exact de ton lien Readdy, relié à ton backend `POST http://localhost:3000/api/auth/login`.

---

## Étape 1 — Commandes d'Installation du Frontend React

Dans ton terminal (à la racine de `backend-socle-auth`), lance ces commandes l'une après l'autre pour créer un vrai projet React propre dans le dossier `frontend` :

```bash
# 1. Créer le projet React + TypeScript avec Vite dans le dossier "frontend"
npm create vite@latest frontend -- --template react-ts

# 2. Entrer dans le dossier frontend
cd frontend

# 3. Installer les dépendances de base + React Router + Icônes Lucide + Tailwind CSS
npm install
npm install react-router-dom lucide-react
npm install -D @tailwindcss/vite tailwindcss
```

---

## Étape 2 — Configurer Vite et Tailwind CSS (`frontend/vite.config.ts` et `frontend/src/index.css`)

### 2.1 Dans `frontend/vite.config.ts`
Ouvre `frontend/vite.config.ts` et mets ce code (active React, Tailwind CSS et le port `5173`) :

```ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
  },
})
```

### 2.2 Dans `frontend/src/index.css`
Remplace tout le contenu de `frontend/src/index.css` par :

```css
@import "tailwindcss";

body {
  margin: 0;
  font-family: 'Inter', system-ui, -apple-system, sans-serif;
  background-color: #f6f7fb;
  color: #0f172a;
}
```

---

## Étape 3 — Configurer le Point d'Entrée et le Routage (`src/main.tsx` et `src/App.tsx`)

Pour l'instant, comme demandé par ton coach, on met uniquement **le routage de la page de connexion (`/login`)**.

### 3.1 Dans `frontend/src/main.tsx`
On enveloppe `<App />` dans `<BrowserRouter>` pour activer le routage dans toute l'application :

```tsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.tsx'
import './index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
```

### 3.2 Dans `frontend/src/App.tsx` (Routage de la page `/login`)
Crée d'abord le dossier `src/pages` :
```bash
mkdir -p src/pages && touch src/pages/LoginPage.tsx
```

Puis dans `frontend/src/App.tsx`, déclare la route `/login` (et redirige `/` vers `/login` pour commencer) :

```tsx
import { Navigate, Route, Routes } from 'react-router-dom'
import { LoginPage } from './pages/LoginPage'

export default function App() {
  return (
    <Routes>
      {/* Route de la page de connexion demandée par le coach */}
      <Route path="/login" element={<LoginPage />} />

      {/* Redirection par défaut vers /login pour l'instant */}
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  )
}
```

#### Explication du routage pour le coach :
- **`<BrowserRouter>`** (dans `main.tsx`) : Surveille l'URL du navigateur (`http://localhost:5173/login`) sans recharger la page.
- **`<Routes>`** (dans `App.tsx`) : Contient la liste des routes de l'application et affiche uniquement la première `<Route>` qui correspond à l'URL.
- **`<Route path="/login" element={<LoginPage />} />`** : Dit à React d'afficher le composant `<LoginPage />` quand l'URL est `/login`.
- **`<Route path="*" element={<Navigate to="/login" replace />} />`** : Redirige automatiquement toute autre URL vers `/login`.

---

## Étape 4 — Le Code Complet de `frontend/src/pages/LoginPage.tsx` (Design Readdy + Connecté à ton Backend)

Voici le code **propre, lisible et en TypeScript** de la page de connexion générée par ton lien Readdy (avec le panneau visuel Indigo/Violet à droite, les boutons de comptes de démo `Apprenant`, `Formateur`, `Admin`, les onglets `Connexion` / `Inscription` / `Mot de passe oublié` et l'appel réel vers ton backend `http://localhost:3000/api/auth/login`) :

Colle ce code dans **`frontend/src/pages/LoginPage.tsx`** :

```tsx
import { useState, type FormEvent } from 'react'
import {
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
  User as UserIcon,
} from 'lucide-react'

type AuthTab = 'login' | 'register' | 'forgot'

export function LoginPage() {
  const [tab, setTab] = useState<AuthTab>('login')
  const [showPassword, setShowPassword] = useState(false)

  // États du formulaire
  const [name, setName] = useState('')
  const [email, setEmail] = useState('teacher@cours-alygne.test')
  const [password, setPassword] = useState('Password123!')
  const [passwordConfirmation, setPasswordConfirmation] = useState('Password123!')

  // États de retour API
  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [successMsg, setSuccessMsg] = useState<string | null>(null)

  // Règles visuelles de force du mot de passe (pour l'onglet Inscription)
  const passwordChecks = [
    { label: '8 caractères minimum', ok: password.length >= 8 },
    { label: 'Au moins une majuscule (A-Z)', ok: /[A-Z]/.test(password) },
    { label: 'Au moins une minuscule (a-z)', ok: /[a-z]/.test(password) },
    { label: 'Au moins un chiffre (0-9)', ok: /[0-9]/.test(password) },
  ]

  // Remplissage rapide avec les 3 comptes de démo de ton seeder MySQL
  const fillDemoAccount = (role: 'learner' | 'teacher' | 'admin') => {
    const accounts = {
      learner: 'learner@cours-alygne.test',
      teacher: 'teacher@cours-alygne.test',
      admin: 'admin@cours-alygne.test',
    }
    setTab('login')
    setEmail(accounts[role])
    setPassword('Password123!')
    setErrorMsg(null)
    setSuccessMsg(null)
  }

  // Soumission du formulaire vers ton backend Express (http://localhost:3000/api/auth/...)
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setErrorMsg(null)
    setSuccessMsg(null)

    try {
      if (tab === 'login') {
        const response = await fetch('http://localhost:3000/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        })
        const body = await response.json()
        if (!response.ok) {
          throw new Error(body.error?.message || 'Identifiants incorrects.')
        }

        localStorage.setItem('access_token', body.data.access_token)
        localStorage.setItem('refresh_token', body.data.refresh_token)
        localStorage.setItem('user', JSON.stringify(body.data.user))
        setSuccessMsg(
          `Connexion réussie ! Bienvenue ${body.data.user.name} (rôle : ${body.data.user.role}).`,
        )
      } else if (tab === 'register') {
        const response = await fetch('http://localhost:3000/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name,
            email,
            password,
            password_confirmation: passwordConfirmation,
          }),
        })
        const body = await response.json()
        if (!response.ok) {
          throw new Error(body.error?.message || 'Erreur lors de l’inscription.')
        }

        localStorage.setItem('access_token', body.data.access_token)
        localStorage.setItem('refresh_token', body.data.refresh_token)
        setSuccessMsg('Compte créé avec succès ! Vérifiez votre messagerie.')
      } else {
        const response = await fetch('http://localhost:3000/api/auth/forgot-password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email }),
        })
        const body = await response.json()
        if (!response.ok) {
          throw new Error(body.error?.message || 'Impossible d’envoyer le lien.')
        }
        setSuccessMsg(body.data?.message || 'Lien de réinitialisation envoyé.')
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Erreur de connexion au serveur.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#f6f7fb] lg:grid lg:grid-cols-12">
      {/* COLONNE GAUCHE : FORMULAIRE D'AUTHENTIFICATION */}
      <div className="flex flex-col justify-between px-6 py-8 sm:px-12 lg:col-span-6 xl:px-20">
        {/* Logo Cours-Alygne */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="grid size-10 place-items-center rounded-2xl bg-gradient-to-br from-indigo-500 via-violet-500 to-fuchsia-500 text-white shadow-lg shadow-indigo-500/30">
              <GraduationCap className="size-5" />
            </span>
            <div>
              <span className="text-base font-extrabold tracking-tight text-slate-900">
                Cours-Alygne
              </span>
              <span className="block text-[11px] font-medium text-slate-400">
                Plateforme E-Learning & RBAC
              </span>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
            <span className="size-1.5 rounded-full bg-emerald-500" />
            API Backend connectée
          </span>
        </div>

        {/* Bloc central du formulaire */}
        <div className="mx-auto my-10 w-full max-w-md">
          <div className="mb-6">
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              {tab === 'login' && 'Bon retour parmi nous'}
              {tab === 'register' && 'Créer un compte apprenant'}
              {tab === 'forgot' && 'Mot de passe oublié ?'}
            </h1>
            <p className="mt-1.5 text-sm text-slate-500">
              {tab === 'login' &&
                'Connectez-vous pour accéder à vos cours en ligne et suivre votre progression.'}
              {tab === 'register' &&
                'Rejoignez la plateforme avec le rôle learner et démarrez votre parcours.'}
              {tab === 'forgot' &&
                'Entrez votre adresse email pour recevoir un lien à usage unique (TTL 30 min).'}
            </p>
          </div>

          {/* Onglets Connexion / Inscription / Mot de passe oublié */}
          <div className="mb-6 grid grid-cols-3 gap-1 rounded-2xl bg-slate-200/70 p-1">
            {(
              [
                ['login', 'Connexion'],
                ['register', 'Inscription'],
                ['forgot', 'Récupération'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setTab(key)
                  setErrorMsg(null)
                  setSuccessMsg(null)
                }}
                className={`rounded-xl py-2 text-xs font-bold transition ${
                  tab === key
                    ? 'bg-white text-indigo-600 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Boutons rapides pour tester les 3 rôles du Seeder MySQL */}
          {tab === 'login' && (
            <div className="mb-6 rounded-2xl border border-indigo-100 bg-indigo-50/50 p-3.5">
              <p className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-indigo-600">
                <Sparkles className="size-3.5" />
                Comptes démo MySQL en 1 clic
              </p>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => fillDemoAccount('learner')}
                  className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-700 transition hover:border-indigo-300 hover:text-indigo-600"
                >
                  Apprenant
                </button>
                <button
                  type="button"
                  onClick={() => fillDemoAccount('teacher')}
                  className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-700 transition hover:border-indigo-300 hover:text-indigo-600"
                >
                  Formateur
                </button>
                <button
                  type="button"
                  onClick={() => fillDemoAccount('admin')}
                  className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-700 transition hover:border-indigo-300 hover:text-indigo-600"
                >
                  Admin
                </button>
              </div>
            </div>
          )}

          {/* Alertes Erreur / Succès */}
          {errorMsg && (
            <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
              {errorMsg}
            </div>
          )}
          {successMsg && (
            <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-700">
              {successMsg}
            </div>
          )}

          {/* Formulaire */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {tab === 'register' && (
              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-700">
                  Nom complet
                </label>
                <div className="relative">
                  <UserIcon className="pointer-events-none absolute left-3.5 top-3 size-4 text-slate-400" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Awa Ndiaye"
                    className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700">
                Adresse email
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-3 size-4 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="vous@cours-alygne.test"
                  className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>
            </div>

            {tab !== 'forgot' && (
              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-700">
                  Mot de passe
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-3 size-4 text-slate-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-10 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
                  >
                    {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </div>
              </div>
            )}

            {tab === 'register' && (
              <>
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-slate-700">
                    Confirmation du mot de passe
                  </label>
                  <div className="relative">
                    <KeyRound className="pointer-events-none absolute left-3.5 top-3 size-4 text-slate-400" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={passwordConfirmation}
                      onChange={(e) => setPasswordConfirmation(e.target.value)}
                      placeholder="••••••••"
                      className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                    />
                  </div>
                </div>

                {/* Indicateur de force du mot de passe (règles Zod du backend) */}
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

            <button
              type="submit"
              disabled={loading}
              className="mt-2 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-indigo-600 px-5 text-sm font-bold text-white shadow-lg shadow-indigo-600/30 transition hover:brightness-110 disabled:opacity-50"
            >
              <span>
                {loading
                  ? 'Traitement en cours...'
                  : tab === 'login'
                    ? 'Se connecter à la plateforme'
                    : tab === 'register'
                      ? 'Créer mon compte apprenant'
                      : 'Envoyer le lien de récupération'}
              </span>
              <ArrowRight className="size-4" />
            </button>
          </form>
        </div>

        {/* Pied de page gauche */}
        <p className="text-center text-xs text-slate-400">
          Sécurisé par JWT Access/Refresh Rotation, Bcrypt (12 tours) et contrôle RBAC.
        </p>
      </div>

      {/* COLONNE DROITE : VITRINE VISUELLE DES COURS EN LIGNE (DESIGN READDY) */}
      <div className="relative hidden overflow-hidden bg-gradient-to-br from-indigo-950 via-indigo-900 to-violet-900 p-12 text-white lg:col-span-6 lg:flex lg:flex-col lg:justify-between">
        <div className="relative z-10">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-indigo-200 backdrop-blur-md">
            <ShieldCheck className="size-4 text-emerald-400" />
            Architecture E-Learning & Sécurité Avancée
          </span>
          <h2 className="mt-6 max-w-lg text-3xl font-extrabold leading-tight tracking-tight">
            Apprenez avec des parcours structurés en cours, modules et leçons interactives.
          </h2>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-indigo-200/90">
            Suivez votre progression en temps réel, validez chaque leçon à votre rythme et gérez
            vos sessions actives en toute sécurité.
          </p>
        </div>

        {/* Aperçu de cartes de cours flottantes */}
        <div className="relative z-10 my-8 space-y-3">
          {[
            {
              cat: '1 — Dev',
              level: 'Avancé',
              title: 'Sécurité JWT, Sessions et MySQL',
              progress: 75,
            },
            {
              cat: '2 — Data',
              level: 'Intermédiaire',
              title: 'API REST avec Express 5 et Zod',
              progress: 100,
            },
            {
              cat: '3 — Other',
              level: 'Débutant',
              title: 'Introduction à TypeScript',
              progress: 40,
            },
          ].map((course) => (
            <div
              key={course.title}
              className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-md"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="rounded-full bg-indigo-500/30 px-2.5 py-0.5 font-bold text-indigo-100">
                  {course.cat}
                </span>
                <span className="text-indigo-200">{course.level}</span>
              </div>
              <p className="mt-1.5 text-sm font-bold text-white">{course.title}</p>
              <div className="mt-2.5 flex items-center gap-3">
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/20">
                  <div
                    className="h-full rounded-full bg-emerald-400"
                    style={{ width: `${course.progress}%` }}
                  />
                </div>
                <span className="text-xs font-bold text-emerald-300">{course.progress}%</span>
              </div>
            </div>
          ))}
        </div>

        {/* Statistiques en bas à droite */}
        <div className="relative z-10 grid grid-cols-3 gap-4 border-t border-white/15 pt-6 text-center">
          <div>
            <p className="text-2xl font-extrabold text-white">3 Rôles</p>
            <p className="text-xs text-indigo-200">Admin · Teacher · Learner</p>
          </div>
          <div>
            <p className="text-2xl font-extrabold text-white">100%</p>
            <p className="text-xs text-indigo-200">Typé TypeScript & Zod</p>
          </div>
          <div>
            <p className="text-2xl font-extrabold text-white">JWT + Audit</p>
            <p className="text-xs text-indigo-200">Sessions multi-appareils</p>
          </div>
        </div>
      </div>
    </div>
  )
}
```

---

## Étape 5 — Lancer le Frontend

Dans ton terminal (dans le dossier `frontend/`) :
```bash
npm run dev
```
Ouvre **http://localhost:5173** : tu arriveras automatiquement sur **`http://localhost:5173/login`** grâce au routage !

---

## La suite (Dès que ton coach demandera l'étape suivante) :
On ajoutera une par une dans `<Routes>` (dans `src/App.tsx`) les autres pages de ton design Readdy :
1. `Route path="/courses"` ➔ Catalogue des cours (avec pagination 2 par page, `recherche` et filtre `categorie` `1/2/3`)
2. `Route path="/courses/:id"` ➔ Détail d'un cours, modules et lecteur de leçons
3. `Route path="/enrollments/me"` ➔ Mes inscriptions et progression
4. `Route path="/teacher/courses"` ➔ Studio Formateur
5. `Route path="/profile"` ➔ Profil & Sessions actives
6. `Route path="/admin/users"` ➔ Console Admin
