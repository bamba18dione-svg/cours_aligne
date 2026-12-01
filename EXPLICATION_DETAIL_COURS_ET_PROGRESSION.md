# Cours Complet & Pédagogique — Comprendre Tout le Détail d'un Cours, le Catalogue & la Progression (Fichier par Fichier)

Ce guide explique **pas à pas et simplement** chaque fichier impliqué depuis le moment où un utilisateur arrive sur le **Catalogue (`/`)** jusqu'au moment où il **ouvre un cours (`/courses/:id`)**, **lit ses modules et leçons**, **s'inscrit** et **valide sa progression** jusqu'à 100 %.

---

## 0. Le parcours utilisateur (la grande image)

Imaginez une **bibliothèque en ligne** :
1. **La vitrine (Mode visiteur — `/`)** : n'importe qui peut entrer dans le hall, voir les livres **publiés**, chercher un titre, filtrer par rayon (*Développement*, *Data*, *Autres*) et feuilleter les pages (pagination).
2. **La porte de lecture (`/courses/:id`)** : dès qu'on clique sur **« Voir le cours → »**, un garde (`ProtectedRoute` côté React + `authenticate` côté Express) vérifie qu'on est **connecté**. Si non, il nous envoie à l'accueil (`/login`) et nous ramène **automatiquement** au bon cours juste après la connexion !
3. **La salle de cours (`CourseDetailPage.jsx`)** : une fois dedans, on voit la fiche complète du cours, le **lecteur de leçon**, les **modules dépliables en accordéon**, le bouton **S'inscrire** et la **jauge circulaire de progression**.

---

## PARTIE 1 — LA BASE DE DONNÉES (Les 5 tables)

Un cours en ligne n'est pas un seul bloc : il est découpé en **3 tables de contenu** et **2 tables de suivi apprenant** :

1. **`courses`** (*migration `20261110000500-create-courses.cjs`*) :
   - Contient les infos générales : `id`, `teacher_id`, `title`, `description`, `level` (`debutant` / `intermediaire` / `avance`), `category` (`Dev` / `Data` / `other`), `is_published` (`true` = visible par tous, `false` = brouillon réservé aux profs/admins).
2. **`course_modules`** (*migration `20261110000600-create-modules-and-lessons.cjs`*) :
   - Les **chapitres** d'un cours : `id`, `course_id`, `title`, `description`, `position` (l'ordre : 1, 2, 3…).
3. **`course_lessons`** (*même migration*) :
   - Les **leçons** d'un module : `id`, `module_id`, `title`, `content` (le texte du cours), `video_url` (lien vidéo optionnel), `duration_minutes` (durée en minutes), `position` (l'ordre dans le module).
4. **`enrollments`** (*migration `20261110000700-create-enrollments.cjs`*) :
   - L'**inscription** d'un utilisateur à un cours : `id`, `course_id`, `user_id`, `status` (`active` ou `completed`), `progress_percent` (`0` à `100`), `completed_at`.
5. **`lesson_progresses`** (*même migration*) :
   - Retient **chaque leçon cochée** : `enrollment_id`, `lesson_id`, `is_completed` (`true`/`false`), `completed_at`.

### Le Seeder des 8 cours : `backend/seeders/20261127000100-demo-courses.cjs`
**À quoi il sert ?** C'est un script qui remplit automatiquement votre base MySQL avec **8 cours publiés réalistes**, chacun contenant déjà ses **modules**, ses **leçons** et ses **durées en minutes**.
- Il cherche d'abord le premier `teacher` dans la table `users` pour lui attribuer les cours (`teacher_id`).
- Il vérifie les titres déjà présents (`existingTitles`) pour ne **jamais créer de doublons** si on le relance.
- Il insère en masse (`bulkInsert`) dans `courses`, puis `course_modules`, puis `course_lessons`.

---

## PARTIE 2 — LES FICHIERS BACKEND (Fichier par Fichier)

### Fichier 1 : `backend/src/middlewares/authenticate.ts`
**À quoi il sert ?** Il contient les **gardiens d'accès** exécutés avant les contrôleurs :
- **`authenticate`** (strict) : exige `Authorization: Bearer <token>`. S'il n'y a pas de token, ou s'il est invalide/révoqué → renvoie **401 Unauthorized**. On l'utilise sur `GET /api/courses/:id` pour bloquer les visiteurs !
- **`optionalAuthenticate`** (souple, ajouté pour le mode visiteur) :
  - S'il n'y a **pas** de token → ne renvoie pas d'erreur, laisse passer avec `request.auth = undefined` (mode visiteur).
  - S'il y a un token valide → remplit `request.auth` (`userId`, `role`, etc.).
  - On l'utilise sur `GET /api/courses` pour ouvrir le catalogue aux visiteurs tout en reconnaissant les utilisateurs connectés.
- **`authorize(...roles)`** : vérifie le rôle (`'teacher'`, `'admin'`).
- **`requireVerifiedEmail`** : vérifie que `email_verified_at` n'est pas `null` (utilisé sur l'inscription à un cours et la validation de leçon).

---

### Fichier 2 : `backend/src/modules/courses/course.routes.ts`
**À quoi il sert ?** C'est le **standard téléphonique** des cours :
- `GET /api/courses` → `optionalAuthenticate` → `validateQuery(listCoursesSchema)` → `CourseController.index` (catalogue public).
- `GET /api/courses/:id` → `authenticate` → `validateParams(courseIdParamsSchema)` → `CourseController.show` (détail privé, réservé aux connectés).

---

### Fichier 3 : `backend/src/modules/courses/course.schema.ts`
**À quoi il sert ?** Valide les paramètres reçus sur `GET /api/courses` avec Zod :
- `page` : entier ≥ 1, par défaut `1`.
- **`per_page`** : entier entre `1` et `50`, **par défaut `6`** (`.default(6)`).
  - **Pourquoi `.default(6)` dans le backend ?** Le backend est la **seule source de vérité** pour la taille de page par défaut, et `.max(50)` protège MySQL contre les requêtes abusives. Comme `HomePage.jsx` n'envoie plus `per_page`, changer cette seule valeur change automatiquement l'affichage du catalogue !
- `categorie` : accepte `'1'` → `'Dev'`, `'2'` → `'Data'`, `'3'` → `'other'` (transformé automatiquement via `categoryFilterMap`).
- `level` : `'debutant'`, `'intermediaire'` ou `'avance'`.
- `recherche` : mot-clé cherché dans le titre ou la description.

---

### Fichier 4 : `backend/src/modules/courses/course.controller.ts`
**À quoi il sert ?** Reçoit la requête HTTP et choisit ce qu'on a le droit de voir.

Regardez la logique clé dans **`index`** (`GET /api/courses`) :
```ts
const canSeeDrafts =
  request.auth?.role === 'teacher' || request.auth?.role === 'admin'
const isPublished = canSeeDrafts ? query.is_published : true
```
- **Visiteur** (`request.auth` absent) ou **Apprenant** (`learner`) → `canSeeDrafts` vaut `false` → `isPublished` est forcé à **`true`** : les brouillons sont **invisibles**.
- **Prof** (`teacher`) ou **Admin** (`admin`) → `canSeeDrafts` vaut `true` → ils voient aussi les brouillons.
- Réponse renvoyée :
  ```json
  { "success": true, "courses": [...], "Extra": { "page": 1, "per_page": 6, "total": 10, "total_pages": 2 }, "user": { ... } }
  ```
  *(Si visiteur, `"user": null`.)*

Dans **`show`** (`GET /api/courses/:id`) :
- Appelle `service.show(id)` et renvoie `{ "success": true, "data": { ...coursComplet } }`.

---

### Fichier 5 : `backend/src/modules/courses/course.repository.ts`
**À quoi il sert ?** Exécute les vraies requêtes SQL MySQL pour les cours :

1. **`list(input)`** (pour le catalogue) :
   - Filtre avec `where` (catégorie, niveau, `is_published`, recherche SQL `LIKE '%mot%'` sur `title` ou `description`).
   - Inclut (`include`) le **formateur** (`teacher`), les **modules + leçons** et les **inscriptions** (`enrollments`) pour que chaque carte affiche le vrai nom du prof et les vrais compteurs.
   - Applique la pagination SQL :
     - `limit: input.perPage` (combien de cours prendre, ex. `6`)
     - `offset: (input.page - 1) * input.perPage` (combien de cours sauter : page 1 → `0`, page 2 → `6`)
     - `distinct: true` : indispensable avec les `include` pour que `count` compte le vrai nombre de cours (sinon MySQL compterait les lignes multipliées par les leçons !).

2. **`findById(id)`** (pour la page détail `/courses/:id`) :
   - Charge le cours avec :
     - `teacher` (`id`, `name`, `email`),
     - `modules` triés par `position ASC`,
     - à l'intérieur de chaque module, ses `lessons` triées par `position ASC`,
     - `enrollments` (`id`) pour connaître le nombre total d'apprenants inscrits.

---

### Fichier 6 : `backend/src/modules/courses/course.model.ts`
**À quoi il sert ?** Définit la table `courses` et transforme chaque ligne SQL en JSON propre grâce à **`toSafeJSON()`** :
- Calcule automatiquement :
  - `modules_count` = `this.modules.length`
  - `lessons_count` = nombre total de leçons sur tous les modules (`flatMap`)
  - `duration_minutes` = somme des `durationMinutes` de toutes les leçons (`reduce`)
  - `enrollments_count` = `this.enrollments.length`
- Ajoute `teacher: { id, name, email }` et `modules: [...]` quand ils ont été chargés.

---

### Fichier 7 : `backend/src/modules/enrollments/enrollment.service.ts` & `enrollment.routes.ts`
**À quoi ils servent ?** Gèrent l'inscription et le calcul officiel du pourcentage de progression :
- **`POST /api/courses/:courseId/enroll` (`selfEnroll`)** :
  - Vérifie que le cours existe et est publié.
  - Vérifie que l'utilisateur n'est pas déjà inscrit (`409 ALREADY_ENROLLED` sinon).
  - Crée une ligne dans `enrollments` avec `progress_percent = 0` et `status = 'active'`.
- **`GET /api/enrollments/me` (`myEnrollments`)** :
  - Renvoie toutes les inscriptions de l'utilisateur connecté **avec** leurs `lesson_progresses` (les leçons déjà cochées).
- **`PUT /api/enrollments/:enrollmentId/lessons/:lessonId/progress` (`updateLessonProgress`)** :
  - Vérifie que l'inscription appartient bien à l'utilisateur connecté.
  - Enregistre `is_completed = true` (ou `false`) dans `lesson_progresses`.
  - Recalcule côté serveur :
    ```ts
    const progressPercent = Math.min(100, Math.round((completedLessons / totalLessons) * 100))
    const status = progressPercent === 100 ? 'completed' : 'active'
    ```
  - Met à jour `enrollments` et renvoie `{ lesson_progress, enrollment }`.

---

## PARTIE 3 — LES FICHIERS FRONTEND (Fichier par Fichier)

### Fichier 8 : `frontend/src/api/http.js`
**À quoi il sert ?** C'est le **canal unique Axios** entre React et Express :
1. `baseURL`: lit `VITE_API_URL` dans `frontend/.env` (`http://localhost:3000/api`) → on écrit juste `http.get('/courses')` au lieu de répéter toute l'URL.
2. **L'intercepteur de requête (`http.interceptors.request.use`)** :
   ```js
   const token = localStorage.getItem('access_token')
   if (token) {
     config.headers.Authorization = `Bearer ${token}`
   }
   ```
   Avant **chaque** appel API, il vérifie si un JWT existe dans `localStorage`. S'il y en a un, il l'ajoute automatiquement dans les en-têtes ; sinon (visiteur), la requête part sans token.

---

### Fichier 9 : `frontend/src/components/ProtectedRoute.jsx`
**À quoi il sert ?** C'est le **gardien de porte côté React** pour les pages privées :
- Lit `access_token` et `user` dans `localStorage`.
- **Si non connecté** → renvoie `<Navigate to="/login" replace state={{ from: location.pathname, message: 'Connectez-vous pour accéder à ce cours.' }} />`.
  - Grâce à `state.from`, `LoginPage.jsx` sait exactement sur quel cours renvoyer l'utilisateur après sa connexion !
- **Si `allowedRoles` est précisé** et que `user.role` n'est pas dedans → renvoie vers `/`.
- **Sinon** → affiche `children` (ici `<CourseDetailPage />`).

---

### Fichier 10 : `frontend/src/pages/HomePage.jsx` (Le Catalogue)
**À quoi il sert ?** C'est la page d'accueil publique (`/`), accessible en **mode visiteur** et **connecté** :
- **État `user`** : affiche *Mode visiteur + Se connecter* si `null`, ou *Nom + badge rôle + Déconnexion* si connecté.
- **`useEffect([page, search, categorie, level, refreshKey])`** :
  - Recharge `GET /api/courses` automatiquement dès qu'on tape dans la recherche, qu'on change de catégorie/niveau, qu'on clique *Suivant/Précédent*, ou qu'on se déconnecte (`refreshKey`).
- **Grille 3 colonnes (`lg:grid-cols-3`)** : affiche les 6 cours renvoyés par le backend sur 2 lignes complètes.
- **Photos des cours (`CATEGORY_META`)** : comme la table `courses` n'a pas encore de colonne `image_url`, chaque catégorie (`Dev`, `Data`, `other`) est associée à une image Unsplash, un dégradé et des couleurs de badge.
- **Bouton « Voir le cours → »** : appelle `navigate('/courses/' + course.id)`. Si visiteur, `ProtectedRoute` intercepte et redirige vers `/login`.

---

### Fichier 11 : `frontend/src/pages/CourseDetailPage.jsx` (La Page Détail d'un Cours)
C'est la page la plus riche du frontend. Voici **chaque bloc à l'intérieur**, dans l'ordre du fichier :

#### 1. Le petit composant `ProgressRing({ percent, size })`
- Dessine un **cercle SVG** composé de 2 `<circle>` : un cercle gris de fond (`#e2e8f0`) et un cercle coloré (indigo `#5b4df6`, ou vert `#10b981` à 100 %).
- La formule mathématique `strokeDashoffset = circumference - (percent / 100) * circumference` fait tourner exactement le bon pourcentage du cercle !

#### 2. Les états (`useState`) et références (`useRef`)
- `id` (via `useParams()`) : récupère l'UUID du cours dans l'URL `/courses/:id`.
- `playerRef` (via `useRef(null)`) : un marque-page sur le bloc lecteur vidéo pour pouvoir faire défiler la page en douceur jusqu'au lecteur (`playerRef.current.scrollIntoView(...)`) quand on clique sur **« Reprendre la leçon »** ou **« Continuer la formation »**.
- `course` : l'objet cours complet reçu de `GET /api/courses/:id`.
- `enrollment` : l'inscription de l'utilisateur à ce cours (ou `null` s'il n'est pas encore inscrit).
- `completedLessonIds` : tableau des IDs de leçons déjà terminées (ex. `['uuid-1', 'uuid-2']`).
- `activeLessonId` : l'ID de la leçon actuellement ouverte dans le lecteur.
- `expandedModules` : tableau des IDs de modules actuellement **dépliés** dans l'accordéon (au départ, le 1er module est ouvert).

#### 3. Le `useEffect` de chargement (`Promise.all`)
Lance **en même temps** 3 appels Axios :
1. `GET /courses/:id` → récupère le cours, le prof, les modules et les leçons ; ouvre automatiquement le 1er module et sélectionne la 1re leçon.
2. `GET /enrollments/me` → retrouve l'inscription correspondant à ce cours et pré-remplit `completedLessonIds`.
3. `GET /courses/:id/live` → vérifie si le prof a lancé un live sur ce cours.

#### 4. Les 2 fonctions d'interaction avec MySQL
- **`handleEnroll()`** (clic sur *S'inscrire à ce cours*) :
  - Appelle `POST /api/courses/:id/enroll`.
  - Met à jour `enrollment` (le bouton indigo devient le badge vert **« Inscription active »**) et incrémente `enrollments_count` de +1.
- **`handleToggleLessonCompleted(lessonId)`** (clic sur *Marquer comme terminée* ou *✓ Terminée*) :
  - Si pas encore inscrit → affiche un message invitant à s'inscrire d'abord.
  - Envoie `PUT /api/enrollments/:enrollmentId/lessons/:lessonId/progress` avec `{ is_completed: !currentlyDone }`.
  - Met à jour `enrollment.progress_percent` avec le vrai pourcentage renvoyé par le backend et ajoute/retire `lessonId` dans `completedLessonIds` → **toutes les jauges (Hero + barre latérale + compteurs `X/Y` des modules + coches vertes) se mettent à jour instantanément !**

#### 5. Le calcul `allLessons` (pour Précédente / Suivante)
```jsx
const allLessons = modules.flatMap((mod) =>
  (mod.lessons || []).map((lesson) => ({
    ...lesson,
    moduleTitle: mod.title,
    moduleId: mod.id,
  })),
)
```
En mettant toutes les leçons à la suite dans un seul tableau, `allLessons[currentIndex - 1]` donne la leçon précédente et `allLessons[currentIndex + 1]` donne la leçon suivante — même quand on passe de la dernière leçon du Module 1 à la première leçon du Module 2 !

#### 6. Les 4 blocs visuels affichés dans le `return (...)`
1. **Carte Hero (en haut)** : badges (*Développement*, *Intermédiaire*, *Publié*), titre, description, stats, prof, boutons d'action (*S'inscrire / Inscription active*, *Reprendre la leçon*, *Live*), image de couverture et badge flottant `ProgressRing`.
2. **Lecteur de leçon (colonne gauche, haut)** : bandeau sombre avec bouton Play, titre de la leçon active, barre de lecture, bouton **`✓ Terminée` / `Marquer comme terminée`**, support écrit (`activeLesson.content`) et boutons *Leçon précédente / Leçon suivante*.
3. **Programme du cours (colonne gauche, milieu)** : accordéon des modules `01`, `02`, `03`… avec `Tout déplier / Tout replier`, compteur `X/Y` par module et liste de leçons cliquables. Suivi de **« À propos de ce cours »** (3 cartes *Niveau*, *Structure*, *Durée totale*).
4. **Colonne droite sticky (`lg:sticky lg:top-20`)** : reste visible pendant qu'on défile ! Contient la carte **« Votre progression »** (jauge + checklist + bouton *Continuer la formation*) et la carte **« Le formateur »**.

---

## PARTIE 4 — Mini glossaire des concepts React & Express utilisés

| Terme | Explication très simple |
|---|---|
| **`useState(valeur)`** | Une boîte mémoire dans un composant React. Quand on appelle `set...`, React redessine automatiquement la page avec la nouvelle valeur. |
| **`useEffect(..., [deps])`** | Exécute un code automatiquement au chargement de la page, ou chaque fois qu'une variable dans `[deps]` change (ex. changement de `page` ou de `id`). |
| **`useParams()`** | Lit les morceaux dynamiques de l'URL (ex. `id` dans `/courses/:id`, ou `publicToken` dans `/live/:publicToken`). |
| **`useNavigate()`** | Permet de changer de page en JavaScript (`navigate('/login')`) sans recharger tout le site. |
| **`useLocation()`** | Donne l'URL actuelle et les données temporaires (`location.state`) envoyées par la page précédente. |
| **`useRef()`** | Pointe vers un élément HTML précis (ici `playerRef`) pour scroller jusqu'à lui. |
| **`Promise.all([...])`** | Lance plusieurs requêtes API **en parallèle** et attend qu'elles aient toutes répondu. |
| **`localStorage`** | Petite mémoire persistante du navigateur (reste même après un F5) où l'on garde `access_token`, `refresh_token` et `user`. |
| **Intercepteur Axios** | Fonction qui intercepte automatiquement chaque requête avant son départ pour ajouter `Authorization: Bearer ...`. |
| **Middleware Express** | Fonction exécutée entre la réception d'une requête et le contrôleur (ex. `cors`, `authenticate`, `optionalAuthenticate`, `validateBody`). |
| **`include` (Sequelize)** | Fait une jointure SQL (`JOIN`) pour ramener les données des tables liées (prof, modules, leçons) en une seule fois. |
