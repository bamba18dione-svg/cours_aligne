# Cours Complet React (De Zéro à Expert) — Spécial Frontend de `Cours-Alygne`

Bienvenue dans ce cours complet sur **React avec TypeScript**. Ce guide a été conçu spécialement pour quelqu'un qui **n'a jamais fait de React** mais qui connaît déjà le fonctionnement de ton backend Express (`backend-socle-auth`).Chaque concept de React y est expliqué simplement, étape par étape, avec des exemples directement reliés à tes endpoints (`/api/auth/login`, `/api/courses`, pagination, recherche, rôles `admin`/`teacher`/`learner`).

---

## Table des Matières

1. [Module 1 — C'est quoi React et comment ça marche ?](#module-1--cest-quoi-react-et-comment-ça-marche-)
2. [Module 2 — Installer, Configurer et Comprendre un Projet React (Vite + TypeScript)](#module-2--installer-configurer-et-comprendre-un-projet-react-vite--typescript)
3. [Module 3 — Le JSX / TSX : Écrire du HTML dans TypeScript](#module-3--le-jsx--tsx--écrire-du-html-dans-typescript)
4. [Module 4 — Les Composants et les `Props` (Faire communiquer les briques)](#module-4--les-composants-et-les-props-faire-communiquer-les-briques)
5. [Module 5 — Affichage Conditionnel et Listes (`.map()` et `key`)](#module-5--affichage-conditionnel-et-listes-map-et-key)
6. [Module 6 — Le `State` (`useState`) et les Formulaires (Login / Register)](#module-6--le-state-usestate-et-les-formulaires-login--register)
7. [Module 7 — Les Effets (`useEffect`) : Appeler ton Backend Express](#module-7--les-effets-useeffect--appeler-ton-backend-express)
8. [Module 8 — Le Contexte Global (`useContext`) et les Autres Hooks (`useRef`, Custom Hooks)](#module-8--le-contexte-global-usecontext-et-les-autres-hooks-useref-custom-hooks)
9. [Module 9 — La Navigation entre Pages avec `React Router` & Routes Protégées (RBAC)](#module-9--la-navigation-entre-pages-avec-react-router--routes-protégées-rbac)
10. [Module 10 — Architecture Complète Connectée à ton Backend (JWT, Refresh Token, Pagination & Filtres)](#module-10--architecture-complète-connectée-à-ton-backend-jwt-refresh-token-pagination--filtres)

---

## Module 1 — C'est quoi React et comment ça marche ?

### 1.1 Le problème du HTML / JavaScript traditionnel
En JavaScript classique (sans React), quand tu reçois la liste des cours depuis ton backend, tu dois manipuler manuellement le DOM (`document.getElementById`, `document.createElement`, `innerHTML`). Dès que l'application grandit (connexion, rôles, pagination, filtres, progression des leçons), synchroniser les données avec l'écran devient un cauchemar plein de bugs.

### 1.2 La révolution React : `Interface = Fonction(État)`
**React** est une bibliothèque JavaScript créée par Meta (Facebook) pour construire des interfaces utilisateurs. Elle repose sur **3 idées fondamentales** :

1. **Tout est un Composant (comme des briques LEGO)** :
   - Au lieu d'avoir une énorme page HTML de 1000 lignes, tu découpes ton écran en petites briques indépendantes et réutilisables : `<Navbar />`, `<CourseCard />`, `<Pagination />`, `<LoginForm />`.
   - En React moderne, **un composant est simplement une fonction TypeScript qui retourne du HTML (appelé JSX)**.

2. **L'affichage est déclaratif (`UI = f(state)`)** :
   - Tu ne touches **jamais** au DOM toi-même (tu n'écris jamais `document.querySelector`).
   - Tu déclares simplement une variable d'état (par exemple `courses = [...]` ou `isLoggedIn = true`), et tu dis à React : *"Si `isLoggedIn` est vrai, affiche le tableau de bord ; sinon affiche le bouton Connexion"*.
   - Dès que la variable change, **React met à jour l'écran automatiquement** !

3. **Le Virtual DOM (DOM Virtuel)** :
   - Quand une donnée change (par exemple tu passes de la page 1 à la page 2 des cours), React calcule en mémoire une copie virtuelle de la page (*Virtual DOM*), la compare avec l'écran actuel (*Diffing*), et ne modifie dans le vrai navigateur **que le petit bout de texte qui a changé**, en quelques millisecondes, sans jamais recharger la page web (*SPA — Single Page Application*).

```mermaid
flowchart LR
    State["1. L'État change (State)<br/>ex: setPage(2)"] --> VDOM["2. React recalcule<br/>le Virtual DOM"]
    VDOM --> Diff["3. Comparaison (Diffing)<br/>Qu'est-ce qui a changé ?"]
    Diff --> DOM["4. Mise à jour ultra-rapide<br/>du vrai écran (Navigateur)"]
```

---

## Module 2 — Installer, Configurer et Comprendre un Projet React (Vite + TypeScript)

### 2.1 Pourquoi utilise-t-on **Vite** pour créer un projet React ?
Autrefois on utilisait `create-react-app` (aujourd'hui obsolète et lent). Aujourd'hui, l'outil standard officiel recommandé est **Vite** :
- Il démarre en moins d'une seconde.
- Il rafraîchit ton écran instantanément dès que tu fais `Ctrl + S` (*HMR — Hot Module Replacement*).
- **Et regarde ton fichier `.env` du backend à la ligne 4** :
  ```env
  FRONTEND_URL=http://localhost:5173
  ```
  Pourquoi le port **`5173`** est déjà écrit dans ton backend pour le CORS ? Parce que **`5173` est le port par défaut de Vite** ! Ton backend a été préparé dès le départ pour parler avec un frontend React créé avec Vite.

### 2.2 Les commandes pour créer et lancer le projet React
Pour créer le dossier frontend (à côté de ton dossier backend) :
```bash
# 1. Créer le projet React avec TypeScript grâce à Vite
npm create vite@latest frontend-cours-alygne -- --template react-ts

# 2. Entrer dans le dossier
cd frontend-cours-alygne

# 3. Installer les dépendances de base + le routeur de pages
npm install
npm install react-router-dom

# 4. Lancer le serveur de développement (sur http://localhost:5173)
npm run dev
```

### 2.3 Explication de tous les fichiers de configuration d'un projet React

Quand Vite crée le projet, voici tous les fichiers que tu trouves et à quoi sert chacun d'eux :

```text
frontend-cours-alygne/
├── index.html             # La SEULE page HTML de toute l'application !
├── package.json           # Liste des librairies (react, react-dom, react-router-dom) et scripts
├── tsconfig.json          # Configuration du compilateur TypeScript
├── vite.config.ts         # Configuration du serveur Vite (port 5173, plugins)
├── .env                   # Variables d'environnement du frontend (ex: VITE_API_URL)
└── src/
    ├── main.tsx           # Point d'entrée TypeScript : injecte React dans index.html
    ├── App.tsx            # Le composant racine de ton application
    └── index.css          # Les styles CSS globaux
```

#### Détail des 4 fichiers clés de démarrage :

1. **`index.html`** :
   En React (Single Page Application), il n'y a qu'**un seul fichier HTML**. Il contient une simple `<div id="root"></div>` vide :
   ```html
   <!doctype html>
   <html lang="fr">
     <head>
       <meta charset="UTF-8" />
       <title>Cours-Alygne</title>
     </head>
     <body>
       <!-- 👇 C'est ici que React va dessiner toute ton application ! -->
       <div id="root"></div>
       <script type="module" src="/src/main.tsx"></script>
     </body>
   </html>
   ```

2. **`src/main.tsx` (équivalent de `src/server.ts` dans ton backend)** :
   C'est le premier fichier exécuté. Il attrape la `<div id="root">` de `index.html` et y branche le composant `<App />` :
   ```tsx
   import { StrictMode } from 'react'
   import { createRoot } from 'react-dom/client'
   import App from './App.tsx'
   import './index.css'

   createRoot(document.getElementById('root')!).render(
     <StrictMode>
       <App />
     </StrictMode>,
   )
   ```
   *(Note : `<StrictMode>` est un outil d'aide au développement qui vérifie que tu n'as pas écrit de code dangereux ; en mode développement il exécute parfois les effets 2 fois pour tester leur solidité).*

3. **`vite.config.ts`** :
   Configure Vite et le plugin React :
   ```ts
   import { defineConfig } from 'vite'
   import react from '@vitejs/plugin-react'

   export default defineConfig({
     plugins: [react()],
     server: {
       port: 5173, // Doit correspondre à FRONTEND_URL dans le .env de ton backend !
     },
   })
   ```

4. **Le fichier `.env` en React (Vite)** :
   ⚠️ **Règle très importante avec Vite** : Pour qu'une variable de `.env` soit lisible dans le code React, son nom doit obligatoirement commencer par **`VITE_`** :
   ```env
   VITE_API_URL=http://localhost:3000/api
   ```
   Et dans ton code TypeScript React, on ne la lit pas avec `process.env`, mais avec :
   ```ts
   const API_URL = import.meta.env.VITE_API_URL
   ```

---

## Module 3 — Le JSX / TSX : Écrire du HTML dans TypeScript

Les fichiers React qui affichent de l'interface ont l'extension **`.tsx`** (TypeScript + JSX). Le **JSX** te permet d'écrire des balises qui ressemblent à du HTML directement au milieu de ton code TypeScript.

### Les 5 règles obligatoires du JSX à connaître par cœur :

#### Règle 1 : Un composant doit retourner un seul élément parent (ou un Fragment `<>...</>`)
```tsx
// ❌ INTERDIT (deux balises côte à côte sans parent) :
function MonComposant() {
  return (
    <h1>Titre</h1>
    <p>Paragraphe</p>
  )
}

// ✅ CORRECT (enveloppé dans un Fragment vide <> ... </>) :
function MonComposant() {
  return (
    <>
      <h1>Titre</h1>
      <p>Paragraphe</p>
    </>
  )
}
```

#### Règle 2 : On écrit `className` au lieu de `class`
Comme `class` est un mot réservé en JavaScript/TypeScript (`class User`), en JSX on écrit toujours **`className`** pour les classes CSS :
```tsx
<div className="carte-cours">Bonjour</div>
```

#### Règle 3 : Toutes les balises doivent être fermées
Même les balises orphelines comme `<input>`, `<img />`, `<br />` doivent se terminer par `/>` :
```tsx
<input type="email" placeholder="Votre email" />
```

#### Règle 4 : Les accolades `{ ... }` permettent d'insérer du JavaScript/TypeScript dans le HTML
Dès que tu ouvres des accolades `{ }` dans le JSX, tu peux mettre n'importe quelle variable ou expression TypeScript :
```tsx
functionBienvenue() {
  const nom = 'Awa Ndiaye'
  const role = 'learner'

  return (
    <div>
      <h2>Bonjour {nom.toUpperCase()} !</h2>
      <p>Ton rôle est : {role}</p>
      <p>Calcul : {2 + 2}</p>
    </div>
  )
}
```

#### Règle 5 : Les événements et attributs s'écrivent en `camelCase`
- `onclick` devient **`onClick`**
- `onchange` devient **`onChange`**
- `onsubmit` devient **`onSubmit`**
- `for` (sur un `<label>`) devient **`htmlFor`**

---

## Module 4 — Les Composants et les `Props` (Faire communiquer les briques)

### 4.1 Qu'est-ce qu'un Composant ?
En React, un composant est une **fonction dont le nom commence obligatoirement par une Majuscule** (ex. `CourseCard`, `Navbar`, `LoginPage`) et qui retourne du JSX.

### 4.2 Qu'est-ce que les `Props` (Propriétés) ?
Les **`Props`** sont tout simplement **les paramètres passés d'un composant Parent à un composant Enfant** (exactement comme les arguments d'une fonction).

> 🔒 **Règle d'or des Props :** Les props sont en **lecture seule (immuables)**. Un composant enfant ne doit jamais modifier lui-même les props qu'il reçoit de son parent.

#### Exemple concret avec ton projet : Créer une carte de cours `<CourseCard />`

```tsx
// 1. On définit le type d'un cours (identique à toSafeJSON() de ton backend !)
export interface Course {
  id: string
  title: string
  description: string
  level: 'debutant' | 'intermediaire' | 'avance'
  category: 'Dev' | 'Data' | 'other'
  is_published: boolean
}

// 2. On définit les Props que reçoit le composant CourseCard
interface CourseCardProps {
  course: Course
  onSelect: (courseId: string) => void // Une fonction passée par le parent !
}

// 3. Le composant Enfant reçoit ses props en paramètre :
export function CourseCard({ course, onSelect }: CourseCardProps) {
  return (
    <div className="course-card">
      <span className="badge">{course.category}</span>
      <h3>{course.title}</h3>
      <p>{course.description}</p>
      <small>Niveau : {course.level}</small>

      <button onClick={() => onSelect(course.id)}>
        Voir le cours
      </button>
    </div>
  )
}
```

Et voici comment un composant **Parent** utilise `<CourseCard />` en lui passant les props :
```tsx
function Catalogue() {
  const monCours: Course = {
    id: '1111-2222',
    title: 'Introduction à TypeScript',
    description: 'Apprendre les bases du typage statique.',
    level: 'debutant',
    category: 'Dev',
    is_published: true,
  }

  const afficherDetail = (id: string) => {
    alert(`Ouverture du cours ${id}`)
  }

  return (
    <div>
      <h1>Catalogue des cours</h1>
      {/* 👇 Passage des props course et onSelect à l'enfant */}
      <CourseCard course={monCours} onSelect={afficherDetail} />
    </div>
  )
}
```

---

## Module 5 — Affichage Conditionnel et Listes (`.map()` et `key`)

### 5.1 Affichage Conditionnel (Afficher selon une condition)

En JSX, on utilise deux techniques principales :

#### A. L'opérateur ternaire `condition ? siVrai : siFaux` (pour `if / else`)
```tsx
<span>
  {course.is_published ? '✅ Publié' : '📝 Brouillon'}
</span>
```

#### B. L'opérateur `&&` (pour afficher un élément uniquement si la condition est vraie)
Par exemple, afficher le bouton *"Créer un cours"* uniquement si l'utilisateur connecté est `'admin'` ou `'teacher'` :
```tsx
{(user.role === 'admin' || user.role === 'teacher') && (
  <button>➕ Créer un nouveau cours</button>
)}
```

---

### 5.2 Afficher une Liste de Données avec `.map()` et la prop `key`

En React, pour afficher un tableau de données (comme le tableau `courses` renvoyé par ton backend), on utilise la méthode JavaScript **`.map()`** qui transforme chaque objet du tableau en un composant JSX :

```tsx
function CourseList({ courses }: { courses: Course[] }) {
  if (courses.length === 0) {
    return <p>Aucun cours trouvé.</p>
  }

  return (
    <div className="course-grid">
      {courses.map((course) => (
        <div key={course.id} className="course-item">
          <h3>{course.title}</h3>
          <p>{course.description}</p>
        </div>
      ))}
    </div>
  )
}
```

> ⚠️ **Pourquoi `key={course.id}` est-il OBLIGATOIRE dans un `.map()` ?**
> Grâce à l'attribut `key` (qui doit être un identifiant unique comme l'UUID `course.id` de ta base MySQL), si un cours est ajouté, supprimé ou déplacé dans la liste, React sait exactement quelle ligne du DOM correspond à quel cours sans avoir à redessiner toute la liste ! *(Évite d'utiliser l'index `0, 1, 2` du tableau comme `key` si la liste peut être filtrée ou triée ; utilise toujours `course.id`).*

---

## Module 6 — Le `State` (`useState`) et les Formulaires (Login / Register)

### 6.1 Pourquoi une variable normale `let` ne marche pas pour mettre à jour l'écran ?
Si tu écris dans un composant :
```tsx
let page = 1
const pageSuivante = () => {
  page = page + 1 // ❌ Change la variable en mémoire, mais React NE redessine PAS l'écran !
}
```
React ne sait pas que `page` a changé. Pour que React mette à jour l'écran quand une donnée évolue, il faut utiliser un **Hook d'état : `useState`**.

### 6.2 Comment fonctionne `useState` ?
```tsx
import { useState } from 'react'

const [page, setPage] = useState<number>(1)
```
`useState(1)` renvoie un tableau de **2 éléments** qu'on extrait par déstructuration :
1. **`page`** : La valeur actuelle de l'état (au départ `1`).
2. **`setPage`** : La fonction officielle pour modifier la valeur **et demander à React de redessiner le composant à l'écran**.

Quand tu appelles `setPage(2)` (ou `setPage((anciennePage) => anciennePage + 1)`), React met à jour la valeur en mémoire **et ré-exécute la fonction de ton composant** pour afficher `2` à l'écran !

---

### 6.3 Gérer un Formulaire en React (Exemple : Formulaire de Login vers ton Backend)

En React, chaque champ `<input>` d'un formulaire est **contrôlé par un `useState`** :
- Sa propriété `value` lit la variable du `useState`.
- Son événement `onChange` appelle le `set...` du `useState` à chaque touche tapée au clavier.

Voici le code complet et commenté d'un composant de connexion qui appelle ta route **`POST http://localhost:3000/api/auth/login`** :

```tsx
import { useState, type FormEvent } from 'react'

export function LoginForm() {
  // 1. États pour les champs du formulaire
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  // 2. États pour le chargement et les erreurs du backend
  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  // 3. Fonction déclenchée quand on soumet le formulaire
  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault() // ⚠️ TRÈS IMPORTANT : empêche le navigateur de recharger la page !
    setLoading(true)
    setErrorMsg(null)

    try {
      const response = await fetch('http://localhost:3000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })

      const body = await response.json()

      if (!response.ok) {
        // Affiche le message d'erreur renvoyé par ton errorHandler Express !
        throw new Error(body.error?.message || 'Erreur de connexion')
      }

      // Succès ! Ton backend renvoie body.data.access_token et body.data.user
      localStorage.setItem('access_token', body.data.access_token)
      localStorage.setItem('refresh_token', body.data.refresh_token)
      alert(`Bienvenue ${body.data.user.name} (${body.data.user.role}) !`)
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Erreur réseau')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <h2>Connexion à Cours-Alygne</h2>

      {/* Affichage conditionnel de l'erreur s'il y en a une */}
      {errorMsg && <p style={{ color: 'red' }}>{errorMsg}</p>}

      <div>
        <label htmlFor="email">Adresse Email</label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </div>

      <div>
        <label htmlFor="password">Mot de passe</label>
        <input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
      </div>

      <button type="submit" disabled={loading}>
        {loading ? 'Connexion en cours...' : 'Se connecter'}
      </button>
    </form>
  )
}
```

---

## Module 7 — Les Effets (`useEffect`) : Appeler ton Backend Express

### 7.1 À quoi sert `useEffect` ?
Quand une page React s'affiche à l'écran (par exemple la page du catalogue des cours), tu veux **aller chercher automatiquement la liste des cours sur ton backend Express** (`GET /test/courses` ou `GET /api/courses`), et la recharger automatiquement dès que l'utilisateur change de **`page`**, tape un mot dans **`recherche`**, ou choisit une **`categorie` (`1`, `2`, `3`)**.

C'est exactement le rôle du hook **`useEffect(fonction, [dépendances])`** !

### 7.2 Les 3 règles du tableau de dépendances `[...]` de `useEffect`

```tsx
// Cas 1 : Tableau vide [] ➔ S'exécute UNE SEULE FOIS à l'ouverture du composant
useEffect(() => {
  console.log('Le composant vient de s’afficher à l’écran (Montage)')
}, [])

// Cas 2 : Avec des variables [page, recherche, categorie] ➔ S'exécute à l'ouverture
// PUIS se ré-exécute automatiquement dès que page, recherche ou categorie change !
useEffect(() => {
  chargerLesCours(page, recherche, categorie)
}, [page, recherche, categorie])
```

### 7.3 Exemple Complet : Connecter React à ton Endpoint du Devoir `GET /test/courses` (Pagination + Recherche + Catégorie 1/2/3)

Regarde comment ce composant React utilise directement l'endpoint que tu viens de coder dans ton devoir (`GET http://localhost:3000/test/courses?page=...&recherche=...&categorie=...`) :

```tsx
import { useEffect, useState } from 'react'

interface Course {
  id: string
  title: string
  description: string
  level: string
  category: 'Dev' | 'Data' | 'other'
  is_published: boolean
}

interface ExtraPagination {
  page: number
  per_page: number
  total: number
  total_pages: number
}

export function CoursesCataloguePage() {
  // 1. États des filtres et de la page courante (minimum 1)
  const [page, setPage] = useState(1)
  const [recherche, setRecherche] = useState('')
  const [categorie, setCategorie] = useState('') // '' = toutes, '1' = Dev, '2' = Data, '3' = other

  // 2. États des données reçues depuis ton backend
  const [courses, setCourses] = useState<Course[]>([])
  const [extra, setExtra] = useState<ExtraPagination | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // 3. useEffect : rappelle automatiquement ton backend dès que page, recherche ou categorie change !
  useEffect(() => {
    const fetchCourses = async () => {
      setLoading(true)
      setError(null)

      try {
        const token = localStorage.getItem('access_token')
        // Construction propre de la Query String (?page=1&recherche=...&categorie=...)
        const params = new URLSearchParams({
          page: String(page),
          per_page: '2',
        })
        if (recherche.trim()) params.set('recherche', recherche.trim())
        if (categorie) params.set('categorie', categorie)

        const response = await fetch(`http://localhost:3000/test/courses?${params.toString()}`, {
          headers: {
            Authorization: `Bearer ${token ?? ''}`,
          },
        })

        const data = await response.json()
        if (!response.ok) {
          throw new Error(data.error?.message || 'Impossible de charger les cours')
        }

        // On range les données de ton backend dans les states React !
        setCourses(data.courses)
        setExtra(data.Extra)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Erreur serveur')
      } finally {
        setLoading(false)
      }
    }

    void fetchCourses()
  }, [page, recherche, categorie]) // 👈 Ré-exécute l'appel API dès qu'un de ces 3 états change !

  return (
    <div>
      <h1>Liste des Cours (2 par page)</h1>

      {/* Barre de Recherche et Filtre Catégorie (1 = Dev, 2 = Data, 3 = other) */}
      <div style={{ display: 'flex', gap: '12px', marginBottom: '20px' }}>
        <input
          type="text"
          placeholder="Rechercher titre ou description..."
          value={recherche}
          onChange={(e) => {
            setRecherche(e.target.value)
            setPage(1) // ⚠️ Quand on tape une recherche, on revient toujours à la page 1 !
          }}
        />

        <select
          value={categorie}
          onChange={(e) => {
            setCategorie(e.target.value)
            setPage(1) // ⚠️ Quand on change de catégorie, on revient aussi à la page 1 !
          }}
        >
          <option value="">Toutes les catégories</option>
          <option value="1">1 — Dev</option>
          <option value="2">2 — Data</option>
          <option value="3">3 — Other</option>
        </select>
      </div>

      {/* État de chargement ou d'erreur */}
      {loading && <p>Chargement des cours...</p>}
      {error && <p style={{ color: 'red' }}>{error}</p>}

      {/* Liste des cours */}
      {!loading && !error && (
        <>
          <ul>
            {courses.map((course) => (
              <li key={course.id}>
                <strong>{course.title}</strong> [{course.category}] — ({course.level})
                <p>{course.description}</p>
              </li>
            ))}
          </ul>

          {/* Boutons de Pagination alimentés par ton objet Extra */}
          {extra && (
            <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
              <button
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                ◀ Précédent
              </button>

              <span>
                Page {extra.page} sur {extra.total_pages || 1} (Total : {extra.total} cours)
              </span>

              <button
                disabled={page >= extra.total_pages}
                onClick={() => setPage((p) => p + 1)}
              >
                Suivant ▶
              </button>
            </div>
          )}
        </>
      )}
    </div>
  )
}
```

---

## Module 8 — Le Contexte Global (`useContext`) et les Autres Hooks

### 8.1 Pourquoi a-t-on besoin de `useContext` pour l'Authentification ?
Dans ton application, presque tous les composants ont besoin de savoir **qui est l'utilisateur connecté** (`user`) :
- La `<Navbar />` veut afficher son nom et le bouton *"Déconnexion"*.
- La page `<CoursesPage />` veut savoir s'il est `teacher` ou `admin` pour afficher le bouton *"Créer un cours"*.
- La page `<ProfilePage />` veut afficher son email.

Si tu devais passer `user` de composant en composant via les `props` sur 10 niveaux, ce serait très lourd (on appelle ce problème le **Prop Drilling**).
La solution de React est le **Context (`createContext` + `useContext`)** : c'est un "nuage global" autour de ton application dans lequel n'importe quel composant peut lire directement `user`, `login()` et `logout()` !

### 8.2 Code Complet d'un `AuthContext.tsx` connecté à ton Backend (`GET /api/auth/me`, `POST /api/auth/login`, `POST /api/auth/logout`)

```tsx
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

export interface AuthUser {
  id: string
  name: string
  email: string
  role: 'admin' | 'teacher' | 'learner'
  email_verified: boolean
}

interface AuthContextValue {
  user: AuthUser | null
  loading: boolean
  login: (accessToken: string, refreshToken: string, user: AuthUser) => void
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(true)

  // Au chargement du site, si un access_token est présent, on appelle GET /api/auth/me
  useEffect(() => {
    const token = localStorage.getItem('access_token')
    if (!token) {
      setLoading(false)
      return
    }

    fetch('http://localhost:3000/api/auth/me', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((body) => setUser(body.data))
      .catch(() => {
        localStorage.removeItem('access_token')
        localStorage.removeItem('refresh_token')
        setUser(null)
      })
      .finally(() => setLoading(false))
  }, [])

  const login = (accessToken: string, refreshToken: string, loggedUser: AuthUser) => {
    localStorage.setItem('access_token', accessToken)
    localStorage.setItem('refresh_token', refreshToken)
    setUser(loggedUser)
  }

  const logout = async () => {
    const refreshToken = localStorage.getItem('refresh_token')
    if (refreshToken) {
      await fetch('http://localhost:3000/api/auth/logout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh_token: refreshToken }),
      }).catch(() => {})
    }
    localStorage.removeItem('access_token')
    localStorage.removeItem('refresh_token')
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

// Custom Hook pour utiliser l'authentification en 1 ligne dans n'importe quel composant :
export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth doit être utilisé à l’intérieur de <AuthProvider>')
  }
  return context
}
```

### 8.3 Les autres Hooks utiles à connaître :
- **`useRef`** : Permet de garder une référence vers une balise HTML (par exemple pour mettre automatiquement le curseur dans un `<input>` à l'ouverture de la page avec `inputRef.current?.focus()`).
- **`useMemo`** : Mémorise le résultat d'un calcul lourd pour ne pas le recalculer à chaque rendu si ses données n'ont pas changé.
- **`useCallback`** : Mémorise une fonction pour éviter qu'elle ne soit recréée à chaque rendu.

---

## Module 9 — La Navigation entre Pages avec `React Router` & Routes Protégées (RBAC)

Dans une application React (SPA), quand tu cliques sur un lien (`/login`, `/courses`, `/courses/123`, `/admin/users`), le navigateur **ne recharge pas la page**. C'est la librairie **`react-router-dom`** qui affiche le bon composant selon l'URL.

### 9.1 Les 4 outils de `react-router-dom`
1. **`<Link to="/courses">Cours</Link>`** : Remplace la balise `<a href="...">` pour changer d'URL instantanément sans recharger la page.
2. **`useNavigate()`** : Permet de rediriger l'utilisateur par le code (ex: après un login réussi, `navigate('/courses')`).
3. **`useParams()`** : Lit les paramètres `:id` de l'URL (exactement comme `request.params` dans Express !). Exemple sur `/courses/:id` : `const { id } = useParams()`.
4. **`useSearchParams()`** : Lit et modifie la query string `?page=1&categorie=2` dans l'URL du navigateur.

### 9.2 Créer une `<ProtectedRoute />` (L'équivalent React de tes middlewares `authenticate` et `authorize`)

Dans ton backend, tu as `authenticate` et `authorize('admin', 'teacher')`. En React, on crée un composant `<ProtectedRoute />` qui redirige vers `/login` si l'utilisateur n'est pas connecté ou n'a pas le bon rôle :

```tsx
import { Navigate } from 'react-router-dom'
import { useAuth, type AuthUser } from './AuthContext'
import type { ReactNode } from 'react'

interface ProtectedRouteProps {
  children: ReactNode
  roles?: Array<AuthUser['role']>
}

export function ProtectedRoute({ children, roles }: ProtectedRouteProps) {
  const { user, loading } = useAuth()

  if (loading) return <p>Vérification de la session...</p>

  // Non connecté ➔ redirection vers /login (équivalent du 401)
  if (!user) return <Navigate to="/login" replace />

  // Rôle insuffisant ➔ redirection vers /courses (équivalent du 403)
  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/courses" replace />
  }

  return <>{children}</>
}
```

### 9.3 Assembler toutes les pages dans `src/App.tsx`

```tsx
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { ProtectedRoute } from './components/ProtectedRoute'
import { LoginForm } from './pages/LoginForm'
import { CoursesCataloguePage } from './pages/CoursesCataloguePage'

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Route publique */}
          <Route path="/login" element={<LoginForm />} />

          {/* Route protégée accessible à tout utilisateur connecté */}
          <Route
            path="/courses"
            element={
              <ProtectedRoute>
                <CoursesCataloguePage />
              </ProtectedRoute>
            }
          />

          {/* Redirection par défaut */}
          <Route path="*" element={<Navigate to="/courses" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
```

---

## Module 10 — Architecture Recommandée des Dossiers `src/` du Frontend React

Pour que ton frontend React soit aussi propre et bien organisé que ton backend, voici la structure de dossiers idéale :

```text
src/
├── api/
│   └── client.ts              # Fonction centralisée pour appeler http://localhost:3000/api (avec Bearer token et refresh automatique)
├── components/
│   ├── Navbar.tsx             # Barre de navigation commune
│   ├── CourseCard.tsx         # Carte d'affichage d'un cours
│   ├── Pagination.tsx         # Boutons Précédent / Suivant
│   └── ProtectedRoute.tsx     # Protection des pages selon la connexion et le rôle
├── context/
│   └── AuthContext.tsx        # État global de l'utilisateur connecté (user, login, logout)
├── pages/
│   ├── LoginPage.tsx          # Page POST /api/auth/login
│   ├── RegisterPage.tsx       # Page POST /api/auth/register
│   ├── CoursesPage.tsx        # Catalogue paginé & filtré (GET /api/courses)
│   ├── CourseDetailPage.tsx   # Détail d'un cours + modules + leçons (GET /api/courses/:id)
│   ├── MyEnrollmentsPage.tsx  # Mes inscriptions et progression (GET /api/enrollments/me)
│   └── AdminUsersPage.tsx     # Gestion des utilisateurs (GET/PATCH /api/users)
├── types/
│   └── api.types.ts           # Interfaces TypeScript (User, Course, Module, Lesson, Enrollment)
├── App.tsx                    # Déclaration des routes React Router
└── main.tsx                   # Point d'entrée React
```

---

### Récapitulatif : Correspondance Backend Express ↔ Frontend React

Pour t'aider à faire le lien immédiat avec ce que tu maîtrises déjà côté Backend :

| Ce que tu connais côté Backend (Express) | Son équivalent côté Frontend (React) |
| :--- | :--- |
| `src/server.ts` | `src/main.tsx` |
| `src/app.ts` & fichiers `*.routes.ts` | `src/App.tsx` avec `<BrowserRouter>` et `<Routes>` |
| `request.params` (`/courses/:id`) | Le hook `const { id } = useParams()` |
| `request.query` (`?page=1&categorie=2`) | Le hook `useSearchParams()` ou les états `useState` passés à `URLSearchParams` |
| `authenticate` & `authorize('admin')` | Le composant `<ProtectedRoute roles={['admin']}>` + `useAuth()` |
| Base de données MySQL | La mémoire réactive du composant : `useState` (local) et `useContext` (global) |
| Contrôleur qui renvoie du JSON | Composant `.tsx` qui renvoie du JSX (`<div>...</div>`) |
