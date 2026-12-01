# Présentation Complète & Pédagogique — Module `Live` (`Cours-Alygne`)

> **Document 100 % dédié au Module Live**  
> Présente de manière exhaustive tout ce qui a été conçu et intégré pour les cours en direct (**Priorité 1, Priorité 2 et Priorité 3**) : cahier des charges, toutes les installations et dépendances, les 3 migrations et 5 tables MySQL, chaque fichier Backend et Frontend créé ou modifié, les 16 endpoints API, les mécanismes de sécurité et de vidéo (**LiveKit Cloud + bascule Jitsi**), ainsi que le scénario de démonstration.

---

## 1. Cahier des charges & Vue d'ensemble du Module Live

Le module **Live** permet à un formateur de **programmer**, **piloter** et **animer** des classes virtuelles en direct reliées à ses cours, avec un contrôle strict côté serveur.

### Règles fonctionnelles implémentées
1. **Droits exclusifs du formateur (`teacher`)** : seul le professeur propriétaire du cours voit les boutons *Mes directs* / *Démarrer un live* et peut programmer, démarrer, annuler, terminer une séance ou accepter/refuser les invités.
2. **Trois modes d'accès au live (`access_type`)** :
   - **`enrolled_only` (Aucun lien invité / Inscrits uniquement)** : accès direct réservé aux apprenants inscrits à **au moins un cours de ce formateur**.
   - **`public_direct` (Entrée libre)** : lien public partageable ; un visiteur non connecté saisit **Nom + Email** et entre immédiatement (dans la limite de capacité).
   - **`public_waiting_room` (Salle d'attente)** : lien public partageable ; le visiteur envoie une demande avec son nom (et email optionnel), le prof voit la demande en direct et clique **Accepter** ou **Refuser**.
3. **Cycle de vie complet (Priorité 1)** : `scheduled` (*Programmée*) → `live` (*En direct*) → `ended` (*Terminée*) ou `cancelled` (*Annulée*), avec **capacité maîtrisée de 1 à 30 participants**.
4. **Salle interactive (Priorité 2)** : écran **Avant d'entrer (Green Room)** avec micro/caméra coupés par défaut, double bouton **Quitter** vs **Terminer le live**, **Chat en direct**, **5 réactions pédagogiques** (*Cœur*, *Bravo*, *Compris*, *Question*, *Moins vite*) et **Main levée**.
5. **Diffusion vidéo hybride (Priorité 3)** : **LiveKit Cloud** avec jetons JWT signés par notre backend + SDK `livekit-client`, avec **bascule automatique sur Jitsi Meet** si les clés LiveKit ne sont pas encore configurées dans `.env`.

---

## 2. Toutes les dépendances & installations du Module Live

### 2.1 Packages utilisés (et pourquoi chacun est nécessaire)

#### Côté Frontend (`frontend/package.json`)
| Package | Version | Rôle exact dans le Module Live |
|---|---|---|
| `livekit-client` | `^2.25.0` | **Installé spécifiquement pour la Priorité 3.** SDK officiel WebRTC de LiveKit (`Room`, `RoomEvent`, `Track`) pour afficher les caméras, l'audio et le partage d'écran dans `LiveKitStage.jsx`. |
| `axios` | `^1.21.1` | Appels REST vers les 16 endpoints `/api/...` du module Live (via `src/api/http.js` avec intercepteur JWT automatique). |
| `react-router-dom` | `^7.18.7` | Routes `/formateur/directs`, `/formateur/directs/creer`, `/formateur/directs/:liveId` et route publique `/live/:publicToken` (`useParams`, `useNavigate`, `useLocation`). |
| `lucide-react` | `^1.80.0` | Icônes de la salle live (Radio, Micro/MicroOff, Video/VideoOff, MonitorUp, Hand, Heart, MessageSquare, ShieldCheck, Lock, Globe, PhoneOff, etc.). |
| `tailwindcss` & `@tailwindcss/vite` | `^4.3.5` | Mise en page responsive de la salle live, des tiroirs, de la modale et du calendrier formateur. |

#### Côté Backend (`backend/package.json`)
| Package | Version | Rôle exact dans le Module Live |
|---|---|---|
| `jsonwebtoken` | `^9.0.2` | Déjà présent dans le socle ; réutilisé en **Priorité 3** pour signer les **jetons JWT LiveKit (HS256, TTL 10 min)** côté serveur sans aucun package supplémentaire. |
| `node:crypto` (natif Node.js) | Intégré | `randomBytes()` pour générer les jetons imprévisibles `public_token`, `room_name` et `request_token`. |
| `sequelize` & `mysql2` | `^6.37.7` / `^3.15.3` | Gestion des 5 tables MySQL du module Live, jointures (`include`) et requêtes d'upsert. |
| `zod` | `^4.1.12` | Validation stricte de toutes les entrées du Live (dates `ends_at > starts_at`, capacité `1..30`, modes d'accès, réactions, messages). |
| `express` & `cors` | `^5.1.0` / `^2.8.6` | Routage HTTP et autorisation CORS pour le frontend. |

### 2.2 Commandes d'installation et de mise en route du Module Live

```bash
# 1. Installer le SDK LiveKit côté frontend
cd frontend
npm install livekit-client

# 2. Exécuter les 3 migrations MySQL du module Live côté backend
cd ../backend
npm run db:migrate

# 3. Compiler le backend (vérification TypeScript)
npm run build

# 4. Vérifier le frontend (ESLint + build production Vite)
cd ../frontend
npm run lint
npm run build
```

### 2.3 Variables d'environnement du Module Live (`backend/.env`)
```env
# Optionnel : clés LiveKit Cloud (https://cloud.livekit.io)
# Si laissées vides, le module bascule automatiquement sur Jitsi Meet (gratuit, sans clé).
LIVEKIT_URL=wss://votre-projet.livekit.cloud
LIVEKIT_API_KEY=APIxxxxxxxx
LIVEKIT_API_SECRET=xxxxxxxxxxxx
```

---

## 3. Base de données MySQL du Module Live (3 migrations, 5 tables)

### 3.1 Les 3 migrations exécutées dans l'ordre
1. **`backend/migrations/20261128000100-create-live-sessions.cjs`** *(Socle Live)* :
   - Crée `live_sessions` et `live_join_requests` avec leurs clés étrangères et index.
2. **`backend/migrations/20261130000100-upgrade-live-sessions-scheduling.cjs`** *(Priorité 1)* :
   - Ajoute à `live_sessions` : `description` (`TEXT`), `starts_at` (`DATE`), `ends_at` (`DATE`), `capacity` (`INTEGER.UNSIGNED`, défaut `30`).
   - Étend `status` à `ENUM('scheduled', 'live', 'ended', 'cancelled')` et rend `started_at` nullable.
   - Ajoute `guest_email` (`STRING(190)`) à `live_join_requests`.
3. **`backend/migrations/20261130000200-create-live-interactions.cjs`** *(Priorité 2)* :
   - Crée `live_messages`, `live_reactions` et `live_raised_hands` (avec index unique `(live_session_id, participant_key)`).

### 3.2 Schéma relationnel (Mermaid)

```mermaid
erDiagram
    USERS ||--o{ LIVE_SESSIONS : "anime (teacher_id)"
    COURSES ||--o{ LIVE_SESSIONS : "héberge (course_id)"
    LIVE_SESSIONS ||--o{ LIVE_JOIN_REQUESTS : "reçoit"
    LIVE_SESSIONS ||--o{ LIVE_MESSAGES : "contient"
    LIVE_SESSIONS ||--o{ LIVE_REACTIONS : "reçoit"
    LIVE_SESSIONS ||--o{ LIVE_RAISED_HANDS : "suit"

    LIVE_SESSIONS {
        uuid id PK
        uuid course_id FK
        uuid teacher_id FK
        string title
        text description
        enum access_type "enrolled_only | public_direct | public_waiting_room"
        string public_token UK
        string room_name
        enum status "scheduled | live | ended | cancelled"
        datetime starts_at
        datetime ends_at
        int capacity "1..30"
        datetime started_at
        datetime ended_at
    }

    LIVE_JOIN_REQUESTS {
        uuid id PK
        uuid live_session_id FK
        uuid user_id FK
        string guest_name
        string guest_email
        string request_token UK
        enum status "pending | approved | rejected"
        datetime reviewed_at
    }

    LIVE_MESSAGES {
        uuid id PK
        uuid live_session_id FK
        uuid user_id FK
        string sender_name
        string sender_role
        text content
    }

    LIVE_REACTIONS {
        uuid id PK
        uuid live_session_id FK
        uuid user_id FK
        string sender_name
        enum reaction_type "heart | applause | understood | question | slow_down"
    }

    LIVE_RAISED_HANDS {
        uuid id PK
        uuid live_session_id FK
        uuid user_id FK
        string participant_key
        string participant_name
        boolean is_raised
    }
```

---

## 4. Tous les fichiers Backend créés et modifiés (Explication pédagogique)

Le module suit l'architecture en couches : `routes → schema (Zod) → controller → service → repository → models → MySQL`.

### 4.1 Fichiers créés dans `backend/src/modules/lives/`

1. **`live-session.model.ts`**
   - Définit le modèle Sequelize `LiveSession` et exporte `LIVE_ACCESS_TYPES` et `LIVE_STATUSES`.
   - **Mécanisme pédagogique clé (`toSafeJSON({ includeRoom, reservedCount })`)** :
     - N'inclut `room_name` que si `includeRoom: true` (protège la salle vidéo contre les non-autorisés).
     - Calcule automatiquement `reserved_count` et `available_seats = Math.max(0, capacity - reservedCount)`.

2. **`live-join-request.model.ts`**
   - Définit `LiveJoinRequest` (`guestName`, `guestEmail`, `requestToken`, `status`, `reviewedAt`).
   - Sa méthode `toSafeJSON()` **masque toujours `request_token`** pour qu'aucun participant ne puisse usurper le ticket d'un autre.

3. **`live-interaction.models.ts`** *(Priorité 2)*
   - Regroupe les 3 modèles d'interaction temps réel :
     - `LiveMessage` (messages du chat avec `sender_name` et `sender_role`),
     - `LiveReaction` (les 5 réactions pédagogiques `LIVE_REACTION_TYPES`),
     - `LiveRaisedHand` (main levée/baissée identifiée par `participant_key`, fonctionnant autant pour un utilisateur connecté `usr_<id>` que pour un invité `gst_<id>`).

4. **`live.schema.ts`**
   - Contient tous les schémas **Zod** :
     - `scheduleLiveSchema` : valide `course_id` (UUID), `title` (3–160), `description` (≤ 5000), `capacity` (1–30), `access_type`, et vérifie via `.superRefine(...)` que `ends_at > starts_at`.
     - `startLiveSchema` : lancement instantané depuis la modale d'un cours.
     - `requestJoinSchema` : valide `guest_name` et `guest_email`.
     - `reviewRequestSchema` : `decision` (`'approved'` | `'rejected'`).
     - `sendMessageSchema`, `sendReactionSchema`, `toggleHandSchema`, `issueVideoTokenSchema`, `liveEventsQuerySchema`.

5. **`live.repository.ts`**
   - Concentre **100 % des requêtes Sequelize/MySQL** :
     - `listByTeacher(teacherId)` : calendrier du formateur avec `course`, `teacher` et `joinRequests`.
     - `isStudentEnrolledWithTeacher(userId, teacherId)` : jointure `Enrollment` + `Course` (`required: true`) qui vérifie si l'apprenant suit **au moins un cours de ce prof** (Mode 1).
     - `countApprovedAdmissions(liveSessionId)` : compte les places occupées pour faire respecter `capacity`.
     - `startScheduledSession`, `cancelSession`, `endSession`, `endActiveByCourse`.
     - `createMessage`, `listMessages`, `createReaction`, `listReactions`, `upsertRaisedHand`, `listRaisedHands`.

6. **`live.service.ts`**
   - Contient **toute la logique métier et la sécurité** :
     - **Programmation & cycle de vie** (`scheduleLive`, `startLive`, `startScheduledLive`, `cancelScheduledLive`, `endLive`, `listTeacherLives`, `getTeacherLiveDetail`) : vérifie systématiquement `course.teacherId === teacherId` (et `course.isPublished === true` à la programmation).
     - **Moteur d'accès des 3 modes (`getPublicLive`)** :
       1. Vérifie l'état (`ended` / `cancelled` / `scheduled`).
       2. Si c'est le prof propriétaire → accès direct `is_host: true` + `room_name`.
       3. Vérifie la capacité (`reservedCount >= session.capacity` → `CAPACITY_FULL`).
       4. `public_direct` : si non connecté → `guest_registration_required: true` (demande Nom + Email) ; si connecté → accès direct.
       5. `enrolled_only` : si non connecté → `LOGIN_REQUIRED` ; si connecté → `isStudentEnrolledWithTeacher(...)` → `ENROLLED` ou `ENROLLMENT_REQUIRED`.
       6. `public_waiting_room` → `waiting_room_required: true` (sans `room_name`).
     - **Admission & Salle d'attente (`requestJoin`, `getRequestStatus`, `reviewJoinRequest`)** :
       - En mode `public_direct`, crée directement une admission `status: 'approved'` (Nom + Email obligatoires) et renvoie `can_join: true` + `room_name`.
       - En mode `public_waiting_room`, crée une demande `status: 'pending'` ; `reviewJoinRequest` vérifie la capacité avant d'approuver.
     - **Garde centrale d'interaction (`resolveAuthorizedParticipant`)** :
       - Utilisée par le chat, les réactions, la main levée et le jeton vidéo. Garantit qu'un non-autorisé ne peut ni lire le chat ni obtenir un token LiveKit.
     - **Polling unifié (`getLiveEvents`)** : retourne en 1 requête `{ status, reserved_count, capacity, messages, reaction_counts, recent_reactions, raised_hands }`.
     - **Signature JWT LiveKit (`issueVideoToken`, Priorité 3)** :
       - Si `LIVEKIT_URL`, `LIVEKIT_API_KEY` et `LIVEKIT_API_SECRET` sont présents dans `env`, signe un jeton HS256 officiel (`exp = now + 600s`) avec `canPublishSources: ['microphone', 'camera', 'screen_share', 'screen_share_audio']` pour le prof et `['microphone', 'camera']` pour les participants.
       - Sinon renvoie `{ provider: 'jitsi', room_name, ... }`.

7. **`live.controller.ts` & `live.routes.ts`**
   - Exposent les **16 endpoints REST** (tableau ci-dessous).

### 4.2 Fichiers Backend existants modifiés pour le Live
- **`backend/src/database/models.ts`** : initialise `LiveSession`, `LiveJoinRequest`, `LiveMessage`, `LiveReaction`, `LiveRaisedHand` et déclare les relations avec `Course` et `User`.
- **`backend/src/config/env.ts` & `backend/.env.example`** : déclarent les 3 variables optionnelles `LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET`.
- **`backend/src/app.ts`** : monte `app.use('/api', liveRouter)` **après** `cors(...)` et `express.json()`.

---

## 5. Catalogue complet des 16 Endpoints API du Module Live

| # | Méthode & URL | Sécurité | Rôle |
|---|---|---|---|
| 1 | `GET /api/teacher/lives` | `authenticate` + `authorize('teacher')` | Calendrier et KPIs des directs du prof |
| 2 | `POST /api/teacher/lives` | `authenticate` + `authorize('teacher')` | Programmer une séance (`scheduled`) |
| 3 | `GET /api/teacher/lives/:liveId` | `authenticate` + `authorize('teacher')` | Fiche de pilotage + invités admis + places |
| 4 | `POST /api/courses/:courseId/live/start` | `authenticate` + `authorize('teacher')` | Démarrer un live instantané depuis un cours |
| 5 | `POST /api/lives/:liveId/start` | `authenticate` + `authorize('teacher')` | Ouvrir une séance programmée (`scheduled` → `live`) |
| 6 | `POST /api/lives/:liveId/cancel` | `authenticate` + `authorize('teacher')` | Annuler une séance programmée (`cancelled`) |
| 7 | `POST /api/lives/:liveId/end` | `authenticate` + `authorize('teacher')` | Terminer un live en cours (`ended`) |
| 8 | `GET /api/lives/:liveId/requests` | `authenticate` + `authorize('teacher')` | Lister les demandes de la salle d'attente |
| 9 | `PATCH /api/lives/:liveId/requests/:requestId` | `authenticate` + `authorize('teacher')` | Accepter (`approved`) ou refuser (`rejected`) un invité |
| 10 | `GET /api/courses/:courseId/live` | `optionalAuthenticate` | Savoir si un live est actif ou programmé sur un cours |
| 11 | `GET /api/lives/public/:publicToken` | `optionalAuthenticate` | Vérifier les droits d'accès selon les 3 modes |
| 12 | `POST /api/lives/public/:publicToken/request-join` | `optionalAuthenticate` | Entrée libre (Nom+Email) ou demande salle d'attente |
| 13 | `GET /api/lives/public/:publicToken/request-status/:requestToken` | Public (`requestToken`) | Polling 3 s côté invité en salle d'attente |
| 14 | `GET /api/lives/public/:publicToken/events` | `optionalAuthenticate` | Polling 3 s unifié (chat + réactions + mains levées) |
| 15 | `POST /api/lives/public/:publicToken/messages` / `reactions` / `hand` | `optionalAuthenticate` | Envoyer un message, une réaction ou lever/baisser la main |
| 16 | `POST /api/lives/public/:publicToken/token` | `optionalAuthenticate` | Délivrer le JWT LiveKit signé (ou fallback Jitsi) |

---

## 6. Tous les fichiers Frontend créés et modifiés (Explication pédagogique)

### 6.1 Pages & composants créés

1. **`frontend/src/pages/TeacherLivesPage.jsx`** (`/formateur/directs` — Priorité 1)
   - Tableau de bord *Mes cours en direct* : 3 cartes KPI (*Séances programmées*, *En cours maintenant*, *30 places max*), calendrier chronologique avec badges d'état, horaire/durée calculée, compteur `places réservées / capacité`, bouton *Entrer* (si en direct) et *Détails*.

2. **`frontend/src/pages/CreateLivePage.jsx`** (`/formateur/directs/creer` — Priorité 1)
   - Disposition 2 colonnes inspirée de la plateforme de référence :
     - **Gauche** : sélecteur des cours publiés du prof, titre, description avec compteur `0/5000`, `datetime-local` début/fin, 4 boutons de **durée rapide** (`1 h`, `1 h 30`, `2 h`, `3 h`) recalculant automatiquement `ends_at`, capacité `1–30`, et 3 cartes radio (*Aucun lien*, *Entrée libre*, *Salle d'attente*).
     - **Droite** : carte **APERÇU APPRENANT** mise à jour en temps réel à chaque saisie + checklist *« Prêt pour une classe fluide ? »*.

3. **`frontend/src/pages/TeacherLiveDetailPage.jsx`** (`/formateur/directs/:liveId` — Priorité 1)
   - Fiche de pilotage d'une séance : boutons de cycle de vie (*Démarrer le direct*, *Annuler*, *Entrer dans la salle*, *Terminer*), bloc **Lien d'invitation du direct** avec bouton *Copier le lien*, liste des **Places réservées / invités admis**, et compteurs latéraux (*Réservées*, *Capacité*, *Libres*).

4. **`frontend/src/components/StartLiveModal.jsx`**
   - Modale rapide depuis la fiche d'un cours pour lancer un live instantané en choisissant le titre et l'un des 3 modes d'accès.

5. **`frontend/src/components/LiveKitStage.jsx`** *(Priorité 3)*
   - Connecte le navigateur à **LiveKit Cloud** via `new Room({ adaptiveStream: true, dynacast: true })` et `room.connect(serverUrl, token)`.
   - S'abonne aux événements (`TrackSubscribed`, `LocalTrackPublished`, `TrackMuted`, `ParticipantConnected`…) pour afficher automatiquement la grille de caméras + partage d'écran dans des `<video>` (`VideoTile`) et l'audio distant dans `<audio>` (`AudioTrackPlayer`).
   - Fournit les boutons **Micro**, **Caméra** et **Partager mon écran** (uniquement si `canShareScreen` est `true`, c'est-à-dire pour le prof).
   - Nettoie proprement la connexion dans `return () => room.disconnect()`.

6. **`frontend/src/pages/LiveRoomPage.jsx`** (`/live/:publicToken` — Priorités 1, 2 & 3)
   - Orchestre **4 `useEffect`** et **6 écrans** selon l'état du live et les droits :
     - **`useEffect` #1** : appelle `GET /lives/public/:publicToken` (charge le live et `access`).
     - **`useEffect` #2** : prévisualisation webcam locale dans le **Green Room** via `navigator.mediaDevices.getUserMedia({ video: true })` avec arrêt automatique des pistes caméra à la sortie.
     - **`useEffect` #3** : polling 3 s côté invité (`GET .../request-status/:requestToken`) → entrée automatique dès que le prof accepte.
     - **`useEffect` #4** : polling 3 s côté prof (`GET /lives/:id/requests`) + polling 3 s unifié dans la salle (`GET .../events`) pour synchroniser **Chat**, **Réactions** et **Mains levées**.
   - **Écrans gérés** :
     1. **Green Room (*Avant d'entrer*)** : micro & caméra coupés par défaut, test caméra local, puis bouton *Entrer dans la classe* qui appelle `POST .../token`.
     2. **Salle active** : `<LiveKitStage>` (si LiveKit configuré) ou `<iframe>` Jitsi Meet, barre des **5 réactions pédagogiques** + bouton **Lever la main**, double bouton **Quitter** vs **Terminer le live**, et panneau latéral à 3 onglets (**Chat**, **Mains & Réactions**, **Salle d'attente**).
     3. **Séance programmée** : date prévue + bouton *Démarrer le direct maintenant* pour le prof.
     4. **Entrée libre / Salle d'attente invité** : formulaire Nom + Email (admission immédiate ou attente animée).
     5. **Accès refusé / Salle complète** : bouton *Se connecter* (avec retour automatique vers le live), *Voir le cours*, ou message de capacité atteinte.
     6. **Terminée / Annulée** : message de fermeture + retour au catalogue.

### 6.2 Fichiers Frontend existants modifiés pour le Live
- **`frontend/src/App.jsx`** : ajoute la route publique `/live/:publicToken` et les 3 routes formateur protégées par `<ProtectedRoute allowedRoles={['teacher']}>` (`/formateur/directs`, `/formateur/directs/creer`, `/formateur/directs/:liveId`).
- **`frontend/src/pages/HomePage.jsx`** : affiche le bouton **« Mes directs »** dans la barre de navigation uniquement si `user?.role === 'teacher'`.
- **`frontend/src/pages/CourseDetailPage.jsx`** : vérifie `isCourseTeacher = currentUser?.role === 'teacher' && currentUser.id === course.teacher_id` pour afficher *Démarrer un live* uniquement au prof propriétaire, et *Rejoindre le live* dès qu'un live est actif sur le cours.

---

## 7. Scénario de démonstration du Module Live (Soutenance)

1. **Programmation (Priorité 1)** : connecté en `teacher@cours-alygne.test` / `Password123!`, cliquer sur **Mes directs** → **Programmer un direct** → choisir un cours publié, cliquer `1 h 30`, observer l'**Aperçu Apprenant** se mettre à jour en direct, choisir **Salle d'attente** et valider.
2. **Pilotage & Green Room (Priorités 1 & 2)** : sur `/formateur/directs/:liveId`, cliquer **Démarrer le direct** → **Entrer dans la salle** → montrer l'écran **Avant d'entrer** (micro/caméra coupés par défaut + test caméra) → cliquer **Entrer dans la classe**.
3. **Salle d'attente + Interactions (Priorité 2)** : cliquer **Copier le lien**, l'ouvrir dans une fenêtre en navigation privée → saisir Nom + Email → montrer la demande apparaître dans l'onglet **Attente** côté prof → cliquer **Accepter** → l'invité entre automatiquement → échanger un message dans le **Chat**, envoyer une réaction *Compris* / *Moins vite* et **Lever la main**.
4. **Mode 1 (`enrolled_only`) & Mode 2 (`public_direct`)** : montrer qu'en Mode 1 un non-inscrit est bloqué (puis autorisé après inscription à un cours du prof), et qu'en Mode 2 un visiteur entre immédiatement après Nom + Email (dans la limite de `capacity`).
5. **Passage LiveKit Cloud (Priorité 3)** : montrer `POST /api/lives/public/:publicToken/token` dans `live.service.ts` et `LiveKitStage.jsx` — il suffit de renseigner `LIVEKIT_URL`, `LIVEKIT_API_KEY` et `LIVEKIT_API_SECRET` dans `backend/.env` pour passer instantanément de Jitsi à votre salle vidéo LiveKit Cloud sur mesure.
