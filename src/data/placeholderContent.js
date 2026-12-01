export const PROFILE = {
  name: "Kenneth Tagne Nathan",
  initials: "KT",
  role: "Développeur full-stack — Web, mobile & cloud",
  tagline:
    "Je conçois des applications web et mobiles de l'API au déploiement cloud : backend NestJS ou Laravel, front React et Vue, tests logiciels et administration de serveurs Linux.",
  signature: "Kenneth",
  bio: [
    "Développeur full-stack en Master 2 (Expert en architecture et développement logiciel) à 3iL Ingénieurs, je construis des produits complets : conception de l'API, interfaces web et mobiles, puis mise en production sur VPS ou AWS.",
    "J'associe le développement backend (NestJS, Laravel, Python), le front-end (React.js, Vue.js, Next.js), les tests logiciels (Postman, SonarQube, non-régression) et l'administration de serveurs Linux. Je recherche actuellement un stage de développeur full-stack.",
  ],
  location: "Limoges, France",
  email: "kenneth.tagne@gmail.com",
  phone: "+33 7 455 522 18",
  languages: "Français (natif) · Anglais (intermédiaire)",
  interests: ["Cinéma", "Sport", "Musique", "Développement de jeux vidéo"],
  qualities: ["Autonomie", "Curiosité", "Rigueur", "Dynamisme", "Créativité"],
  status: {
    label: "En recherche d'un stage de développeur full-stack",
    live: true,
  },
  socials: [
    { label: "GitHub", url: "https://github.com/tagne200", icon: "github" },
    {
      label: "LinkedIn",
      url: "https://linkedin.com/in/kenneth-tagne-nathan-362355245",
      icon: "linkedin",
    },
    { label: "Email", url: "mailto:kenneth.tagne@gmail.com", icon: "mail" },
  ],
  stats: [
    { value: "3 ans", label: "d'expérience en développement" },
    { value: "2", label: "plateformes en production" },
    { value: "Master 2", label: "architecture & dév. logiciel" },
  ],
};

export const NAV_LINKS = [
  { id: "about", label: "À propos", href: "/a-propos" },
  { id: "skills", label: "Compétences" },
  { id: "experience", label: "Expérience" },
  { id: "projects", label: "Projets" },
  { id: "academics", label: "Formation" },
  { id: "certifications", label: "Certifications", href: "/certifications" },
  { id: "games", label: "Jeux" },
  { id: "contact", label: "Contact" },
];

export const SKILLS = [
  {
    group: "Front-end",
    accent: "var(--color-primary)",
    items: [
      "JavaScript",
      "TypeScript",
      "React.js",
      "Next.js",
      "Vue.js",
      "Vite",
      "Bootstrap 5",
      "HTML",
      "CSS",
    ],
  },
  {
    group: "Back-end",
    accent: "var(--color-teal)",
    items: ["NestJS", "Node.js", "Python", "PHP", "Laravel", "API REST"],
  },
  {
    group: "Mobile",
    accent: "var(--color-pink)",
    items: ["Flutter", "React Native"],
  },
  {
    group: "Bases de données",
    accent: "var(--color-blue)",
    items: ["PostgreSQL", "MySQL", "Microsoft Access"],
  },
  {
    group: "Cloud & DevOps",
    accent: "var(--color-purple)",
    items: ["AWS", "GitHub Actions", "CI/CD", "VPS", "Nginx Proxy Manager", "cPanel", "Git"],
  },
  {
    group: "IA & Agentics",
    accent: "var(--color-coral)",
    items: [
      "Anthropic Claude API",
      "OpenAI",
      "Orchestration de LLM",
      "Cursor",
      "Claude Code",
      "AntiGravity",
    ],
  },
  {
    group: "Tests & Qualité",
    accent: "var(--color-teal)",
    items: [
      "Postman",
      "SonarQube",
      "Tests d'API",
      "Tests manuels",
      "Non-régression",
      "Gestion des anomalies",
    ],
  },
  {
    group: "Méthodes",
    accent: "var(--color-primary)",
    items: [
      "Développement assisté par IA",
      "Refactorisation de code",
      "Documentation technique",
      "Travail en équipe",
    ],
  },
];

export const EXPERIENCES = [
  {
    company: "Ettrans Sarl",
    role: "Développeur Backend & Testeur Logiciel",
    period: "2026 — présent",
    location: "Douala, Cameroun",
    description:
      "Développement du backend de la plateforme Ettrans et garantie de sa qualité logicielle, pour les clients web et mobile.",
    highlights: [
      "Développé le backend NestJS de la plateforme (endpoints d'API) pour le web et le mobile.",
      "Conçu et exécuté les tests d'API avec Postman, amélioré la qualité du code via SonarQube.",
      "Réalisé les tests manuels et de non-régression, corrigé les bugs et documenté les anomalies.",
    ],
    stack: ["NestJS", "Postman", "SonarQube", "API REST"],
  },
  {
    company: "Univers Visual",
    role: "Stagiaire — Développeur d'Applications",
    period: "mai 2025 — août 2025",
    location: "Douala, Cameroun",
    description:
      "Participation à la conception et à la livraison d'applications métier, du design d'interface au déploiement.",
    highlights: [
      "Participé à la conception d'une application de gestion de stock.",
      "Conçu l'interface graphique de l'application MonPiol.",
      "Développé et livré l'application MonPiol.",
    ],
    stack: ["Vue.js", "Flutter", "UI Design"],
  },
  {
    company: "ENEO Cameroun — Agence de Koumassi",
    role: "Stagiaire Académique",
    period: "août 2023 — sept. 2023",
    location: "Douala, Cameroun",
    description:
      "Stage chez le fournisseur d'énergie électrique du Cameroun (aujourd'hui Socadel) : analyse métier et outillage interne.",
    highlights: [
      "Analysé des problématiques opérationnelles et découvert l'ERP SAP.",
      "Assuré la maintenance et l'assistance sur les outils de gestion.",
      "Conçu une application web de gestion des stocks et des commandes avec tableaux de bord par rôle.",
    ],
    stack: ["SAP", "Web", "Gestion de stock"],
  },
  {
    company: "Vantech",
    role: "Technicien Maintenance & Développeur Front-end",
    period: "mai 2023 — présent",
    location: "Douala, Cameroun",
    description:
      "Double casquette : administration du parc informatique et développement front-end sur les projets clients.",
    highlights: [
      "Gestion du parc informatique, contrôle des périphériques et sécurisation du réseau.",
      "Participé à la conception d'un site e-commerce (front-end).",
    ],
    stack: ["HTML", "CSS", "JavaScript", "Réseau"],
  },
];

// `links.demo` et `links.code` sont facultatifs : un lien absent (ou "#") n'est pas affiché.
// `images` (facultatif) : la première sert de couverture, toutes s'ouvrent dans la galerie.
// `frame` vaut "desktop" ou "mobile" et règle la présentation de la capture.
export const PROJECTS = [
  {
    title: "MediFlux Cameroun",
    subtitle: "Suivi des stocks de produits de santé — 2026",
    description:
      "Prototype de suivi des stocks pour des centres de santé et leurs responsables de district : lots, dates d'expiration, alertes de rupture, mouvements traçables et demandes de réapprovisionnement. Le stock est calculé à partir de mouvements immuables, les sorties au-delà du disponible sont refusées même en concurrence, la saisie fonctionne hors connexion (file locale, idempotence, détection des conflits), avec rôles JWT cloisonnés, journal d'audit, interface FR/EN responsive et cible AWS en Terraform. Données entièrement fictives.",
    tags: ["Java 21", "Spring Boot", "React", "TypeScript", "PostgreSQL", "Docker", "Terraform"],
    accent: "var(--color-teal)",
    links: { code: "https://github.com/tagne200/pharmeco" },
    featured: true,
    images: [
      {
        src: "/projects/mediflux/tableau-de-bord.webp",
        width: 1366,
        height: 768,
        frame: "desktop",
        caption: "Tableau de bord du gestionnaire de stock : alertes et risques de rupture.",
      },
      {
        src: "/projects/mediflux/vue-district.webp",
        width: 1366,
        height: 768,
        frame: "desktop",
        caption: "Vue district : comparaison des centres et alertes consolidées.",
      },
      {
        src: "/projects/mediflux/mobile-mouvement.webp",
        width: 520,
        height: 1125,
        frame: "mobile",
        caption: "Saisie d'une sortie de stock sur téléphone.",
      },
      {
        src: "/projects/mediflux/mobile-demande-en.webp",
        width: 520,
        height: 1125,
        frame: "mobile",
        caption: "Détail d'une demande de réapprovisionnement, interface en anglais.",
      },
      {
        src: "/projects/mediflux/maquette-pharmeco.webp",
        width: 1296,
        height: 603,
        frame: "desktop",
        caption:
          "Maquette de conception « PharmEco » : exploration visuelle en amont, différente de l'interface réalisée.",
      },
    ],
  },
  {
    title: "Analyse préliminaire des contraintes territoriales",
    subtitle: "IA générative · SIG · systèmes multi-agents — 2026",
    description:
      "Prototype multi-agents qui aide une équipe d'ingénierie territoriale à examiner une zone avant un projet d'aménagement : cinq agents (cadrage, analyse SIG, recherche documentaire, synthèse, vérification) produisent un rapport traçable où chaque constat renvoie à sa source. Calculs géographiques déterministes avec GeoPandas (contrôle et reprojection des CRS), LLM facultatif limité à la rédaction et contrôlé (chiffres, références, citations, injection de prompt), 69 tests et jeu d'évaluation sur données fictives.",
    tags: ["Python", "GeoPandas", "Pydantic", "LLM / Claude", "Streamlit", "pytest"],
    accent: "var(--color-pink)",
    links: {
      demo: "https://github.com/tagne200/territory-multi-agent/blob/main/examples/demo_valbrume/report.md",
      code: "https://github.com/tagne200/territory-multi-agent",
    },
    featured: true,
  },
  {
    title: "Horizon — Performance commerciale",
    subtitle: "Data analyse · courtage en crédit — 2026",
    description:
      "Tableau de bord de performance d'un réseau de 11 agences de courtage en crédit immobilier, inspiré de mon stage chez Horizon Groupe (Cameroun, juin–août 2026) et construit sur des données entièrement simulées. Génération et contrôle des données en Python, modèle en étoile et KPI en SQL (cohortes, taux recalculables, intervalles de confiance), mesures DAX pour Power BI et note d'analyse avec recommandations testables.",
    tags: ["Python", "SQL", "SQLite", "Power BI", "DAX"],
    accent: "var(--color-coral)",
    links: { demo: "#", code: "https://github.com/tagne200" },
    featured: true,
  },
  {
    title: "MonPiol",
    subtitle: "Recherche et gestion de logements — 2025/2026",
    description:
      "Plateforme web et mobile de recherche de logements catégorisés et cartographiés : avis, commentaires et classements, messagerie bailleur / futur locataire, gestion multi-utilisateur, boost de publications et espace de gestion des biens pour les bailleurs.",
    tags: ["Vue.js", "NestJS", "Flutter", "API partagée"],
    accent: "var(--color-primary)",
    links: { demo: "https://monpiol.site", code: "https://github.com/tagne200" },
    featured: true,
  },
  {
    title: "Check Game",
    subtitle: "Jeu de cartes hybride — 2026/présent",
    description:
      "Application web et Android inspirée de concepts camerounais : jouable en ligne, en réseau local ou contre l'ordinateur, avec un mode aventure dédié.",
    tags: ["Web", "Android", "Multijoueur", "Jeu"],
    accent: "var(--color-teal)",
    links: { demo: "https://check-game.site", code: "https://github.com/tagne200" },
    featured: true,
  },
  {
    title: "Laboratoire de déploiement personnel",
    subtitle: "Cloud & infrastructure — en continu",
    description:
      "Environnement personnel d'expérimentation cloud : configuration de VPS, noms de domaine, reverse proxy et hébergements cPanel, avec du déploiement continu via AWS et GitHub Actions.",
    tags: ["AWS", "GitHub Actions", "Nginx", "VPS", "cPanel"],
    accent: "var(--color-blue)",
    links: { demo: "#", code: "https://github.com/tagne200" },
    featured: false,
  },
  {
    title: "Gestion de stocks & commandes",
    subtitle: "Application web métier — ENEO",
    description:
      "Application web de gestion des stocks et des commandes conçue lors du stage chez ENEO, avec des tableaux de bord différenciés selon le rôle de l'utilisateur.",
    tags: ["Web", "Tableaux de bord", "Gestion"],
    accent: "var(--color-purple)",
    links: { demo: "#", code: "https://github.com/tagne200" },
    featured: false,
  },
];

export const ACADEMICS = [
  {
    school: "3iL Ingénieurs · Limoges, France",
    degree: "Master 2 — Expert en architecture et développement logiciel (EADL)",
    period: "2026 — 2027",
    grade: "En cours",
    details: [
      "Architecture logicielle et conception d'applications distribuées.",
      "Développement full-stack avancé et pratiques DevOps.",
    ],
  },
  {
    school: "3iL Ingénieurs / Institut Universitaire de la Côte · Douala",
    degree: "Master 1 — Expert en architecture et développement logiciel (EADL)",
    period: "2025 — 2026",
    grade: "Validé",
    details: [
      "Conception d'applications web et mobiles multi-plateformes.",
      "Qualité logicielle, tests et intégration continue.",
    ],
  },
  {
    school: "3iL Ingénieurs / Institut Universitaire de la Côte · Douala",
    degree: "Bachelor — Systèmes d'information, développement web & mobile",
    period: "2024 — 2025",
    grade: "Obtenu",
    details: [
      "Développement web et mobile, bases de données relationnelles.",
      "Systèmes d'information et gestion de projet.",
    ],
  },
  {
    school: "Institut Universitaire de la Côte · Douala, Cameroun",
    degree: "BTS — Génie logiciel",
    period: "2022 — 2024",
    grade: "Obtenu",
    details: [
      "Fondamentaux de la programmation et du génie logiciel.",
      "Premiers projets applicatifs et travail en équipe.",
    ],
  },
];

export const CERTIFICATION_DOMAINS = [
  { id: "web", label: "Intégration web", accent: "var(--color-primary)" },
  { id: "outils", label: "Environnement & outils", accent: "var(--color-teal)" },
  { id: "cloud", label: "Cloud AWS", accent: "var(--color-blue)" },
];

// Repris des certificats originaux. Ne pas ajouter la date de naissance qui figure sur ceux
// d'OpenClassrooms : leurs aperçus sont des images où cette ligne a été supprimée.
// `issued` vaut null quand le document ne porte pas de date ; `number` vaut null sans numéro.
// `kind` remplace le libellé par défaut « Certificat de réussite ».
// `previewSize` donne les dimensions de l'image d'aperçu (1400 × 990 par défaut).
// `birthDateRedacted` affiche sous l'aperçu la mention de la date de naissance masquée.
const AWS = {
  issuer: "AWS Training & Certification",
  holder: "Nathan Kenneth Tagne",
  number: null,
  kind: "Attestation de formation",
  domain: "cloud",
};

export const CERTIFICATIONS = [
  {
    ...AWS,
    id: "aws-vpc",
    title: "Introduction to Amazon Virtual Private Cloud (VPC)",
    issued: "2026-05-09",
    preview: "/certificates/aws-vpc.webp",
    previewSize: [654, 457],
    skills: ["Amazon VPC", "Réseau cloud"],
  },
  {
    ...AWS,
    id: "aws-devops",
    title: "Getting Started with DevOps on AWS",
    issued: "2026-05-08",
    preview: "/certificates/aws-devops.webp",
    previewSize: [1899, 1395],
    skills: ["DevOps", "CI/CD", "AWS"],
  },
  {
    ...AWS,
    id: "aws-lambda",
    title: "Introduction to AWS Lambda",
    issued: "2026-05-06",
    preview: "/certificates/aws-lambda.webp",
    previewSize: [655, 545],
    skills: ["AWS Lambda", "Serverless"],
  },
  {
    ...AWS,
    id: "aws-ec2",
    title: "Introduction to Amazon EC2",
    issued: "2026-05-05",
    preview: "/certificates/aws-ec2.webp",
    previewSize: [655, 457],
    skills: ["Amazon EC2", "Calcul cloud"],
  },
  {
    ...AWS,
    id: "aws-cloud-practitioner-practice",
    title: "Official Practice Question Set: AWS Certified Cloud Practitioner (CLF-C02)",
    kind: "Attestation d'entraînement",
    issued: null,
    preview: "/certificates/aws-cloud-practitioner-practice.webp",
    previewSize: [654, 545],
    skills: ["Cloud Practitioner", "Préparation CLF-C02"],
  },
  {
    ...AWS,
    id: "aws-job-roles",
    title: "Job Roles in the Cloud",
    issued: null,
    preview: "/certificates/aws-job-roles.webp",
    previewSize: [654, 507],
    skills: ["Métiers du cloud"],
  },
  {
    ...AWS,
    id: "aws-cloud-clinicians",
    title: "Introduction to the Cloud for Clinicians",
    issued: null,
    preview: "/certificates/aws-cloud-clinicians.webp",
    previewSize: [646, 507],
    skills: ["Cloud", "Santé"],
  },
  {
    id: "bootstrap-5",
    title: "Créez des sites web responsives avec Bootstrap 5",
    issuer: "OpenClassrooms",
    birthDateRedacted: true,
    holder: "Nathan Kenneth Tagne",
    issued: "2022-07-16",
    number: "1570021555",
    preview: "/certificates/bootstrap-5.webp",
    domain: "web",
    skills: ["Bootstrap 5", "Responsive design"],
  },
  {
    id: "git-github",
    title: "Gérez du code avec Git et GitHub",
    issuer: "OpenClassrooms",
    birthDateRedacted: true,
    holder: "Nathan Kenneth Tagne",
    issued: "2022-07-06",
    number: "2617429285",
    preview: "/certificates/git-github.webp",
    domain: "outils",
    skills: ["Git", "GitHub"],
  },
  {
    id: "html5-css3",
    title: "Apprenez à créer votre site web avec HTML5 et CSS3",
    issuer: "OpenClassrooms",
    birthDateRedacted: true,
    holder: "Nathan Kenneth Tagne",
    issued: "2022-06-21",
    number: "3178372349",
    preview: "/certificates/html5-css3.webp",
    domain: "web",
    skills: ["HTML5", "CSS3"],
  },
  {
    id: "environnement-front-end",
    title: "Mettez en place votre environnement front-end",
    issuer: "OpenClassrooms",
    birthDateRedacted: true,
    holder: "Nathan Kenneth Tagne",
    issued: "2022-05-26",
    number: "5893867909",
    preview: "/certificates/environnement-front-end.webp",
    domain: "outils",
    skills: ["Front-end", "Environnement de développement"],
  },
  {
    id: "ligne-de-commande",
    title: "Apprenez à utiliser la ligne de commande dans un terminal",
    issuer: "OpenClassrooms",
    birthDateRedacted: true,
    holder: "Nathan Kenneth Tagne",
    issued: "2022-05-26",
    number: "2022826366",
    preview: "/certificates/ligne-de-commande.webp",
    domain: "outils",
    skills: ["Ligne de commande", "Terminal"],
  },
];

export const MEMORY_CARDS = ["⚛️", "🧩", "🚀", "🎯", "🛠️", "☁️"];

export const QUIZ = [
  {
    question: "Quel framework backend est-ce que j'utilise le plus sur mes projets ?",
    options: ["Django", "NestJS", "Spring Boot"],
    answer: 1,
  },
  {
    question: "Avec quelle techno est développée l'application mobile MonPiol ?",
    options: ["Flutter", "Ionic", "Kotlin natif"],
    answer: 0,
  },
  {
    question: "Quel outil est-ce que j'utilise pour analyser la qualité du code ?",
    options: ["Jenkins", "Sentry", "SonarQube"],
    answer: 2,
  },
  {
    question: "Quel est mon niveau d'études actuel ?",
    options: ["Licence 3", "Master 1", "Master 2"],
    answer: 2,
  },
];

export const RESUME = {
  file: "/CV_Kenneth_Tagne_Nathan.pdf",
  updated: "Mis à jour en septembre 2026",
  summary:
    "Développeur full-stack en Master 2, spécialisé web, mobile et cloud — à la recherche d'un stage.",
  quickFacts: [
    { label: "Poste recherché", value: "Stage développeur full-stack" },
    { label: "Localisation", value: "Limoges, France" },
    { label: "Langues", value: "Français, Anglais" },
    { label: "Permis", value: "Permis B" },
  ],
};
