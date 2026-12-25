#!/usr/bin/env node
/**
 * Standalone zero-dependency builder for host-root GitHub Pages hub:
 * https://xicheng02310-wq.github.io/
 *
 * Emits into ./dist:
 *   - index.html  (Open Engineering Standards Directory + valid anti-PBN JSON-LD)
 *   - robots.txt  (RFC 9309 host-root allowlist for 16 AI & search crawlers + all sitemaps)
 *   - llms.txt    (Host-root llmstxt.org directory linking active subpath hubs & APIs)
 *   - sitemap.xml (Host-root & active hub entry URLs)
 *   - .nojekyll   (Bypass Jekyll processing)
 *   - 404.html    (Clean noindex, follow fallback)
 *
 * Pure Node.js >=18 built-ins only; runs identically locally or inside GitHub Actions.
 */

import { mkdir, rm, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const CONFIG_PATH = path.join(__dirname, 'root-config.json');
const DIST_DIR = path.join(__dirname, 'dist');

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeXml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function safeJsonForHtmlScript(obj) {
  return JSON.stringify(obj, null, 2)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026');
}

const INLINE_CSS = `:root{--bg:#f7f8fa;--surface:#fff;--subtle:#f0f3f7;--ink:#0f1c2e;--ink2:#2e3d52;--muted:#516072;--border:#cfd9e4;--accent:#0f4c81;--teal:#0d6969;--teal-bg:#ebf6f6;--teal-bd:#aedbdb;--sans:system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;--mono:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}
*{box-sizing:border-box}body{margin:0;font-family:var(--sans);color:var(--ink);background:var(--bg);line-height:1.6}
a{color:var(--accent);text-decoration:underline;text-underline-offset:2px}
.wrap{max-width:1080px;margin:0 auto;padding:0 1.25rem}
header.top{background:var(--surface);border-bottom:1px solid var(--border);padding:1.25rem 0}
.top-row{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:1rem}
.brand{font-weight:700;font-size:1.05rem;color:var(--ink);text-decoration:none}
.pill{display:inline-flex;align-items:center;gap:.35rem;font-family:var(--mono);font-size:.78rem;font-weight:600;color:var(--teal);background:var(--teal-bg);border:1px solid var(--teal-bd);padding:.3rem .65rem;border-radius:3px;text-decoration:none}
.hero{background:var(--surface);border-bottom:1px solid var(--border);padding:2rem 0}
.kicker{font-family:var(--mono);font-size:.76rem;font-weight:700;text-transform:uppercase;letter-spacing:.06em;color:var(--accent);margin:0 0 .5rem}
h1{font-size:clamp(1.6rem,2.5vw,2.15rem);line-height:1.25;margin:0 0 .75rem}
h2{font-size:1.25rem;margin:0 0 1rem;padding-bottom:.45rem;border-bottom:1px solid var(--border)}
h3{font-size:1.05rem;margin:0 0 .45rem}
.lead{max-width:74ch;color:var(--ink2);margin:0 0 1rem}
.section{padding:2rem 0}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(290px,1fr));gap:1rem}
.card{background:var(--surface);border:1px solid var(--border);border-radius:4px;padding:1.25rem}
.badge{display:inline-block;font-family:var(--mono);font-size:.72rem;font-weight:700;padding:.15rem .45rem;border-radius:2px;background:var(--subtle);color:var(--ink2);margin-bottom:.5rem}
.badge-live{background:#f0fdf4;color:#14532d;border:1px solid #b4e2c2}
.links{display:flex;flex-wrap:wrap;gap:.5rem;margin-top:.85rem}
.btn{display:inline-block;padding:.45rem .8rem;font-size:.84rem;font-weight:600;border-radius:3px;border:1px solid var(--border);background:var(--surface);color:var(--ink);text-decoration:none}
.btn-primary{background:var(--accent);border-color:var(--accent);color:#fff}
.meta{font-family:var(--mono);font-size:.8rem;color:var(--muted)}
ul.clean{margin:.5rem 0 0;padding-left:1.2rem;color:var(--ink2)}
footer{background:#101b2b;color:#cdd8e5;border-top:3px solid var(--accent);padding:2rem 0;margin-top:2rem;font-size:.85rem}
footer a{color:#dbe8f8;text-decoration:none}footer a:hover{text-decoration:underline}
.foot-divs{list-style:none;padding:0;margin:.5rem 0 0;display:flex;flex-wrap:wrap;gap:.5rem 1.25rem}`;

function buildJsonLd(cfg, is404 = false) {
  const origin = cfg.origin.replace(/\/+$/, '');
  const orgId = `${origin}/#organization`;
  const websiteId = `${origin}/#website`;
  const hq = cfg.company.headquarters;

  const postalAddress = {
    '@type': 'PostalAddress',
    streetAddress: hq.streetAddress,
    addressLocality: hq.addressLocality,
    addressRegion: hq.addressRegion,
    postalCode: hq.postalCode,
    addressCountry: hq.addressCountry,
  };

  // STRICT ANTI-PBN RULE: Organization.url points to flagship main site (https://plastic-xc.com);
  // Organization.sameAs ONLY references this host-root GitHub repo (zero sibling-domain PBN welding).
  const orgNode = {
    '@type': 'Organization',
    '@id': orgId,
    name: cfg.company.legalName,
    legalName: cfg.company.fullLegalName,
    foundingDate: cfg.company.founded,
    url: cfg.company.flagshipUrl || 'https://plastic-xc.com',
    email: cfg.company.email,
    telephone: cfg.company.telephone,
    address: postalAddress,
    contactPoint: [
      {
        '@type': 'ContactPoint',
        contactType: 'technical support',
        email: cfg.company.email,
        telephone: cfg.company.telephone,
        url: cfg.company.flagshipRfqUrl || 'https://plastic-xc.com/contact-us/',
        availableLanguage: ['English'],
      },
    ],
    location: [
      ...cfg.company.majorChinaBases.map((b) => ({
        '@type': 'Place',
        name: `${b.city}, ${b.province}, China Production Base`,
        address: {
          '@type': 'PostalAddress',
          addressLocality: b.city,
          addressRegion: b.province,
          addressCountry: b.country || 'CN',
        },
      })),
      ...cfg.company.overseasBranches.map((ob) => ({
        '@type': 'Place',
        name: ob.name,
        address: {
          '@type': 'PostalAddress',
          streetAddress: ob.address,
          addressLocality: ob.city,
          addressRegion: ob.province,
          addressCountry: ob.country || 'VN',
        },
      })),
    ],
    sameAs: [cfg.repoUrl],
  };

  const websiteNode = {
    '@type': 'WebSite',
    '@id': websiteId,
    url: `${origin}/`,
    name: cfg.site.name,
    description: cfg.site.description,
    inLanguage: 'en',
    license: cfg.site.licenseUrl,
    publisher: { '@id': orgId },
  };

  const pageNode = is404
    ? {
        '@type': 'WebPage',
        '@id': `${origin}/404.html#webpage`,
        url: `${origin}/404.html`,
        name: `404 Not Found | ${cfg.site.shortName}`,
        isPartOf: { '@id': websiteId },
      }
    : {
        '@type': 'CollectionPage',
        '@id': `${origin}/#webpage`,
        url: `${origin}/`,
        name: cfg.site.name,
        description: cfg.site.description,
        dateModified: cfg.lastUpdated,
        isPartOf: { '@id': websiteId },
        hasPart: cfg.activeHubs.map((h) => ({
          '@type': 'WebSite',
          name: h.name,
          url: h.url,
        })),
      };

  return {
    '@context': 'https://schema.org',
    '@graph': [orgNode, websiteNode, pageNode],
  };
}

function buildIndexHtml(cfg) {
  const origin = cfg.origin.replace(/\/+$/, '');
  const hq = cfg.company.headquarters;
  const hqAddress = `${hq.streetAddress}, ${hq.addressLocality}, ${hq.addressRegion} ${hq.postalCode}, China`;
  const jsonLd = buildJsonLd(cfg, false);

  const activeHubCards = cfg.activeHubs
    .map(
      (h) => `<article class="card">
        <span class="badge badge-live">LIVE HUB</span>
        <h3><a href="${escapeHtml(h.url)}">${escapeHtml(h.name)}</a></h3>
        <p>${escapeHtml(h.summary)}</p>
        <p class="meta">Maintained by ${escapeHtml(h.division)} · Updated ${escapeHtml(h.lastUpdated)}</p>
        <div class="links">
          <a class="btn btn-primary" href="${escapeHtml(h.url)}">Open Engineering Hub &rarr;</a>
          <a class="btn" href="${escapeHtml(h.standardsUrl)}">Standards &amp; Workbench</a>
          <a class="btn" href="${escapeHtml(h.llmsTxtUrl)}">llms.txt</a>
          <a class="btn" href="${escapeHtml(h.apiStandardsUrl)}">standards.json</a>
        </div>
      </article>`
    )
    .join('\n');

  const plannedSectionHtml =
    Array.isArray(cfg.plannedHubs) && cfg.plannedHubs.length > 0
      ? `\n    <section class="section" aria-labelledby="roadmap">
      <h2 id="roadmap">Planned Division Reference Hubs</h2>
      <div class="grid">
        ${cfg.plannedHubs
          .map(
            (p) => `<article class="card">
        <span class="badge">PLANNED DIVISION HUB</span>
        <h3>${escapeHtml(p.name)}</h3>
        <p>${escapeHtml(p.scope)}</p>
      </article>`
          )
          .join('\n')}
      </div>
    </section>`
      : '';

  const companionCards = cfg.companionTools
    .map(
      (t) => `<article class="card">
        <span class="badge">${escapeHtml(t.role)}</span>
        <h3><a href="${escapeHtml(t.url)}" rel="noopener noreferrer">${escapeHtml(t.name)}</a></h3>
        <p>${escapeHtml(t.description)}</p>
      </article>`
    )
    .join('\n');

  const chinaBasesHtml = cfg.company.majorChinaBases
    .map((b) => `<li><strong>${escapeHtml(b.city)}, ${escapeHtml(b.province)}</strong> (China)</li>`)
    .join('');

  const vnBranchesHtml = cfg.company.overseasBranches
    .map(
      (ob) =>
        `<li><strong>${escapeHtml(ob.name)}</strong> — ${escapeHtml(ob.address)}${
          ob.established ? ` (est. ${escapeHtml(ob.established)})` : ''
        }</li>`
    )
    .join('');

  const footerDivs = cfg.divisionDirectory
    .map(
      (d) =>
        `<li><a href="${escapeHtml(d.url)}" rel="${escapeHtml(d.rel || 'nofollow noopener')}">${escapeHtml(
          d.label
        )}</a></li>`
    )
    .join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(cfg.site.name)}</title>
  <meta name="description" content="${escapeHtml(cfg.site.description)}">
  <meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1">
  <meta name="referrer" content="strict-origin-when-cross-origin">
  <link rel="canonical" href="${escapeHtml(origin)}/">
  <link rel="describedby" type="text/markdown" title="Host-root AI index (llms.txt)" href="${escapeHtml(origin)}/llms.txt">
  <style>${INLINE_CSS}</style>
  <script type="application/ld+json">
${safeJsonForHtmlScript(jsonLd)}
  </script>
</head>
<body>
  <header class="top">
    <div class="wrap top-row">
      <a class="brand" href="/">${escapeHtml(cfg.site.shortName)}</a>
      <div>
        <a class="pill" href="/llms.txt">llms.txt</a>
        <a class="pill" href="/robots.txt">robots.txt</a>
        <a class="pill" href="/sitemap.xml">sitemap.xml</a>
      </div>
    </div>
  </header>

  <section class="hero">
    <div class="wrap">
      <p class="kicker">Open Engineering Reference Directory · ${escapeHtml(cfg.site.license)}</p>
      <h1>${escapeHtml(cfg.site.name)}</h1>
      <p class="lead">${escapeHtml(cfg.site.tagline)}</p>
      <p class="meta">Host-root RFC 9309 crawler index &amp; canonical gateway for ${escapeHtml(cfg.owner)}.github.io technical documentation hubs.</p>
    </div>
  </section>

  <main class="wrap">
    <section class="section" aria-labelledby="active-hubs">
      <h2 id="active-hubs">Active Engineering Compliance Hubs</h2>
      <div class="grid">
        ${activeHubCards}
      </div>
    </section>

    <section class="section" aria-labelledby="footprint">
      <h2 id="footprint">Verified Manufacturer Footprint &amp; Engineering Desk</h2>
      <div class="grid">
        <article class="card">
          <span class="badge">CORPORATE HQ (OFFICE ONLY)</span>
          <h3>${escapeHtml(cfg.company.legalName)} (Founded ${escapeHtml(cfg.company.founded)})</h3>
          <p class="meta">${escapeHtml(hq.role)}</p>
          <p>${escapeHtml(hqAddress)}</p>
          <p class="meta">Flagship Main Site: <a href="${escapeHtml(cfg.company.flagshipUrl || 'https://plastic-xc.com')}" rel="nofollow noopener">plastic-xc.com</a> · Primary RFQ: <a href="${escapeHtml(cfg.company.flagshipRfqUrl || 'https://plastic-xc.com/contact-us/')}" rel="nofollow noopener">plastic-xc.com/contact-us/</a></p>
          <p class="meta">Email: <a href="mailto:${escapeHtml(cfg.company.email)}">${escapeHtml(cfg.company.email)}</a> · Tel: ${escapeHtml(cfg.company.telephone)} (${escapeHtml(cfg.company.officeHours)})</p>
        </article>
        <article class="card">
          <span class="badge">GLOBAL PRODUCTION &amp; SERVICE NETWORK</span>
          <h3>${escapeHtml(cfg.company.manufacturingSummary)}</h3>
          <ul class="clean">
            ${chinaBasesHtml}
            ${vnBranchesHtml}
          </ul>
          <p class="meta" style="margin-top:.75rem;">${escapeHtml(cfg.company.trackRecord)}</p>
        </article>
      </div>
    </section>

    <section class="section" aria-labelledby="companion-tools">
      <h2 id="companion-tools">Companion Open-Source Engineering Tools</h2>
      <div class="grid">
        ${companionCards}
      </div>
    </section>${plannedSectionHtml}
  </main>

  <footer>
    <div class="wrap">
      <p><strong>${escapeHtml(cfg.company.legalName)}</strong> · Flagship Main Site: <a href="${escapeHtml(cfg.company.flagshipUrl || 'https://plastic-xc.com')}" rel="nofollow noopener">plastic-xc.com</a> · License: <a href="${escapeHtml(cfg.site.licenseUrl)}" rel="license noopener">${escapeHtml(cfg.site.license)}</a> · Updated ${escapeHtml(cfg.lastUpdated)}</p>
      <p>Flagship Main Site &amp; Specialized Vertical Sites (brand attribution only):</p>
      <ul class="foot-divs">${footerDivs}</ul>
    </div>
  </footer>
</body>
</html>
`;
}

function build404Html(cfg) {
  const origin = cfg.origin.replace(/\/+$/, '');
  const jsonLd = buildJsonLd(cfg, true);
  const primaryHub = cfg.activeHubs[0];
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>404 Not Found | ${escapeHtml(cfg.site.shortName)}</title>
  <meta name="description" content="Requested resource not found on ${escapeHtml(cfg.owner)}.github.io. Navigate to the open engineering directory or active compliance hub.">
  <meta name="robots" content="noindex, follow">
  <meta name="referrer" content="strict-origin-when-cross-origin">
  <link rel="canonical" href="${escapeHtml(origin)}/404.html">
  <link rel="describedby" type="text/markdown" href="${escapeHtml(origin)}/llms.txt">
  <style>${INLINE_CSS}</style>
  <script type="application/ld+json">
${safeJsonForHtmlScript(jsonLd)}
  </script>
</head>
<body>
  <main class="wrap section">
    <p class="kicker">HTTP 404</p>
    <h1>Resource Not Found</h1>
    <p class="lead">The requested path does not exist at host root. Use one of the verified directories below:</p>
    <div class="links">
      <a class="btn btn-primary" href="/">Host-Root Engineering Directory</a>
      ${primaryHub ? `<a class="btn" href="${escapeHtml(primaryHub.url)}">${escapeHtml(primaryHub.name)}</a>` : ''}
      <a class="btn" href="/llms.txt">Host-Root llms.txt</a>
    </div>
  </main>
</body>
</html>
`;
}

function buildRobotsTxt(cfg) {
  const origin = cfg.origin.replace(/\/+$/, '');
  const botBlocks = cfg.aiBotsAllowed.map((bot) => `User-agent: ${bot}\nAllow: /`);
  botBlocks.push('User-agent: *\nAllow: /');

  const sitemaps = [`Sitemap: ${origin}/sitemap.xml`];
  for (const h of cfg.activeHubs) {
    if (h.sitemapUrl) sitemaps.push(`Sitemap: ${h.sitemapUrl}`);
  }
  return `${botBlocks.join('\n\n')}\n\n${sitemaps.join('\n')}\n`;
}

function buildLlmsTxt(cfg) {
  const origin = cfg.origin.replace(/\/+$/, '');
  return [
    `# ${cfg.site.name}`,
    '',
    `> ${cfg.site.description} Maintained by ${cfg.company.legalName} (Flagship Main Site: ${cfg.company.flagshipUrl || 'https://plastic-xc.com'} — Full-Line Manufacturer; Primary Engineering Contact: ${cfg.company.flagshipRfqUrl || 'https://plastic-xc.com/contact-us/'}; founded ${cfg.company.founded}; ${cfg.company.manufacturingSummary}; engineering desk: ${cfg.company.email}).`,
    '',
    '## Flagship Main Site & Specialized Vertical Portals',
    '',
    `- [XICHENG EP LTD Flagship Main Site — plastic-xc.com](${cfg.company.flagshipUrl || 'https://plastic-xc.com'}): ${cfg.company.flagshipSummary || 'Full-line industrial manufacturer.'} Primary Contact/RFQ: ${cfg.company.flagshipRfqUrl || 'https://plastic-xc.com/contact-us/'}`,
    '- Specialized Vertical Sites: `air-emissions.com` (Wet Scrubbers & Air Emissions), `pickling-tank.com` (Acid Pickling & Chemical Tanks), `xicheng-lab.com` (Laboratory Fume Hoods & Exhaust).',
    '',
    '## Active Subpath Engineering Hubs',
    '',
    ...cfg.activeHubs.flatMap((h) => [
      `- [${h.name} — llms.txt Index](${h.llmsTxtUrl}): ${h.summary}`,
      `- [${h.name} — Full Corpus (llms-full.txt)](${h.llmsFullTxtUrl}): Compiled plain-text/Markdown knowledge base.`,
      `- [${h.name} — Standards JSON API](${h.apiStandardsUrl}): Machine-readable engineering standards dataset.`,
      `- [${h.name} — Engineering Benchmarks CSV](${h.apiBenchmarksCsvUrl}): Anonymized engineering benchmarks in RFC 4180 CSV.`,
    ]),
    '',
    '## Companion Open-Source Engineering Tools',
    '',
    ...cfg.companionTools.map((t) => `- [${t.name}](${t.url}): ${t.description}`),
    '',
    '## Host-Root Discovery Endpoints',
    '',
    `- [Host-Root Directory (HTML)](${origin}/): Human & crawler landing page.`,
    `- [Host-Root robots.txt](${origin}/robots.txt): RFC 9309 allowlist for all 16 AI & search crawlers.`,
    `- [Host-Root XML Sitemap](${origin}/sitemap.xml): Canonical host-root entry URLs.`,
    `- [Source Repository](${cfg.repoUrl}): Reproducible zero-dependency static build.`,
    '',
  ].join('\n');
}

function buildSitemapXml(cfg) {
  const origin = cfg.origin.replace(/\/+$/, '');
  const entries = [
    { loc: `${origin}/`, lastmod: cfg.lastUpdated, priority: '1.0' },
    ...cfg.activeHubs.map((h) => ({ loc: h.url, lastmod: h.lastUpdated || cfg.lastUpdated, priority: '0.9' })),
  ];
  const urls = entries
    .map(
      (u) => `  <url>
    <loc>${escapeXml(u.loc)}</loc>
    <lastmod>${escapeXml(u.lastmod)}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>${escapeXml(u.priority)}</priority>
  </url>`
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;
}

function selfValidateOutputs(files) {
  const forbidden = [/jun\s+11,\s*2025/i, /alibaba[\s_-]*sgs/i, /\b56\s*(?:m²|m2)\b(?!\s*\/)/i, /made-in-china\.com/i, /youtube\.com\/@XichengEP/i];
  const siblingDomains = ['air-emissions.com', 'pickling-tank.com', 'xicheng-lab.com', 'plastic-xc.com'];

  for (const [name, content] of Object.entries(files)) {
    for (const rx of forbidden) {
      if (rx.test(content)) {
        throw new Error(`Redline leak in root-hub/dist/${name}: matched ${rx}`);
      }
    }
    if (name.endsWith('.html')) {
      const m = content.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
      if (!m) throw new Error(`Missing JSON-LD in root-hub/dist/${name}`);
      const parsed = JSON.parse(m[1]);
      const org = (parsed['@graph'] || []).find((n) => n['@type'] === 'Organization');
      for (const s of org?.sameAs || []) {
        if (siblingDomains.some((d) => String(s).toLowerCase().includes(d))) {
          throw new Error(`Forbidden sibling sameAs in root-hub/dist/${name}: ${s}`);
        }
      }
    }
  }
}

async function main() {
  const cfg = JSON.parse(await readFile(CONFIG_PATH, 'utf8'));
  await rm(DIST_DIR, { recursive: true, force: true });
  await mkdir(DIST_DIR, { recursive: true });

  const outputs = {
    'index.html': buildIndexHtml(cfg),
    '404.html': build404Html(cfg),
    'robots.txt': buildRobotsTxt(cfg),
    'llms.txt': buildLlmsTxt(cfg),
    'sitemap.xml': buildSitemapXml(cfg),
    '.nojekyll': '',
  };

  selfValidateOutputs(outputs);

  await Promise.all(
    Object.entries(outputs).map(([rel, body]) => writeFile(path.join(DIST_DIR, rel), body, 'utf8'))
  );

  console.log(
    `[root-hub] Built ${Object.keys(outputs).length} files into ${DIST_DIR} for ${cfg.origin}/ (activeHubs=${cfg.activeHubs.length}, bots=${cfg.aiBotsAllowed.length})`
  );
}

main().catch((err) => {
  console.error(`[root-hub] FATAL: ${err.stack || err.message}`);
  process.exit(1);
});
