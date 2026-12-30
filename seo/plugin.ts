/**
 * Build-time SEO + LLM optimization for the KG Realty Group SPA.
 *
 * The site is client-rendered, so crawlers that don't run JavaScript (most AI/LLM bots,
 * social link unfurlers) would otherwise see an empty <div id="root">. This plugin:
 *  - injects title/description/canonical/Open Graph/Twitter tags and JSON-LD into <head>
 *  - injects a crawlable HTML summary of the business inside #root (React replaces it on mount)
 *  - emits one prerendered HTML file per policy route with its own head tags and full page text
 *  - emits robots.txt, sitemap.xml, llms.txt and site.webmanifest
 *
 * Everything is generated from src/data so it can't drift from what the UI shows.
 * SITE_URL must be the host that serves the pages, not one that redirects to it (Netlify's
 * primary domain is www). Override it with the SITE_URL environment variable.
 */
import { execFileSync } from 'node:child_process';
import { createElement, type ComponentType } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import type { Plugin } from 'vite';
import {
  BUSINESS_DATA,
  BUYER_SPECIALTIES,
  LISTING_SPECIALTIES,
  TESTIMONIALS,
} from '../src/data/realtyData';
import { TEAM_PROFILES } from '../src/data/team';
import { AccessibilityStatement } from '../src/pages/AccessibilityStatement';
import { DoNotSell } from '../src/pages/DoNotSell';
import { PrivacyPolicy } from '../src/pages/PrivacyPolicy';
import { TermsOfService } from '../src/pages/TermsOfService';

const SITE_URL = (process.env.SITE_URL || 'https://www.kgrealtygroup.com').replace(/\/+$/, '');
const SITE_NAME = 'KG Realty Group';
const OG_IMAGE = `${SITE_URL}/og-image.jpg`;
const LOGO = `${SITE_URL}/kg-logo.png`;
const LEAD_ZILLOW_URL = 'https://www.zillow.com/profile/kevin2707';

const { contact, lead, performance_stats: stats, rating } = BUSINESS_DATA;
const ADDRESS_LINE = `${contact.address.street}, ${contact.address.city}, ${contact.address.state} ${contact.address.zip}`;
const PHONE_E164 = `+1${contact.phone.replace(/\D/g, '')}`;
const DRE_NUMBER = '01928491';

interface RouteMeta {
  path: string;
  file: string;
  title: string;
  description: string;
  heading: string;
  /** Files whose last commit date is this page's last-modified date. */
  sources: string[];
}

interface PolicyRoute extends RouteMeta {
  page: ComponentType;
}

const HOME: RouteMeta = {
  path: '/',
  file: 'index.html',
  title: 'KG Realty Group | Chino Hills Real Estate Agents | eXp Realty',
  description: `Chino Hills real estate team led by ${lead} at eXp Realty. ${Math.floor(stats.total_sales / 100) * 100}+ homes sold, ${rating.overall.toFixed(1)}★ from ${rating.total_reviews} reviews. Buy, sell or invest. Se habla español.`,
  heading: 'Your Chino Hills Real Estate Expert',
  sources: ['index.html', 'seo', 'src/App.tsx', 'src/components', 'src/data'],
};

const POLICY_ROUTES: PolicyRoute[] = [
  {
    path: '/privacy-policy',
    file: 'privacy-policy.html',
    title: 'California Privacy Rights Policy | KG Realty Group',
    description: 'How KG Realty Group collects, uses and protects personal information, and your rights under California privacy law (CCPA/CPRA).',
    heading: 'California Privacy Rights Policy',
    sources: ['src/pages/PrivacyPolicy.tsx'],
    page: PrivacyPolicy,
  },
  {
    path: '/do-not-sell',
    file: 'do-not-sell.html',
    title: 'Do Not Sell or Share My Personal Information | KG Realty Group',
    description: 'Opt out of the sale or sharing of your personal information with KG Realty Group under the California Consumer Privacy Act.',
    heading: 'Do Not Sell or Share My Personal Information',
    sources: ['src/pages/DoNotSell.tsx'],
    page: DoNotSell,
  },
  {
    path: '/terms',
    file: 'terms.html',
    title: 'Terms of Service | KG Realty Group',
    description: 'Terms of service for using the KG Realty Group website, including listing data, MLS disclaimers and contact forms.',
    heading: 'Terms of Service',
    sources: ['src/pages/TermsOfService.tsx'],
    page: TermsOfService,
  },
  {
    path: '/accessibility',
    file: 'accessibility.html',
    title: 'Accessibility Statement | KG Realty Group',
    description: 'KG Realty Group is committed to an accessible website for everyone. Learn about our accessibility efforts and how to request assistance.',
    heading: 'Accessibility Statement',
    sources: ['src/pages/AccessibilityStatement.tsx'],
    page: AccessibilityStatement,
  },
];

const ALL_ROUTES = [HOME, ...POLICY_ROUTES];

const esc = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const urlFor = (path: string) => (path === '/' ? `${SITE_URL}/` : `${SITE_URL}${path}`);

const slug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

/**
 * Date of the last commit that touched a page's sources. Search engines only trust lastmod when it
 * reflects real changes, so return undefined (and omit the tag) when git history isn't available.
 */
function lastModified(route: RouteMeta): string | undefined {
  const git = (...args: string[]) =>
    execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  try {
    if (git('rev-parse', '--is-shallow-repository') !== 'false') return undefined;
    return git('log', '-1', '--format=%cs', '--', ...route.sources) || undefined;
  } catch {
    return undefined;
  }
}

/* ---------------------------------------------------------------- JSON-LD */

function areaServed() {
  return BUSINESS_DATA.service_areas.map((area) =>
    /county/i.test(area)
      ? { '@type': 'AdministrativeArea', name: area }
      : { '@type': 'City', name: area },
  );
}

function openingHours() {
  const days = Object.entries(BUSINESS_DATA.hours).filter(([, hours]) => !/closed/i.test(hours));
  const to24 = (time: string) => {
    const [, h, m, ap] = time.trim().match(/(\d+):(\d+)\s*(AM|PM)/i) || [];
    let hour = Number(h) % 12;
    if (/pm/i.test(ap)) hour += 12;
    return `${String(hour).padStart(2, '0')}:${m}`;
  };
  return days.map(([day, hours]) => {
    const [opens, closes] = hours.split('-');
    return {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: `https://schema.org/${day}`,
      opens: to24(opens),
      closes: to24(closes),
    };
  });
}

const POSTAL_ADDRESS = {
  '@type': 'PostalAddress',
  streetAddress: contact.address.street,
  addressLocality: contact.address.city,
  addressRegion: contact.address.state,
  postalCode: contact.address.zip,
  addressCountry: 'US',
};

function structuredData(route: RouteMeta) {
  const orgId = `${SITE_URL}/#organization`;
  const leadId = `${SITE_URL}/#${slug(lead)}`;
  const pageUrl = urlFor(route.path);
  const modified = lastModified(route);

  const graph: Record<string, unknown>[] = [
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      url: `${SITE_URL}/`,
      name: SITE_NAME,
      inLanguage: 'en-US',
      publisher: { '@id': orgId },
    },
    {
      '@type': 'WebPage',
      '@id': `${pageUrl}#webpage`,
      url: pageUrl,
      name: route.title,
      description: route.description,
      inLanguage: 'en-US',
      isPartOf: { '@id': `${SITE_URL}/#website` },
      about: { '@id': orgId },
      primaryImageOfPage: { '@type': 'ImageObject', url: OG_IMAGE },
      ...(modified && { dateModified: modified }),
      ...(route.path !== '/' && {
        breadcrumb: {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
            { '@type': 'ListItem', position: 2, name: route.heading, item: pageUrl },
          ],
        },
      }),
    },
  ];

  if (route.path === '/') {
    graph.push(
      {
        '@type': 'RealEstateAgent',
        '@id': orgId,
        name: SITE_NAME,
        alternateName: 'KG Realty Group at eXp Realty',
        description: `${SITE_NAME} is a real estate team at eXp Realty led by ${lead}, representing buyers, sellers and investors in Chino Hills, Orange County, the Inland Empire and Southern California.`,
        url: `${SITE_URL}/`,
        logo: LOGO,
        image: [OG_IMAGE, `${SITE_URL}/kevin_gonzalez.jpg`],
        telephone: PHONE_E164,
        email: contact.email,
        address: POSTAL_ADDRESS,
        areaServed: areaServed(),
        openingHoursSpecification: openingHours(),
        knowsLanguage: BUSINESS_DATA.languages_spoken,
        knowsAbout: [...new Set([...BUSINESS_DATA.specialties, ...LISTING_SPECIALTIES, ...BUYER_SPECIALTIES])],
        parentOrganization: { '@type': 'RealEstateAgent', name: 'eXp Realty', url: 'https://www.exprealty.com/' },
        employee: [{ '@id': leadId }, ...TEAM_PROFILES.map((p) => ({ '@id': `${SITE_URL}/#${p.id}` }))],
        identifier: { '@type': 'PropertyValue', propertyID: 'California DRE', value: DRE_NUMBER },
        contactPoint: {
          '@type': 'ContactPoint',
          contactType: 'sales',
          telephone: PHONE_E164,
          email: contact.email,
          areaServed: 'US-CA',
          availableLanguage: BUSINESS_DATA.languages_spoken,
        },
      },
      {
        '@type': 'Person',
        '@id': leadId,
        name: lead,
        jobTitle: 'Team Leader',
        image: `${SITE_URL}/kevin_gonzalez.jpg`,
        telephone: PHONE_E164,
        email: contact.email,
        worksFor: { '@id': orgId },
        knowsLanguage: BUSINESS_DATA.languages_spoken,
        knowsAbout: BUSINESS_DATA.specialties,
        url: `${SITE_URL}/#team`,
        sameAs: [LEAD_ZILLOW_URL],
      },
      ...TEAM_PROFILES.map((p) => ({
        '@type': 'Person',
        '@id': `${SITE_URL}/#${p.id}`,
        name: p.name,
        jobTitle: p.role,
        ...(p.image && { image: p.image.startsWith('http') ? p.image : `${SITE_URL}${p.image}` }),
        description: p.bio.join(' '),
        identifier: { '@type': 'PropertyValue', propertyID: 'California DRE', value: p.dreNumber },
        worksFor: { '@id': orgId },
        sameAs: [p.zillowUrl],
      })),
    );
  } else {
    // The full profile lives on the home page; name it here so the @id references resolve.
    graph.push({ '@type': 'RealEstateAgent', '@id': orgId, name: SITE_NAME, url: `${SITE_URL}/`, logo: LOGO, telephone: PHONE_E164, address: POSTAL_ADDRESS });
  }

  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c');
}

/* ------------------------------------------------------------- <head> tags */

function headTags(route: RouteMeta) {
  const url = urlFor(route.path);
  return [
    `<title>${esc(route.title)}</title>`,
    `<meta name="description" content="${esc(route.description)}" />`,
    `<link rel="canonical" href="${url}" />`,
    `<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />`,
    `<meta name="author" content="${esc(SITE_NAME)}" />`,
    `<meta name="theme-color" content="#111111" />`,
    `<meta name="geo.region" content="US-CA" />`,
    `<meta name="geo.placename" content="${esc(contact.address.city)}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${esc(SITE_NAME)}" />`,
    `<meta property="og:locale" content="en_US" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:title" content="${esc(route.title)}" />`,
    `<meta property="og:description" content="${esc(route.description)}" />`,
    `<meta property="og:image" content="${OG_IMAGE}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="Modern Southern California home at dusk - KG Realty Group" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(route.title)}" />`,
    `<meta name="twitter:description" content="${esc(route.description)}" />`,
    `<meta name="twitter:image" content="${OG_IMAGE}" />`,
    ...(route.path === '/'
      ? [`<link rel="alternate" type="text/plain" title="LLM-friendly summary" href="${SITE_URL}/llms.txt" />`]
      : []),
    `<script type="application/ld+json">${structuredData(route)}</script>`,
  ]
    .map((tag) => `    ${tag}`)
    .join('\n');
}

/* --------------------------------------------- crawlable fallback content */

const list = (items: string[]) => `<ul>${items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>`;

const APPOINTMENTS = 'Appointments and private property showings are available 7 days a week upon request.';

function contactBlock() {
  const hours = Object.entries(BUSINESS_DATA.hours)
    .map(([day, h]) => `<li>${esc(day)}: ${esc(h)}</li>`)
    .join('');
  return `<section><h2>Contact KG Realty Group</h2>
<address>${esc(SITE_NAME)} at eXp Realty<br>${esc(ADDRESS_LINE)}<br>Phone: <a href="tel:${PHONE_E164}">${esc(contact.phone)}</a><br>Email: <a href="mailto:${esc(contact.email)}">${esc(contact.email)}</a></address>
<h3>Office hours</h3><ul>${hours}</ul><p>${APPOINTMENTS}</p>
<p>California DRE #${DRE_NUMBER}. Equal Housing Opportunity.</p></section>`;
}

function homeFallback() {
  const team = TEAM_PROFILES.map(
    (p) => `<li><h3>${esc(p.name)}</h3><p>${esc(p.role)}, California DRE #${esc(p.dreNumber)}. <a href="${esc(p.zillowUrl)}">Zillow profile</a></p>${p.bio.map((b) => `<p>${esc(b)}</p>`).join('')}</li>`,
  ).join('');
  const reviews = TESTIMONIALS.map(
    (t) => `<blockquote><p>${esc(t.featuredQuote || t.quote)}</p><footer>${esc(t.author)}, ${esc(t.type)}, ${esc(t.location)}, ${esc(t.date)} - ${t.rating}/5</footer></blockquote>`,
  ).join('');

  return `<div class="seo-fallback">
<header><a href="/"><img src="/kg-logo.png" alt="KG Realty Group logo" width="1650" height="480"></a>
<nav aria-label="Primary"><a href="#featured-listings">Listings</a> <a href="#home-value">Home valuation</a> <a href="#testimonials">Reviews</a> <a href="#team">Team</a> <a href="#contact">Contact</a></nav></header>
<main>
<h1>${esc(HOME.heading)}</h1>
<p>${esc(SITE_NAME)} is a Southern California real estate team brokered by eXp Realty and led by ${esc(lead)}, who has ${BUSINESS_DATA.experience_years} years of experience. With ${stats.total_sales}+ homes sold and a ${rating.overall.toFixed(1)}-star rating from ${rating.total_reviews} reviews, the team helps buyers, sellers and investors in Chino Hills, Corona, Yorba Linda, Diamond Bar, Orange County and the Inland Empire. Services are available in ${esc(BUSINESS_DATA.languages_spoken.join(' and '))}.</p>
<section><h2>At a glance</h2><ul>
<li>Total homes sold: ${stats.total_sales}+</li>
<li>Average sale price: ${esc(stats.average_price)} (range ${esc(stats.price_range)})</li>
<li>${esc(lead)}'s experience: ${BUSINESS_DATA.experience_years} years</li>
<li>Client rating: ${rating.overall.toFixed(1)} out of 5 from ${rating.total_reviews} Zillow reviews</li>
</ul></section>
<section><h2>Seller services - listing specialist</h2>${list(LISTING_SPECIALTIES)}</section>
<section><h2>Buyer services - buyer's agent</h2>${list(BUYER_SPECIALTIES)}</section>
<section><h2>Free home valuation</h2><p>Request a free, no-obligation home value estimate from ${esc(lead)} for any property in the service area.</p></section>
<section><h2>Areas served</h2>${list(BUSINESS_DATA.service_areas)}</section>
<section><h2>Meet ${esc(lead)} and the team</h2><p>${esc(lead)} is the team leader of ${esc(SITE_NAME)}. ${esc(BUSINESS_DATA.about)}</p><ul>${team}</ul></section>
<section><h2>What clients say on Zillow</h2>${reviews}</section>
${contactBlock()}
</main>
${footerLinks()}
</div>`;
}

function footerLinks() {
  return `<footer><nav aria-label="Legal">${POLICY_ROUTES.map((r) => `<a href="${r.path}">${esc(r.heading)}</a>`).join(' ')}</nav></footer>`;
}

function policyFallback(route: PolicyRoute) {
  return `<div class="seo-fallback"><header><a href="/">${esc(SITE_NAME)} home</a></header>
${renderToStaticMarkup(createElement(route.page))}${footerLinks()}</div>`;
}

// Bots read the fallback straight from the HTML. Browsers keep it visually hidden (React replaces it
// within milliseconds, so this avoids a flash of unstyled text) unless JavaScript is disabled.
const FALLBACK_STYLE = `<style>.seo-fallback{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}</style>
    <noscript><style>.seo-fallback{position:static;width:auto;height:auto;overflow:visible;clip-path:none;white-space:normal;max-width:60rem;margin:0 auto;padding:2rem 1.25rem;font-family:system-ui,sans-serif;line-height:1.6}.seo-fallback img{max-width:12rem;height:auto}</style></noscript>`;

/* ------------------------------------------------------- text artifacts */

function robotsTxt() {
  const aiBots = [
    'GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User',
    'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'Applebot-Extended', 'Bingbot', 'CCBot',
  ];
  return `# KG Realty Group - all crawlers, including AI assistants and answer engines, are welcome.
User-agent: *
Allow: /

${aiBots.map((bot) => `User-agent: ${bot}\nAllow: /`).join('\n\n')}

Sitemap: ${SITE_URL}/sitemap.xml
`;
}

// Google ignores changefreq and priority, so only loc, lastmod and images are listed.
function sitemapXml() {
  const homeImages = [
    '/chino-hills-home-exterior.jpg',
    '/kevin_gonzalez.jpg',
    ...TEAM_PROFILES.flatMap((p) => (p.image?.startsWith('/') ? [p.image] : [])),
  ];
  const urls = ALL_ROUTES.map((route) => {
    const modified = lastModified(route);
    return [
      '  <url>',
      `    <loc>${urlFor(route.path)}</loc>`,
      ...(modified ? [`    <lastmod>${modified}</lastmod>`] : []),
      ...(route.path === '/'
        ? homeImages.map((src) => `    <image:image><image:loc>${SITE_URL}${src}</image:loc></image:image>`)
        : []),
      '  </url>',
    ].join('\n');
  }).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urls}
</urlset>
`;
}

function llmsTxt() {
  const hours = Object.entries(BUSINESS_DATA.hours).map(([d, h]) => `- ${d}: ${h}`).join('\n');
  return `# ${SITE_NAME}

> ${SITE_NAME} is a Southern California real estate team brokered by eXp Realty and led by ${lead}, based in ${contact.address.city}, California. The team represents home buyers, sellers and investors across Chino Hills, the Inland Empire, Orange County and Los Angeles County, in English and Spanish.

## Key facts

- Team leader: [${lead}](${LEAD_ZILLOW_URL})
- Brokerage: eXp Realty
- California DRE: #${DRE_NUMBER}
- ${lead}'s experience: ${BUSINESS_DATA.experience_years} years
- Homes sold: ${stats.total_sales}+ (average sale price ${stats.average_price}; range ${stats.price_range})
- Rating: ${rating.overall.toFixed(1)}/5 from ${rating.total_reviews} Zillow reviews
- Languages: ${BUSINESS_DATA.languages_spoken.join(', ')}
- Office: ${ADDRESS_LINE}
- Phone: ${contact.phone}
- Email: ${contact.email}
- Website: ${SITE_URL}/

## Office hours

${hours}

${APPOINTMENTS}

## Services for sellers (listing specialist)

${LISTING_SPECIALTIES.map((s) => `- ${s}`).join('\n')}
- Free home valuation

## Services for buyers (buyer's agent)

${BUYER_SPECIALTIES.map((s) => `- ${s}`).join('\n')}
- Mortgage pre-approval referrals through EquitySmart Home Loans

## Areas served

${BUSINESS_DATA.service_areas.map((a) => `- ${a}`).join('\n')}

## Team

- [${lead}](${LEAD_ZILLOW_URL}) - Team Leader
${TEAM_PROFILES.map((p) => `- [${p.name}](${p.zillowUrl}) - ${p.role}, California DRE #${p.dreNumber}`).join('\n')}

## Client reviews (Zillow)

${TESTIMONIALS.map((t) => `- "${t.featuredQuote || t.quote}" - ${t.author}, ${t.location}, ${t.date}`).join('\n')}

## Pages

- [Home](${SITE_URL}/): listings, home valuation, reviews, team and contact form
${POLICY_ROUTES.map((r) => `- [${r.heading}](${urlFor(r.path)}): ${r.description}`).join('\n')}

## Contact

Call or text ${contact.phone}, email ${contact.email}, or use the contact form at ${SITE_URL}/#contact.
`;
}

function webManifest() {
  return JSON.stringify(
    {
      name: SITE_NAME,
      short_name: 'KG Realty',
      description: HOME.description,
      start_url: '/',
      display: 'standalone',
      background_color: '#ffffff',
      theme_color: '#111111',
      icons: [
        { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
        { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
      ],
    },
    null,
    2,
  );
}

/* ------------------------------------------------------------------ plugin */

const HEAD_MARK = /<!--\s*seo:head\s*-->[\s\S]*?<!--\s*\/seo:head\s*-->|<!--\s*seo:head\s*-->/;
const BODY_MARK = /<!--\s*seo:body\s*-->[\s\S]*?<!--\s*\/seo:body\s*-->|<!--\s*seo:body\s*-->/;

function render(html: string, route: RouteMeta | PolicyRoute) {
  const body = 'page' in route ? policyFallback(route) : homeFallback();
  return html
    .replace(HEAD_MARK, () => `<!-- seo:head -->\n${headTags(route)}\n    ${FALLBACK_STYLE}\n    <!-- /seo:head -->`)
    .replace(BODY_MARK, () => `<!-- seo:body -->${body}<!-- /seo:body -->`);
}

export function seoPlugin(): Plugin {
  return {
    name: 'kg-seo',
    transformIndexHtml: {
      order: 'pre',
      handler(html, ctx) {
        const path = (ctx.originalUrl || '/').split(/[?#]/)[0].replace(/\.html$/, '').replace(/\/+$/, '') || '/';
        const route = POLICY_ROUTES.find((r) => r.path === path) ?? HOME;
        return render(html, route);
      },
    },
    generateBundle: {
      order: 'post',
      handler(_options, bundle) {
        const index = bundle['index.html'];
        if (index && index.type === 'asset') {
          const html = String(index.source);
          for (const route of POLICY_ROUTES) {
            this.emitFile({ type: 'asset', fileName: route.file, source: render(html, route) });
          }
        }
        this.emitFile({ type: 'asset', fileName: 'robots.txt', source: robotsTxt() });
        this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemapXml() });
        this.emitFile({ type: 'asset', fileName: 'llms.txt', source: llmsTxt() });
        this.emitFile({ type: 'asset', fileName: 'site.webmanifest', source: webManifest() });
      },
    },
    configureServer(server) {
      // Serve the generated text files in dev too.
      const files: Record<string, [string, () => string]> = {
        '/robots.txt': ['text/plain', robotsTxt],
        '/sitemap.xml': ['application/xml', sitemapXml],
        '/llms.txt': ['text/markdown', llmsTxt],
        '/site.webmanifest': ['application/manifest+json', webManifest],
      };
      server.middlewares.use((req, res, next) => {
        const file = files[(req.url || '').split('?')[0]];
        if (!file) return next();
        res.setHeader('Content-Type', `${file[0]}; charset=utf-8`);
        res.end(file[1]());
      });
    },
  };
}
