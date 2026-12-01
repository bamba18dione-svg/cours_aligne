# Prompts Optimisés pour Readdy.ai — Plateforme de Cours en Ligne `Cours-Alygne` (E-Learning, LMS & Auth)

Ce fichier contient le **Prompt Global Complet enrichi avec toute l'expérience de Cours en Ligne** (Catalogue de cours en ligne, Salle de classe virtuelle & Lecteur vidéo HD, Suivi de progression par leçon, Certificat à 100%, Studio Formateur et Sécurité JWT/RBAC).

---

## PROMPT GLOBAL COMPLET (À Copier-Coller dans Readdy.ai)

```text
Crée une application web complète de Plateforme de Cours en Ligne (E-Learning / LMS) moderne, immersive et haut de gamme en React, TypeScript et Tailwind CSS nommée "Cours-Alygne" (inspirée de Udemy, Coursera, OpenClassrooms et Linear).

DIRECTION ARTISTIQUE & DESIGN SYSTEM :
- Style visuel : Plateforme de cours en ligne premium, moderne et chaleureuse. Cartes de cours avec vignettes visuelles (thumbnails HD), badges en pilules, ombres douces (shadow-sm hover:shadow-xl), transitions fluides, barre de navigation sticky avec effet glassmorphism.
- Palette de couleurs :
  - Primaire : Indigo profond (#4F46E5) et Violet (#7C3AED) pour l'apprentissage, les boutons d'action et les barres de progression.
  - Succès : Émeraude (#10B981) pour les cours publiés, leçons terminées, emails vérifiés et certificats obtenus (100%).
  - Avertissement : Ambre (#F59E0B) pour les cours en brouillon et alertes.
  - Danger : Rouge/Rose (#EF4444) pour la révocation de session et la désactivation de compte.
  - Fond : Gris perle très lumineux (#F8FAFC) et mode sombre cinéma (#0F172A) pour la salle de lecture vidéo des cours en ligne.

DONNÉES DE COURS EN LIGNE PRÉ-REMPLIES (Pour un rendu vivant immédiat) :
Pré-remplis l'interface avec de vrais cours en ligne attractifs correspondant à ma base de données :
1. "Sécurité JWT, Sessions et MySQL" (Catégorie: "Dev", Niveau: "avance", Publié, 12 leçons vidéo, 4h30)
2. "API REST avec Express 5 et Zod" (Catégorie: "Data", Niveau: "intermediaire", Publié, 8 leçons vidéo, 3h15)
3. "Introduction à TypeScript" (Catégorie: "other", Niveau: "debutant", Brouillon/Publié, 10 leçons vidéo, 2h45)
4. "Maîtriser React 19 & Tailwind CSS" (Catégorie: "Dev", Niveau: "intermediaire", Publié, 15 leçons vidéo, 6h00)
5. "Data Science & SQL Avancé" (Catégorie: "Data", Niveau: "avance", Publié, 14 leçons vidéo, 5h20)

RÔLES UTILISATEURS (RBAC) :
Inclure un sélecteur rapide dans la barre supérieure pour tester l'interface selon les 3 rôles du backend :
- "learner" (Apprenant / Étudiant en ligne)
- "teacher" (Formateur / Créateur de cours en ligne)
- "admin" (Administrateur de la plateforme)

CONSTRUIS LES 8 ÉCRANS / VUES SUIVANTS AVEC NAVIGATION FLUIDE :

1. ACCUEIL & VITRINE DES COURS EN LIGNE (Landing Page E-Learning) :
- Hero Section impactante : "Apprenez les compétences tech de demain avec nos cours en ligne interactifs", barre de recherche centrale, chiffres clés (apprenants actifs, cours vidéo HD, taux de réussite) et aperçu des catégories ("1 - Développement / Dev", "2 - Data & IA / Data", "3 - Autres compétences / other").

2. CATALOGUE DES COURS EN LIGNE (/courses & /test/courses) :
- Barre de recherche instantanée ("Rechercher un cours en ligne par titre ou description..." -> paramètre `recherche`).
- Filtres interactifs :
  - Catégories : Tous, "1 - Dev" (Développement), "2 - Data" (Data & Base de données), "3 - other" (Autres).
  - Niveaux : Tous, "debutant" (Débutant), "intermediaire" (Intermédiaire), "avance" (Avancé).
- Grille de cartes de cours en ligne (`courses`) : Image de couverture du cours, badge `category` ("Dev", "Data", "other"), badge `level` ("debutant", "intermediaire", "avance"), titre, description, nombre de modules et durée totale en minutes, avatar du professeur, et bouton "Suivre ce cours en ligne".
- Composant de Pagination en bas alimenté par `Extra: { page, per_page: 2, total, total_pages }` (affiche 2 cours par page, boutons Précédent/Suivant avec minimum page = 1).
- Encadré ou barre de profil affichant les informations de l'utilisateur connecté `user` (nom, email, rôle, statut vérifié — sans mot de passe).

3. SALLE DE CLASSE VIRTUELLE & LECTEUR DE COURS EN LIGNE (/courses/:id) :
- Vue immersive type Udemy / Coursera divisée en 2 colonnes :
  - Colonne principale (Gauche, 70%) :
    - Grand Lecteur Vidéo HD intégré (`video_url`) avec contrôles, durée de la leçon (`duration_minutes`), bouton "Marquer cette leçon comme terminée" (PUT /enrollments/:enrollmentId/lessons/:lessonId/progress) et bouton "Leçon suivante".
    - Onglets sous la vidéo : "Support de cours écrit" (`content` riche et formaté), "Ressources & Code source", "Notes de l'apprenant".
  - Colonne latérale (Droite, 30%) — Programme du cours en accordéon :
    - Barre de progression globale du cours (`progress_percent` de 0% à 100%).
    - Liste des Modules (`modules` triés par `position`) et à l'intérieur la liste des Leçons (`lessons` triées par `position`) avec icône Play vidéo, durée en minutes et coche verte sur les leçons terminées.

4. TABLEAU DE BORD APPRENANT — MES COURS EN LIGNE (/enrollments/me) :
- Vue "Mon Apprentissage" : Cartes des cours en ligne auxquels l'étudiant est inscrit (POST /courses/:courseId/enroll).
- Onglets "En cours (`status: active`)" et "Terminés (`status: completed`)".
- Barre de progression animée (0% à 100%), bouton "Reprendre la leçon" et bouton "Télécharger mon Certificat de réussite" lorsque `progress_percent === 100`.

5. STUDIO FORMATEUR — CRÉATION DE COURS EN LIGNE (/teacher/courses — Rôles teacher & admin) :
- Tableau de bord du professeur avec statistiques (nombre de cours en ligne créés, total d'apprenants inscrits).
- Modale "+ Créer un cours en ligne" (POST /courses : title, description, level: debutant/intermediaire/avance, category: Dev/Data/other, is_published).
- Éditeur de cours en ligne :
  - Modifier les infos (PATCH /courses/:id), Publier le cours en ligne (POST /courses/:id/publish), ou Supprimer le brouillon (DELETE /courses/:id — bloqué si déjà publié).
  - Constructeur de programme pédagogique : "+ Ajouter un Module" (POST /courses/:id/modules) et "+ Ajouter une Leçon vidéo/texte" (POST /courses/modules/:moduleId/lessons avec title, content, video_url, duration_minutes, position).
  - Gestion des étudiants inscrits au cours (GET /courses/:courseId/enrollments) avec leur progression en temps réel et bouton "+ Inscrire un apprenant" (POST /courses/:courseId/enrollments).

6. AUTHENTIFICATION COMPLÈTE (/login, /register, /forgot-password, /reset-password, /verify-email) :
- Écran Split-Screen : Formulaire à gauche (Connexion, Inscription apprenant, Mot de passe oublié, Vérification d'email) et vitrine des cours en ligne à droite.

7. PROFIL, SÉCURITÉ & SESSIONS MULTI-APPAREILS (/profile) :
- Modification du profil (PATCH /auth/profile), changement d'email (POST /auth/email/change) et de mot de passe (PATCH /auth/password).
- Gestionnaire visuel des appareils connectés (GET /auth/sessions) : affiche IP, navigateur/appareil (User-Agent), date d'activité, badge "Cet appareil" (`is_current`), bouton "Révoquer" (DELETE /auth/sessions/:sessionId) et "Déconnecter tous les appareils" (POST /auth/logout-all).
- Zone de danger : Désactivation du compte avec confirmation "DESACTIVER" (DELETE /auth/account).

8. CONSOLE D'ADMINISTRATION (/admin/users — Rôle admin) :
- Liste paginée et filtrée des utilisateurs (GET /users), création de compte formateur/admin (POST /users), changement de rôle (PATCH /users/:id/role), activation/désactivation (PATCH /users/:id/active), révocation des sessions (POST /users/:id/revoke-sessions) et consultation du Journal d'Audit de Sécurité (GET /users/:id/security-events).
```
