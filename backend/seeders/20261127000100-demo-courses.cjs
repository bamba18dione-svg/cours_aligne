'use strict'

const { randomUUID } = require('node:crypto')

const DEMO_COURSES = [
  {
    title: "React & TypeScript : l'architecture moderne",
    description:
      'Construisez une application React solide, typée de bout en bout, avec des composants réutilisables et une gestion propre des états.',
    level: 'intermediaire',
    category: 'Dev',
    modules: [
      {
        title: 'Fondamentaux React 19 & JSX',
        description: 'Composants fonctionnels, props et cycle de rendu.',
        lessons: [
          {
            title: 'Découper une interface en composants réutilisables',
            content:
              'Apprenez à structurer vos composants React de manière claire, maintenable et testable.',
            duration_minutes: 18,
          },
          {
            title: 'Gérer l’état local avec useState et useEffect',
            content:
              'Maîtrisez les hooks essentiels pour synchroniser votre interface avec les appels API.',
            duration_minutes: 22,
          },
        ],
      },
      {
        title: 'Routage & Authentification',
        description: 'React Router, routes protégées et Axios.',
        lessons: [
          {
            title: 'Mettre en place React Router et les routes protégées',
            content:
              'Séparez les pages publiques (mode visiteur) et les espaces réservés par rôle.',
            duration_minutes: 20,
          },
          {
            title: 'Configurer Axios avec un intercepteur JWT',
            content:
              'Centralisez la configuration HTTP et joignez automatiquement le Bearer token.',
            duration_minutes: 16,
          },
        ],
      },
      {
        title: 'Bonnes pratiques & Déploiement',
        description: 'Optimisation, lint et build Vite.',
        lessons: [
          {
            title: 'Nettoyer son code avec ESLint et Vite',
            content:
              'Configurez les vérifications automatiques pour détecter les bugs avant la mise en ligne.',
            duration_minutes: 14,
          },
          {
            title: 'Préparer le build de production',
            content:
              'Comprenez le bundling Vite, les variables d’environnement et le déploiement.',
            duration_minutes: 20,
          },
        ],
      },
    ],
  },
  {
    title: "Python pour l'analyse de données",
    description:
      'De pandas aux visualisations claires : transformez des fichiers bruts en tableaux de bord et décisions argumentées.',
    level: 'debutant',
    category: 'Data',
    modules: [
      {
        title: 'Prise en main de Python & Pandas',
        description: 'Charger, nettoyer et filtrer des jeux de données.',
        lessons: [
          {
            title: 'Importer des fichiers CSV et Excel avec Pandas',
            content:
              'Découvrez les DataFrames, les types de colonnes et l’exploration initiale des données.',
            duration_minutes: 15,
          },
          {
            title: 'Nettoyer les valeurs manquantes et les doublons',
            content:
              'Appliquez les méthodes essentielles pour fiabiliser vos jeux de données avant analyse.',
            duration_minutes: 18,
          },
          {
            title: 'Filtrer, trier et agréger avec groupby',
            content:
              'Calculez rapidement des moyennes, sommes et classements par catégorie.',
            duration_minutes: 20,
          },
        ],
      },
      {
        title: 'Visualisation & Storytelling',
        description: 'Créer des graphiques lisibles pour vos rapports.',
        lessons: [
          {
            title: 'Choisir le bon graphique pour chaque indicateur',
            content:
              'Barres, courbes, histogrammes : évitez les pièges visuels les plus courants.',
            duration_minutes: 14,
          },
          {
            title: 'Construire un mini rapport automatisé',
            content:
              'Exportez vos résultats propres et partagez vos conclusions efficacement.',
            duration_minutes: 18,
          },
        ],
      },
    ],
  },
  {
    title: 'Maîtriser Node.js & Express 5 en production',
    description:
      'Architecture modulaire en couches, validation Zod, sécurité HTTP, logs Pino et gestion des erreurs sur une API REST professionnelle.',
    level: 'avance',
    category: 'Dev',
    modules: [
      {
        title: 'Architecture en couches',
        description: 'Routes, contrôleurs, services et repositories.',
        lessons: [
          {
            title: 'Séparer les responsabilités : Controller vs Service vs Repository',
            content:
              'Pourquoi isoler la logique métier de Sequelize rend votre backend testable et évolutif.',
            duration_minutes: 24,
          },
          {
            title: 'Valider toutes les entrées avec Zod',
            content:
              'Écrivez des schémas stricts pour body, params et query avec messages d’erreur clairs.',
            duration_minutes: 21,
          },
        ],
      },
      {
        title: 'Sécurité & Authentification JWT',
        description: 'Access token, refresh rotation et RBAC.',
        lessons: [
          {
            title: 'Rotation des refresh tokens et détection de réutilisation',
            content:
              'Protégez vos utilisateurs contre le vol de session avec une révocation par famille.',
            duration_minutes: 26,
          },
          {
            title: 'Mettre en place le contrôle d’accès par rôle (RBAC)',
            content:
              'Créez des middlewares réutilisables pour admin, teacher et learner.',
            duration_minutes: 19,
          },
        ],
      },
      {
        title: 'Observabilité & Tests',
        description: 'Pino, Vitest et Supertest.',
        lessons: [
          {
            title: 'Journaliser les requêtes avec Pino et Request-ID',
            content:
              'Tracez chaque requête HTTP de bout en bout pour diagnostiquer les incidents rapidement.',
            duration_minutes: 20,
          },
          {
            title: 'Écrire des tests d’intégration avec Vitest et Supertest',
            content:
              'Testez vos routes Express de manière rapide et fiable sans dépendre de MySQL.',
            duration_minutes: 25,
          },
        ],
      },
    ],
  },
  {
    title: 'SQL Avancé & Modélisation MySQL',
    description:
      'Concevez des schémas relationnels performants : clés étrangères, index composites, jointures complexes et migrations Sequelize.',
    level: 'intermediaire',
    category: 'Data',
    modules: [
      {
        title: 'Modélisation & Relations',
        description: '1-N, N-N et intégrité référentielle.',
        lessons: [
          {
            title: 'Normaliser ses tables et choisir les bonnes clés étrangères',
            content:
              'Évitez la redondance et garantissez la cohérence avec ON DELETE CASCADE et SET NULL.',
            duration_minutes: 18,
          },
          {
            title: 'Écrire des migrations et seeders propres',
            content:
              'Faites évoluer votre base MySQL sans jamais perdre de données en équipe.',
            duration_minutes: 17,
          },
        ],
      },
      {
        title: 'Requêtes analytiques & Indexation',
        description: 'JOIN, CTE, fonctions de fenêtrage et EXPLAIN.',
        lessons: [
          {
            title: 'Maîtriser INNER JOIN, LEFT JOIN et sous-requêtes',
            content:
              'Combinez cours, modules, leçons et inscriptions dans des requêtes claires.',
            duration_minutes: 22,
          },
          {
            title: 'Accélérer ses requêtes grâce aux index composites',
            content:
              'Lisez un plan EXPLAIN et choisissez l’ordre optimal des colonnes indexées.',
            duration_minutes: 20,
          },
          {
            title: 'Pagination efficace sur de grands volumes',
            content:
              'Comparez LIMIT/OFFSET et pagination par curseur selon vos besoins.',
            duration_minutes: 18,
          },
        ],
      },
    ],
  },
  {
    title: 'Tailwind CSS : interfaces modernes et responsives',
    description:
      'Créez des pages élégantes et adaptatives rapidement grâce aux utilitaires Tailwind CSS v4, aux grilles flexibles et aux micro-interactions.',
    level: 'debutant',
    category: 'Dev',
    modules: [
      {
        title: 'Système de mise en page',
        description: 'Flexbox, Grid et responsive design.',
        lessons: [
          {
            title: 'Construire une barre de navigation sticky et responsive',
            content:
              'Utilisez Flexbox, backdrop-blur et les breakpoints sm/md/lg efficacement.',
            duration_minutes: 16,
          },
          {
            title: 'Créer des grilles de cartes adaptatives',
            content:
              'Passez proprement de 1 colonne sur mobile à 2 ou 3 colonnes sur grand écran.',
            duration_minutes: 18,
          },
        ],
      },
      {
        title: 'Design system & finitions',
        description: 'Couleurs, ombres, transitions et accessibilité.',
        lessons: [
          {
            title: 'Harmoniser typographie, badges et dégradés',
            content:
              'Créez une identité visuelle cohérente et lisible sur toute votre application.',
            duration_minutes: 19,
          },
          {
            title: 'Ajouter des états hover, focus et skeleton loaders',
            content:
              'Rendez chaque interaction fluide et agréable pendant les chargements API.',
            duration_minutes: 17,
          },
        ],
      },
    ],
  },
  {
    title: 'Machine Learning : premiers modèles prédictifs',
    description:
      'Comprenez la régression, la classification et l’évaluation de modèles sur des cas concrets, de la préparation des données jusqu’aux métriques.',
    level: 'avance',
    category: 'Data',
    modules: [
      {
        title: 'Préparation des features',
        description: 'Split train/test, encodage et normalisation.',
        lessons: [
          {
            title: 'Éviter le data leakage dès la séparation train/test',
            content:
              'Pourquoi toutes les transformations doivent être ajustées uniquement sur le jeu d’entraînement.',
            duration_minutes: 22,
          },
          {
            title: 'Encoder les variables catégorielles et normaliser',
            content:
              'One-hot encoding, standardisation et pipelines reproductibles.',
            duration_minutes: 24,
          },
        ],
      },
      {
        title: 'Modèles supervisés essentiels',
        description: 'Régression linéaire, arbres et forêts aléatoires.',
        lessons: [
          {
            title: 'Régression linéaire et régularisation Ridge/Lasso',
            content:
              'Interprétez les coefficients et contrôlez le surapprentissage.',
            duration_minutes: 25,
          },
          {
            title: 'Classification avec Random Forest et Gradient Boosting',
            content:
              'Comparez les performances sur des données tabulaires réelles.',
            duration_minutes: 28,
          },
        ],
      },
      {
        title: 'Évaluation & Mise en production',
        description: 'Validation croisée et métriques métier.',
        lessons: [
          {
            title: 'Précision, rappel, F1-score et matrice de confusion',
            content:
              'Choisissez la métrique adaptée lorsque les classes sont déséquilibrées.',
            duration_minutes: 24,
          },
          {
            title: 'Validation croisée et suivi des expériences',
            content:
              'Sécurisez la fiabilité de vos résultats avant déploiement.',
            duration_minutes: 22,
          },
        ],
      },
    ],
  },
  {
    title: 'Git, GitHub & travail en équipe agile',
    description:
      'Maîtrisez les branches, pull requests, résolutions de conflits et revues de code pour collaborer sereinement sur un projet full-stack.',
    level: 'debutant',
    category: 'other',
    modules: [
      {
        title: 'Commandes Git au quotidien',
        description: 'Commit, branches et historique propre.',
        lessons: [
          {
            title: 'Comprendre status, add, commit et diff',
            content:
              'Prenez les bons réflexes pour versionner votre code étape par étape.',
            duration_minutes: 15,
          },
          {
            title: 'Créer des branches par fonctionnalité',
            content:
              'Isolez vos développements frontend et backend sans casser la branche principale.',
            duration_minutes: 16,
          },
        ],
      },
      {
        title: 'Collaboration sur GitHub',
        description: 'Pull Requests et résolution de conflits.',
        lessons: [
          {
            title: 'Ouvrir et relire une Pull Request efficace',
            content:
              'Rédigez des descriptions claires et faites des revues de code constructives.',
            duration_minutes: 16,
          },
          {
            title: 'Résoudre un conflit de fusion sans paniquer',
            content:
              'Méthode pas à pas pour fusionner proprement les modifications de deux développeurs.',
            duration_minutes: 18,
          },
        ],
      },
    ],
  },
  {
    title: 'UI/UX Design pour développeurs web',
    description:
      'Apprenez les règles concrètes de hiérarchie visuelle, d’espacement, de contraste et de parcours utilisateur pour concevoir des applications intuitives.',
    level: 'intermediaire',
    category: 'other',
    modules: [
      {
        title: 'Principes d’interface claire',
        description: 'Hiérarchie, alignement et lisibilité.',
        lessons: [
          {
            title: 'Maîtriser l’espacement et la hiérarchie typographique',
            content:
              'Guidez naturellement le regard de l’utilisateur vers les actions importantes.',
            duration_minutes: 18,
          },
          {
            title: 'Couleurs, contrastes et accessibilité WCAG',
            content:
              'Assurez une excellente lisibilité sur tous les écrans et pour tous les publics.',
            duration_minutes: 20,
          },
        ],
      },
      {
        title: 'Parcours utilisateur & Formulaires',
        description: 'Réduire la friction sur l’inscription et le catalogue.',
        lessons: [
          {
            title: 'Concevoir un écran de connexion sans friction',
            content:
              'Messages d’erreur utiles, feedback de chargement et redirection intelligente.',
            duration_minutes: 22,
          },
          {
            title: 'Structurer un catalogue avec recherche et filtres efficaces',
            content:
              'Aidez vos apprenants à trouver le bon cours en moins de 10 secondes.',
            duration_minutes: 20,
          },
        ],
      },
    ],
  },
]

module.exports = {
  async up(queryInterface) {
    const [teachers] = await queryInterface.sequelize.query(
      "SELECT id FROM users WHERE role = 'teacher' ORDER BY created_at ASC LIMIT 1",
    )
    let teacherId = teachers[0]?.id

    if (!teacherId) {
      const [anyUsers] = await queryInterface.sequelize.query(
        'SELECT id FROM users ORDER BY created_at ASC LIMIT 1',
      )
      teacherId = anyUsers[0]?.id
    }

    if (!teacherId) {
      throw new Error(
        'Aucun utilisateur trouvé dans la table users. Lancez d’abord le seeder demo-users.',
      )
    }

    const [existingRows] = await queryInterface.sequelize.query('SELECT title FROM courses')
    const existingTitles = new Set(existingRows.map((row) => row.title))

    const now = new Date()
    const coursesToInsert = []
    const modulesToInsert = []
    const lessonsToInsert = []

    DEMO_COURSES.forEach((courseData, courseIndex) => {
      if (existingTitles.has(courseData.title)) return

      const courseId = randomUUID()
      const createdAt = new Date(now.getTime() - (DEMO_COURSES.length - courseIndex) * 60_000)

      coursesToInsert.push({
        id: courseId,
        teacher_id: teacherId,
        title: courseData.title,
        description: courseData.description,
        level: courseData.level,
        category: courseData.category,
        is_published: true,
        created_at: createdAt,
        updated_at: createdAt,
      })

      courseData.modules.forEach((modData, modIndex) => {
        const moduleId = randomUUID()
        modulesToInsert.push({
          id: moduleId,
          course_id: courseId,
          title: modData.title,
          description: modData.description,
          position: modIndex + 1,
          created_at: createdAt,
          updated_at: createdAt,
        })

        modData.lessons.forEach((lessonData, lessonIndex) => {
          lessonsToInsert.push({
            id: randomUUID(),
            module_id: moduleId,
            title: lessonData.title,
            content: lessonData.content,
            video_url: null,
            duration_minutes: lessonData.duration_minutes,
            position: lessonIndex + 1,
            created_at: createdAt,
            updated_at: createdAt,
          })
        })
      })
    })

    if (coursesToInsert.length > 0) {
      await queryInterface.bulkInsert('courses', coursesToInsert)
    }
    if (modulesToInsert.length > 0) {
      await queryInterface.bulkInsert('course_modules', modulesToInsert)
    }
    if (lessonsToInsert.length > 0) {
      await queryInterface.bulkInsert('course_lessons', lessonsToInsert)
    }
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('courses', {
      title: DEMO_COURSES.map((course) => course.title),
    })
  },
}
