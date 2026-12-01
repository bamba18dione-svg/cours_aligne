# Guide de déploiement sur Render (Backend + Frontend + MySQL)

Ce guide explique pas à pas comment déployer **Cours-Alygne** (`backend/` + `frontend/`) sur **Render**.

> **Point important sur MySQL :** Render ne propose nativement que PostgreSQL. Comme notre backend utilise **MySQL** (`mysql2` + Sequelize), il suffit de créer une base **MySQL cloud gratuite** (par exemple sur **Aiven**, sans carte bancaire) et de renseigner ses 5 identifiants (`DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`) dans Render.

---

## Étape 1 — Créer une base de données MySQL gratuite (Aiven)

1. Créez un compte gratuit sur https://aiven.io (plan **Free** sans carte bancaire).
2. Cliquez sur **Create service** → choisissez **MySQL** → plan **Free** → région Europe (ex. `Frankfurt` ou `Paris`).
3. Attendez 1 à 2 minutes que le statut passe à **Running**.
4. Dans l'onglet **Overview**, notez les 5 paramètres :
   - **Host** → `DB_HOST` (ex. `mysql-xxxx.aivencloud.com`)
   - **Port** → `DB_PORT` (ex. `18432`)
   - **Database Name** → `DB_NAME` (ex. `defaultdb`)
   - **User** → `DB_USER` (ex. `avnadmin`)
   - **Password** → `DB_PASSWORD`

*(Alternative : TiDB Cloud, Filess.io ou Clever Cloud MySQL fonctionnent exactement de la même manière avec `DB_SSL=true`.)*

---

## Étape 2 — Pousser votre projet sur votre propre dépôt GitHub

> **Attention :** Actuellement votre remote Git `origin` pointe encore vers le dépôt modèle du coach (`the-customer/backend-socle-auth-node.git`). Il faut le remplacer par **votre propre dépôt GitHub** avant de pousser.

1. Créez un nouveau dépôt vide sur https://github.com/new (ex. `cours-alygne`).
2. Dans un terminal à la racine du projet :

```bash
git remote set-url origin https://github.com/VOTRE_USERNAME/cours-alygne.git
git add .
git status   # Vérifiez que backend/.env n'apparaît PAS dans la liste !
git commit -m "Préparation déploiement Render (backend + frontend)"
git push -u origin main
```

*(Si votre branche locale s'appelle `master`, utilisez `git push -u origin master`.)*

---

## Étape 3 — Déployer en 1 clic avec le Blueprint `render.yaml`

Le fichier `render.yaml` à la racine configure automatiquement les **2 services** (API + Site React + règle de réécriture SPA `/* -> /index.html` + secrets JWT générés aléatoirement).

1. Connectez-vous sur https://dashboard.render.com.
2. Cliquez sur **New +** → **Blueprint**.
3. Connectez votre dépôt GitHub `cours-alygne` et validez.
4. Render détecte `render.yaml` et vous demande les variables manquantes (`sync: false`) :
   - `DB_HOST` = votre Host Aiven
   - `DB_PORT` = votre Port Aiven
   - `DB_NAME` = votre Database Name Aiven (`defaultdb`)
   - `DB_USER` = votre User Aiven (`avnadmin`)
   - `DB_PASSWORD` = votre Password Aiven
   - `LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET` = laissez **vides** pour utiliser Jitsi Meet gratuitement, ou collez vos vraies clés LiveKit Cloud.
5. Cliquez sur **Apply**.

Render va automatiquement :
- Installer les dépendances et compiler le backend (`npm ci --include=dev && npm run build`)
- Exécuter les migrations MySQL + les seeders idempotents (comptes démo + 8 cours) puis démarrer l'API (`npm run start:render`)
- Compiler le frontend Vite et publier `frontend/dist` en Static Site

---

## Étape 4 — Vérifier et synchroniser les 2 URLs Render

Une fois les 2 services déployés, vérifiez les URLs exactes attribuées par Render (Render ajoute parfois un suffixe aléatoire si le nom est déjà pris, ex. `cours-alygne-api-xxxx.onrender.com`) :

1. **Dans le service Backend (`cours-alygne-api`) → Environment :**
   - `APP_URL` = `https://VOTRE-API.onrender.com` (sans `/` à la fin)
   - `FRONTEND_URL` = `https://VOTRE-FRONT.onrender.com` (sans `/` à la fin)
2. **Dans le service Frontend (`cours-alygne-web`) → Environment :**
   - `VITE_API_URL` = `https://VOTRE-API.onrender.com/api`
   - Si vous modifiez `VITE_API_URL`, cliquez sur **Manual Deploy → Deploy latest commit** sur le frontend (les variables `VITE_*` sont injectées au moment du build Vite).

---

## Étape 5 — Tester la mise en ligne

1. Ouvrez `https://VOTRE-API.onrender.com/api/health` → doit répondre `{"success":true,"data":{"status":"ok",...}}`.
2. Ouvrez `https://VOTRE-API.onrender.com/api/health/database` → doit répondre `{"success":true,"data":{"status":"ok","database":"reachable"}}`.
3. Ouvrez `https://VOTRE-FRONT.onrender.com` :
   - Vérifiez que la page visiteur affiche les **8 cours** avec leurs photos.
   - Cliquez sur **Connexion** et testez les comptes démo créés automatiquement :
     - Apprenant : `learner@cours-alygne.test` / `Password123!`
     - Formateur : `teacher@cours-alygne.test` / `Password123!`
     - Admin : `admin@cours-alygne.test` / `Password123!`
   - Rechargez la page sur `/tableau-de-bord` (`F5`) pour confirmer que la réécriture SPA fonctionne sans erreur 404.

> **Bon à savoir (Plan gratuit Render) :** Le serveur backend s'endort après 15 minutes d'inactivité et met environ 30 à 50 secondes à se réveiller sur la première requête.
