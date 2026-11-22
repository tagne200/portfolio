const SITE_URL = "https://kennethtagne.site";

const PAGES = {
  "/certifications": {
    title: "Certifications — Kenneth Tagne Nathan",
    description:
      "Les certificats et attestations de formation de Kenneth Tagne Nathan : cloud AWS (EC2, Lambda, VPC, DevOps), intégration web (HTML5, CSS3, Bootstrap 5), Git et GitHub, ligne de commande.",
    url: `${SITE_URL}/certifications`,
  },
  "/a-propos": {
    title: "À propos — Kenneth Tagne Nathan",
    description:
      "Qui est Kenneth Tagne Nathan : développeur full-stack en Master 2 à Limoges, son parcours, ses qualités et ce qu'il recherche.",
    url: `${SITE_URL}/a-propos`,
  },
};

const FIELDS = {
  title: [
    ['meta[property="og:title"]', "content"],
    ['meta[name="twitter:title"]', "content"],
  ],
  description: [
    ['meta[name="description"]', "content"],
    ['meta[property="og:description"]', "content"],
    ['meta[name="twitter:description"]', "content"],
  ],
  url: [
    ['link[rel="canonical"]', "href"],
    ['meta[property="og:url"]', "content"],
  ],
};

// Données structurées propres à une page, en plus du JSON-LD `Person` d'index.html.
const STRUCTURED_DATA = {
  "/a-propos": {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url: `${SITE_URL}/a-propos`,
    name: "À propos — Kenneth Tagne Nathan",
    inLanguage: "fr-FR",
    mainEntity: {
      "@type": "Person",
      name: "Kenneth Tagne Nathan",
      url: `${SITE_URL}/`,
      jobTitle: "Développeur full-stack",
      image: {
        "@type": "ImageObject",
        url: `${SITE_URL}/kenneth-tagne-nathan.jpg`,
        width: 800,
        height: 800,
      },
    },
  },
};

function applyStructuredData(pathname) {
  document.getElementById("page-structured-data")?.remove();
  const data = STRUCTURED_DATA[pathname];
  if (!data) return;
  const script = document.createElement("script");
  script.type = "application/ld+json";
  script.id = "page-structured-data";
  script.textContent = JSON.stringify(data);
  document.head.append(script);
}

// Valeurs d'index.html, utilisées telles quelles pour la page d'accueil.
const homeTitle = document.title;
const homeValues = new Map();

export function applyPageMeta(pathname) {
  const page = PAGES[pathname];
  document.title = page?.title ?? homeTitle;
  applyStructuredData(pathname);

  Object.entries(FIELDS).forEach(([field, targets]) => {
    targets.forEach(([selector, attribute]) => {
      const element = document.head.querySelector(selector);
      if (!element) return;
      if (!homeValues.has(selector)) homeValues.set(selector, element.getAttribute(attribute));
      element.setAttribute(attribute, page ? page[field] : homeValues.get(selector));
    });
  });
}
