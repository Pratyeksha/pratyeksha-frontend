// Structured data (JSON-LD) for search engines and AI answer engines. Everything stated here is also visible on the page: that is the rule that
// keeps rich results valid. Absolute URLs need the site address (VITE_SITE_URL); without it, URL fields are left out instead of guessing a host.
import { BRAND, MODULES, STEPS, PAGES } from './content.js';

export function buildGraph({ base, key, url, faqs = null, crumbs = [], howTo = false, moduleList = false }) {
  const abs = (p) => (base ? `${base}${p}` : undefined);
  const id = (frag) => (base ? `${base}/#${frag}` : `#${frag}`);
  const page = PAGES[key];
  const orgId = id('organization'), siteId = id('website'), appId = id('software');
  const strip = (o) => JSON.parse(JSON.stringify(o)); // drops undefined
  const org = {
    '@type': 'Organization', '@id': orgId, name: BRAND.name, alternateName: 'Pratyeksha Restaurant & Caf\u00e9 System', slogan: BRAND.tagline,
    url: abs('/landing'), logo: abs('/pratyeksha-logo.png'), email: BRAND.email, sameAs: [BRAND.instagram],
    address: { '@type': 'PostalAddress', addressLocality: BRAND.city, addressRegion: BRAND.region, addressCountry: BRAND.country },
    areaServed: { '@type': 'Country', name: 'India' },
    contactPoint: [{ '@type': 'ContactPoint', contactType: 'sales', telephone: BRAND.phones[0].tel, email: BRAND.email, areaServed: 'IN', availableLanguage: ['English', 'Marathi', 'Hindi'] }],
  };
  const website = { '@type': 'WebSite', '@id': siteId, url: abs('/landing'), name: BRAND.name, description: PAGES.home.description, inLanguage: 'en-IN', publisher: { '@id': orgId } };
  const app = {
    '@type': 'SoftwareApplication', '@id': appId, name: BRAND.name, applicationCategory: 'BusinessApplication', applicationSubCategory: 'Restaurant and caf\u00e9 management software',
    operatingSystem: 'Any (web browser)', browserRequirements: 'Requires a modern web browser. Guests need no app.',
    description: 'A restaurant and caf\u00e9 management system with QR table ordering, a kitchen display, GST billing, inventory, staff management and guest marketing in one live system.',
    featureList: MODULES.flatMap((m) => m.groups.flatMap(([, items]) => items.map(([n]) => n))).slice(0, 40),
    audience: { '@type': 'BusinessAudience', audienceType: 'Restaurant and caf\u00e9 owners and managers in India' },
    inLanguage: ['en', 'mr'], provider: { '@id': orgId }, url: abs('/landing'),
  };
  const kind = key === 'about' ? 'AboutPage' : key === 'demo' ? 'ContactPage' : key === 'features' ? 'CollectionPage' : 'WebPage';
  const webpage = {
    '@type': kind, '@id': base ? `${url}#webpage` : '#webpage', url, name: page.title, description: page.description, inLanguage: 'en-IN',
    isPartOf: { '@id': siteId }, about: { '@id': appId }, publisher: { '@id': orgId }, dateModified: BRAND.updated,
    primaryImageOfPage: base ? { '@type': 'ImageObject', url: `${base}/og-image.png`, width: 1200, height: 630 } : undefined,
    speakable: { '@type': 'SpeakableSpecification', cssSelector: ['[data-speakable]'] },
    breadcrumb: crumbs.length ? { '@id': base ? `${url}#breadcrumb` : '#breadcrumb' } : undefined,
  };
  const graph = [org, website, app, webpage];
  if (crumbs.length) {
    graph.push({ '@type': 'BreadcrumbList', '@id': base ? `${url}#breadcrumb` : '#breadcrumb', itemListElement: crumbs.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: abs(path) })) });
  }
  const qa = faqs || [];
  if (qa.length) {
    graph.push({ '@type': 'FAQPage', '@id': base ? `${url}#faq` : '#faq', mainEntity: qa.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });
  }
  if (howTo) {
    graph.push({
      '@type': 'HowTo', '@id': base ? `${url}#howto` : '#howto', name: 'How to set up Pratyeksha in your restaurant or caf\u00e9',
      description: 'The steps from booking a demo to your first live day.', totalTime: 'P7D',
      step: STEPS.map(([name, text], i) => ({ '@type': 'HowToStep', position: i + 1, name, text, url: abs(`/landing#start`) })),
    });
  }
  if (moduleList) {
    graph.push({
      '@type': 'ItemList', '@id': base ? `${url}#modules` : '#modules', name: 'The five Pratyeksha modules',
      itemListElement: MODULES.map((m, i) => ({ '@type': 'ListItem', position: i + 1, name: m.name, description: m.promise, url: abs(`/landing/features#${m.id}`) })),
    });
  }
  return { '@context': 'https://schema.org', '@graph': graph.map(strip) };
}

export const jsonLd = (graph) => `<script type="application/ld+json">${JSON.stringify(graph).replace(/</g, '\\u003c')}</script>`;
