# Documentation technique — Portfolio

## 1. Stack

React 18 et Vite 6 pour le site. Le formulaire de contact s'appuie sur Web3Forms. En production, un serveur Node sans dépendance (`server/`) sert le build et la mesure d'audience « flow ».

## 2. Organisation

```text
public/                 CV, photos, icônes, captures de projets, site.webmanifest, robots.txt, sitemap.xml
scripts/                remote-start.sh : démarrage du serveur sur le VPS (appelé par le workflow)
server/
├── server.mjs          Serveur de production : fichiers statiques, repli SPA, API flow
├── flow.mjs            Validation, anonymisation et agrégation des événements
└── flow.test.mjs       Tests (npm test)
src/
├── App.jsx             Structure commune et choix de la page
├── main.jsx            Point d'entrée React
├── components/
│   ├── layout/         Navbar, Footer, StatusBanner, ThemePicker
│   ├── sections/       Hero, About, Academics, Experience, Skills, Projects, Games, Contact
│   └── widgets/        Avatar, CopyButton, Mascot, ResumeModal, ToastContainer, CertificationDialog,
│                       CertificationSeal, ProjectGallery, FlowDashboard
├── context/            ThemeContext et ToastContext
├── data/               Contenu du site
├── hooks/              useReveal (apparition des éléments au défilement)
├── lib/                Routeur, View Transitions, métadonnées par page, dialogues, traceur flow
├── pages/              Home, About (/a-propos) et Certifications
└── styles/             Styles globaux, composants et animations
```

## 3. Modifier le contenu

Les textes et données du profil se trouvent dans `src/data/placeholderContent.js`. Pour mettre à jour le CV ou une photo, remplacez les fichiers de `public/` en conservant leur nom, ou mettez à jour les références correspondantes.

`photo-kenneth.jpg` sert à l'avatar de l'accueil. `kenneth-tagne-nathan.jpg` (et sa version `.webp`) sert à la page À propos, aux aperçus de partage (Open Graph, Twitter), au JSON-LD et au sitemap. Les icônes du site (`favicon.ico`, `favicon-48.png`, `favicon-96.png`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`) sont tirées de cette même photo, recadrée sur le visage.

Pour ajouter un certificat, complétez `CERTIFICATIONS` dans le même fichier, avec un `domain` présent dans `CERTIFICATION_DOMAINS`. Les compteurs, les filtres et la frise se mettent à jour seuls. Si le document ne porte ni date ni numéro, mettez `issued` ou `number` à `null` : la carte rejoint alors le groupe « Autres » en fin de frise, et la ligne correspondante disparaît du détail. `kind` remplace le libellé « Certificat de réussite » (par exemple « Attestation de formation » pour AWS).

Pour le bouton « Vue », ajoutez dans `public/certificates/` une image recadrée sur le seul document, indiquez son chemin dans `preview` et ses dimensions dans `previewSize`. Les PDF OpenClassrooms affichent la date de naissance du titulaire : ne les placez pas dans `public/`, ne recopiez pas cette date, utilisez une image où cette ligne a été supprimée et ajoutez `birthDateRedacted: true`.

Pour un projet, `links.demo` et `links.code` sont facultatifs : un lien absent ou égal à `"#"` n'est pas affiché. Pour montrer des captures, placez-les en WebP dans `public/projects/<projet>/` et listez-les dans `images` avec `src`, `width`, `height`, `caption` et `frame` (`"desktop"` ou `"mobile"`). La première image sert de couverture à la carte, et toutes s'ouvrent dans la galerie.

## 4. Configuration

| Variable | Rôle |
|---|---|
| `VITE_WEB3FORMS_KEY` | Clé d'accès Web3Forms |

Les variables `VITE_*` sont incluses dans le code envoyé au navigateur : n'y placez aucun secret serveur.

Côté serveur (`server/server.mjs`) :

| Variable | Rôle | Défaut |
|---|---|---|
| `PORT` / `HOST` | Adresse d'écoute | `8080` / `0.0.0.0` |
| `SITE_DIR` | Dossier du build | `dist/` |
| `DATA_DIR` | Événements, sel du jour, code d'accès | `server/data/` |
| `FLOW_TOKEN` | Code d'accès au tableau de bord (sinon lu dans `DATA_DIR/flow-token`) | — |
| `SITE_HOST` | Domaine, pour ignorer les référents internes | `kennethtagne.site` |

## 5. Mesure d'audience « flow »

Le bouton « flow », presque invisible à côté de l'année dans le pied de page, ouvre le tableau de bord après saisie du code d'accès. Il affiche les visites, les visiteurs uniques, les pages vues, les clics, la durée moyenne et le défilement moyen, les pages vues par jour, ainsi que les classements des zones et des éléments les plus cliqués, des pages, des provenances et des appareils, sur 7, 30 ou 90 jours.

- **Collecte** (`src/lib/flow.js`) : une page vue à chaque changement de page, un clic par lien ou bouton (son texte et la section où il se trouve), puis la durée de visibilité et la profondeur de défilement en quittant la page. Le contenu des champs de formulaire n'est jamais lu. Ajoutez `data-flow="Libellé"` pour nommer un élément, `data-flow-zone="zone"` pour nommer une zone, `data-flow-ignore` pour l'exclure.
- **Vie privée** : ni cookie, ni adresse IP conservée. Un visiteur est un condensat de l'IP, du navigateur et d'un sel qui change chaque jour, donc impossible à suivre d'un jour à l'autre. Do Not Track et Global Privacy Control sont respectés, les robots ignorés, et les fichiers sont supprimés après 13 mois.
- **Vos propres visites** : à la première ouverture du tableau de bord, votre navigateur n'est plus compté. Une case permet de changer ce réglage.
- **Stockage** : un fichier NDJSON par jour dans `DATA_DIR/events/`.
- **API** : `POST /api/flow/event` (collecte, limitée par IP), `GET /api/flow/stats?days=N` (en-tête `Authorization: Bearer <code>`, 10 essais ratés au plus par quart d'heure), `GET /api/flow/health`.

Pour l'essayer en local : `npm run build`, puis `FLOW_TOKEN=un-code VITE_FLOW_DEV=true npm start`. Ouvrez http://localhost:8080. Le traceur ne s'active en développement que si `VITE_FLOW_DEV=true` est défini au moment du build.

## 6. Déploiement

Le workflow `.github/workflows/deploy.yml` se déclenche à chaque push sur `main`, ou manuellement.

1. Installation avec `npm ci`, puis tests (`npm test`).
2. Build de production.
3. Connexion SSH au serveur.
4. Synchronisation de `dist/` vers `/var/www/portfolio` et de `server/` vers `~/portfolio-server`, avec `rsync --delete`.
5. Écriture du code d'accès flow dans `~/portfolio-data/flow-token`, si le secret existe.
6. `scripts/remote-start.sh` lance `server.mjs` sous PM2 (processus `portfolio`), sur le port de l'ancien `pm2 serve`, mémorisé dans `~/portfolio-data/port`. Si le serveur ne répond pas, `pm2 serve` est remis en place et le déploiement échoue.

Secrets GitHub requis : `VITE_WEB3FORMS_KEY`, `VPS_SSH_KEY`, `VPS_HOST`, `VPS_USER`, et `FLOW_TOKEN` pour le tableau de bord.

Les événements de `~/portfolio-data` ne sont jamais touchés par un déploiement.

> Pour un changement qui ne touche que la documentation, ajoutez `[skip ci]` au message de commit afin d'éviter un déploiement inutile.

## 7. Référencement

`public/robots.txt` et `public/sitemap.xml` sont servis à la racine du site. Mettez-les à jour si le domaine change, et ajoutez-y chaque nouvelle page.

## 8. Pages et routage

| URL | Page |
|---|---|
| `/` | `src/pages/Home.jsx` |
| `/a-propos` | `src/pages/About.jsx` |
| `/certifications` | `src/pages/Certifications.jsx` |

Le routage tient dans `src/lib/router.jsx`, sans dépendance. Il fonctionne parce que le serveur renvoie `index.html` pour les URL inconnues.

Pour ajouter une page :

1. Créez le composant dans `src/pages/` et appelez `useReveal()` s'il utilise la classe `.reveal`.
2. Ajoutez la condition sur `pathname` dans `src/App.jsx`.
3. Déclarez le titre, la description et l'URL dans `src/lib/pageMeta.js`.
4. Utilisez `Link` pour les liens internes, et ajoutez la page à `NAV_LINKS` avec une propriété `href` si elle doit figurer dans le menu.
5. Ajoutez l'URL à `public/sitemap.xml`.
