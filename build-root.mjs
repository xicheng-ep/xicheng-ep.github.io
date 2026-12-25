#!/usr/bin/env node
/**
 * Standalone zero-dependency builder for host-root GitHub Pages portal:
 * https://xicheng-ep.github.io/
 *
 * Swiss-DIN Industrial System v2.0:
 *   - 88%+ pure architectural white (#FFFFFF) & cool engineering stone (#F4F6F8)
 *   - Unified XICHENG Industrial Blue (#0056A3)
 *   - Self-hosted SIL OFL 1.1 IBM Plex Sans (Variable) + IBM Plex Mono (400/600) — zero CDN requests
 *   - Native transparent xicheng-logo.webp on #FFFFFF topbar & #F4F6F8 footer (zero white sticker box)
 *   - Bright unobstructed real factory & equipment photography (zero dark scrims / corner tags)
 *   - Bosch-style connected 1px hairline 2x2 hub grid + horizontal-hairline 11-certification ledger
 *
 * Emits into ./dist:
 *   - index.html  (Swiss-DIN Industrial Engineering Standards Portal + valid anti-PBN JSON-LD)
 *   - assets/**   (Copied self-hosted IBM Plex .woff2 fonts + verified local .webp photography)
 *   - robots.txt  (RFC 9309 host-root allowlist for 16 AI & search crawlers + all 5 sitemaps)
 *   - llms.txt    (Host-root llmstxt.org directory linking active subpath hubs & APIs)
 *   - sitemap.xml (Host-root & all 4 active hub entry URLs)
 *   - .nojekyll   (Bypass Jekyll processing)
 *   - 404.html    (Clean noindex, follow fallback)
 *
 * Pure Node.js >=18 built-ins only; runs identically locally or inside GitHub Actions.
 */

import { copyFile, mkdir, readdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const CONFIG_PATH = path.join(__dirname, 'root-config.json');
const ASSETS_SRC_DIR = path.join(__dirname, 'assets');
const DIST_DIR = path.join(__dirname, 'dist');
const IGNORED_OS_FILES = new Set(['desktop.ini', '.ds_store', 'thumbs.db']);

const REQUIRED_FONTS = [
  'assets/fonts/ibm-plex-sans-latin-wght-normal.woff2',
  'assets/fonts/ibm-plex-mono-latin-400-normal.woff2',
  'assets/fonts/ibm-plex-mono-latin-600-normal.woff2',
];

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

async function pathExists(p) {
  try {
    await stat(p);
    return true;
  } catch {
    return false;
  }
}

async function copyDirRecursive(srcDir, destDir) {
  if (!(await pathExists(srcDir))) return 0;
  await mkdir(destDir, { recursive: true });
  const entries = await readdir(srcDir, { withFileTypes: true });
  let count = 0;
  for (const entry of entries) {
    if (IGNORED_OS_FILES.has(entry.name.toLowerCase())) continue;
    const srcPath = path.join(srcDir, entry.name);
    const destPath = path.join(destDir, entry.name);
    if (entry.isDirectory()) {
      count += await copyDirRecursive(srcPath, destPath);
    } else if (entry.isFile()) {
      await copyFile(srcPath, destPath);
      count += 1;
    }
  }
  return count;
}

const INLINE_CSS = `@font-face{
  font-family:"IBM Plex Sans";
  font-style:normal;
  font-weight:100 700;
  font-display:swap;
  src:url("/assets/fonts/ibm-plex-sans-latin-wght-normal.woff2") format("woff2");
}
@font-face{
  font-family:"IBM Plex Mono";
  font-style:normal;
  font-weight:400;
  font-display:swap;
  src:url("/assets/fonts/ibm-plex-mono-latin-400-normal.woff2") format("woff2");
}
@font-face{
  font-family:"IBM Plex Mono";
  font-style:normal;
  font-weight:600;
  font-display:swap;
  src:url("/assets/fonts/ibm-plex-mono-latin-600-normal.woff2") format("woff2");
}
:root{
  --bg-canvas:#FFFFFF;
  --bg-stone:#F4F6F8;
  --bg-hover:#EAEEF2;
  --ink-primary:#111827;
  --ink-secondary:#374151;
  --ink-muted:#5B6675;
  --border-weak:#E5E9EF;
  --border-std:#CFD7E0;
  --border-strong:#111827;
  --brand-primary:#0056A3;
  --brand-hover:#003F7A;
  --brand-tint:#EDF4FB;
  --status-ok:#15803D;
  --status-warn:#B45309;
  --status-danger:#B91C1C;
  --container-max:1440px;
  --section-py:clamp(3rem,4.6vw,4.5rem);
  --font-sans:"IBM Plex Sans",-apple-system,BlinkMacSystemFont,"Helvetica Neue",Arial,sans-serif;
  --font-mono:"IBM Plex Mono",ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;
}
*,*::before,*::after{box-sizing:border-box}
html{font-size:100%;scroll-behavior:smooth;scroll-padding-top:80px;overflow-x:clip;max-width:100%}
body{margin:0;font-family:var(--font-sans);color:var(--ink-primary);background:var(--bg-canvas);line-height:1.62;overflow-x:clip;max-width:100%;-webkit-font-smoothing:antialiased}
img{max-width:100%;height:auto;display:block}
a{color:var(--brand-primary);text-decoration-thickness:1px;text-underline-offset:3px}
a:hover{color:var(--brand-hover)}
a:focus-visible,summary:focus-visible,button:focus-visible,[tabindex="0"]:focus-visible{outline:2px solid var(--brand-primary);outline-offset:2px}
p{text-wrap:pretty}
h1,h2,th{text-wrap:balance}
.wrap{width:100%;max-width:var(--container-max);margin:0 auto;padding:0 clamp(1.25rem,3vw,2.75rem)}

/* Pure White 68px Architectural Topbar — Native Transparent Logo */
.topbar{position:sticky;top:0;z-index:40;background:#FFFFFF;border-bottom:1px solid var(--border-weak);min-block-size:68px;display:flex;align-items:center}
.topbar-row{display:flex;align-items:center;justify-content:space-between;gap:1.25rem;min-block-size:67px}
.brand{display:inline-flex;align-items:center;gap:0.75rem;text-decoration:none;color:var(--ink-primary);min-width:0;flex-shrink:0}
.brand:hover{color:var(--ink-primary)}
.brand-logo{width:36px;height:36px;object-fit:contain;background:transparent;border:0;box-shadow:none;padding:0;flex-shrink:0}
.brand-sep{width:1px;height:22px;background:var(--border-std);flex-shrink:0}
.brand-text{display:flex;flex-direction:column;line-height:1.2;min-width:0}
.brand-name{font-weight:600;font-size:0.95rem;letter-spacing:0.015em;color:var(--ink-primary);white-space:nowrap}
.brand-sub{font-size:0.75rem;font-weight:500;color:var(--ink-muted);white-space:nowrap}
.topbar-nav{display:flex;align-items:stretch;gap:1.75rem;align-self:stretch}
.topbar-nav a{position:relative;display:inline-flex;align-items:center;color:var(--ink-secondary);text-decoration:none;font-size:0.9rem;font-weight:500;white-space:nowrap;padding:0.25rem 0;transition:color .14s ease}
.topbar-nav a:hover{color:var(--brand-primary)}
.topbar-nav a[aria-current="page"]{color:var(--ink-primary);font-weight:600}
.topbar-nav a[aria-current="page"]::after{content:"";position:absolute;left:0;right:0;bottom:-1px;border-block-end:2px solid var(--brand-primary)}
.topbar-actions{display:flex;align-items:center;gap:0.75rem;flex-shrink:0}
.btn-top-cta{display:inline-flex;align-items:center;justify-content:center;gap:0.4rem;padding:0.5rem 1rem;border-radius:2px;background:var(--brand-primary);border:1px solid var(--brand-primary);color:#FFFFFF;font-size:0.86rem;font-weight:500;text-decoration:none;white-space:nowrap;min-block-size:38px;transition:background .14s ease,border-color .14s ease}
.btn-top-cta:hover{background:var(--brand-hover);border-color:var(--brand-hover);color:#FFFFFF}

/* Zero-JS Accessible Light Mobile Drawer */
.mobile-nav{display:none;position:relative}
.mobile-nav summary{list-style:none;display:inline-flex;align-items:center;justify-content:center;gap:0.4rem;padding:0.45rem 0.85rem;min-block-size:44px;border-radius:2px;border:1px solid var(--border-std);background:var(--bg-canvas);color:var(--ink-primary);font-size:0.875rem;font-weight:500;cursor:pointer;user-select:none}
.mobile-nav summary::-webkit-details-marker{display:none}
.mobile-nav-panel{position:absolute;right:0;top:calc(100% + 8px);width:min(280px,calc(100vw - 24px));background:var(--bg-canvas);border:1px solid var(--border-std);border-radius:2px;padding:0.5rem;box-shadow:0 12px 28px rgba(17,24,39,0.12);display:flex;flex-direction:column;gap:0.2rem;z-index:60}
.mobile-nav-panel a{display:flex;align-items:center;justify-content:space-between;padding:0.65rem 0.75rem;min-block-size:44px;border-radius:2px;color:var(--ink-secondary);text-decoration:none;font-size:0.92rem;font-weight:500}
.mobile-nav-panel a:hover{background:var(--bg-stone);color:var(--brand-primary)}
.mobile-nav-panel a.mobile-cta{margin-top:0.35rem;background:var(--brand-primary);color:#FFFFFF;font-weight:500;justify-content:center}
.mobile-nav-panel a.mobile-cta:hover{background:var(--brand-hover);color:#FFFFFF}

/* Borderless Cinematic Full-Bleed Industrial Hero (Munters / Rochling / Labconco Pattern) */
.hero{position:relative;overflow:hidden;min-block-size:clamp(580px,calc(100vh - 176px),880px);min-block-size:clamp(580px,calc(100svh - 176px),880px);display:flex;align-items:center;background:#0F1C2E;border-bottom:1px solid var(--border-std);padding:0}
.hero-bg-img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center 54%;z-index:0;display:block}
.hero-scrim{position:absolute;inset:0;z-index:1;background:linear-gradient(90deg,rgba(11,22,38,0.84) 0%,rgba(11,22,38,0.62) 38%,rgba(11,22,38,0.16) 72%,rgba(11,22,38,0.04) 100%);pointer-events:none}
.hero-inner{position:relative;z-index:2;width:100%;padding-block:clamp(3rem,5vw,4.5rem)}
.hero-copy{position:relative;z-index:2;max-width:620px;background:transparent;border:0;box-shadow:none;padding:0;min-width:0}
.eyebrow{margin:0 0 0.85rem;font-family:var(--font-sans);font-size:0.785rem;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;color:rgba(255,255,255,0.82)}
.hero h1{margin:0 0 1rem;font-size:clamp(2.15rem,3.1vw,3.15rem);line-height:1.12;letter-spacing:-0.025em;font-weight:600;color:#FFFFFF;text-shadow:0 2px 18px rgba(0,0,0,0.22)}
.hero-lead{margin:0 0 1.75rem;max-width:54ch;font-size:1.02rem;line-height:1.56;color:rgba(255,255,255,0.9)}
.hero-ctas{display:flex;flex-wrap:wrap;gap:0.8rem;align-items:center}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:0.45rem;padding:0.74rem 1.35rem;min-block-size:44px;border-radius:2px;font-size:0.92rem;font-weight:500;text-decoration:none;cursor:pointer;transition:background .14s ease,border-color .14s ease,color .14s ease}
.btn-primary{background:var(--brand-primary);border:1px solid var(--brand-primary);color:#FFFFFF}
.btn-primary:hover{background:var(--brand-hover);border-color:var(--brand-hover);color:#FFFFFF}
.hero .btn-primary{background:#0066BE;border-color:#0066BE;color:#FFFFFF}
.hero .btn-primary:hover{background:#00529B;border-color:#00529B;color:#FFFFFF}
.btn-outline{background:var(--bg-canvas);border:1px solid var(--border-strong);color:var(--ink-primary)}
.btn-outline:hover{background:var(--bg-stone);border-color:var(--brand-primary);color:var(--brand-primary)}
.btn-hero-outline{background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.72);color:#FFFFFF}
.btn-hero-outline:hover{background:rgba(255,255,255,0.18);border-color:#FFFFFF;color:#FFFFFF}
.fig-code{font-family:var(--font-mono);font-size:0.75rem;font-weight:600;color:var(--ink-primary);white-space:nowrap}

/* Architectural Stone 4-KPI Hairline Strip */
.kpi-strip{background:var(--bg-stone);border-bottom:1px solid var(--border-weak)}
.kpi-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr))}
.kpi-tile{padding:1.35rem 1.4rem;display:flex;flex-direction:column;gap:0.25rem;min-width:0;border-right:1px solid var(--border-std)}
.kpi-tile:first-child{padding-left:0}
.kpi-tile:last-child{border-right:none;padding-right:0}
.kpi-value{font-family:var(--font-mono);font-size:clamp(1.6rem,2.3vw,2.15rem);font-weight:600;font-variant-numeric:tabular-nums;color:var(--ink-primary);line-height:1.1;letter-spacing:-0.02em}
.kpi-label{font-size:0.84rem;font-weight:500;color:var(--ink-muted);line-height:1.35}

/* Sections */
.section{padding:var(--section-py) 0;background:var(--bg-canvas)}
.section-stone{background:var(--bg-stone);border-top:1px solid var(--border-weak);border-bottom:1px solid var(--border-weak)}
.section-head{margin-bottom:2rem;max-width:70ch}
.section-eyebrow{margin:0 0 0.4rem;font-family:var(--font-sans);font-size:0.785rem;font-weight:600;letter-spacing:0.03em;color:var(--brand-primary)}
.section-head h2{margin:0 0 0.5rem;font-size:clamp(1.38rem,1.9vw,1.75rem);font-weight:600;line-height:1.22;letter-spacing:-0.015em;color:var(--ink-primary)}
.section-head p{margin:0;color:var(--ink-secondary);font-size:0.95rem}

/* Bosch / Swiss Connected 1px Hairline 2x2 Portal Grid */
.connected-grid-2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1px;background:var(--border-std);border:1px solid var(--border-std)}
.hub-cell{position:relative;display:flex;flex-direction:column;min-width:0;background:var(--bg-canvas);padding:1.75rem;transition:background .14s ease}
.hub-cell:hover{background:#F9FAFB}
.hub-photo{margin:0 0 1.15rem;aspect-ratio:16/9;border:1px solid var(--border-weak);border-radius:2px;overflow:hidden;background:var(--bg-stone)}
.hub-photo img{width:100%;height:100%;object-fit:cover;object-position:center}
.hub-code{margin:0 0 0.45rem;font-family:var(--font-mono);font-size:0.78rem;font-weight:600;color:var(--ink-muted);letter-spacing:0.02em}
.hub-title{margin:0 0 0.55rem;font-size:1.18rem;line-height:1.3;font-weight:600;color:var(--ink-primary)}
.card-stretched-link{color:inherit;text-decoration:none}
.card-stretched-link::after{content:"";position:absolute;inset:0;z-index:1}
.hub-cell:hover .card-stretched-link,.tool-cell:hover .card-stretched-link{color:var(--brand-primary)}
.hub-summary{margin:0 0 1rem;color:var(--ink-secondary);font-size:0.9375rem;line-height:1.58}
.hub-spec-line{margin:0 0 1.15rem;font-family:var(--font-mono);font-size:0.78rem;color:var(--ink-muted);line-height:1.45}
.hub-foot{margin-top:auto;padding-top:0.9rem;border-top:1px solid var(--border-weak);display:flex;align-items:center;justify-content:space-between;gap:0.75rem;flex-wrap:wrap}
.hub-cta-label{font-size:0.88rem;font-weight:600;color:var(--brand-primary)}
.hub-sec-link{position:relative;z-index:2;font-size:0.84rem;font-weight:500;color:var(--ink-muted);text-decoration:none;transition:color .14s ease}
.hub-sec-link:hover{color:var(--brand-primary);text-decoration:underline}

/* Entity & Manufacturing Footprint Registry */
.registry-cell{background:var(--bg-canvas);padding:1.75rem;display:flex;flex-direction:column;min-width:0}
.registry-label{margin:0 0 0.35rem;font-family:var(--font-sans);font-size:0.785rem;font-weight:600;color:var(--ink-muted)}
.registry-cell h3{margin:0 0 0.4rem;font-size:1.14rem;font-weight:600;line-height:1.3;color:var(--ink-primary)}
.registry-sub{margin:0 0 1.15rem;font-size:0.88rem;color:var(--ink-muted)}
.fact-rows{margin:0;border-top:1px solid var(--border-weak)}
.fact-row{display:grid;grid-template-columns:minmax(130px,0.42fr) minmax(0,1fr);gap:0.75rem;padding:0.72rem 0;border-bottom:1px solid var(--border-weak);align-items:baseline}
.fact-row dt{font-size:0.8125rem;font-weight:600;color:var(--ink-muted)}
.fact-row dd{margin:0;font-size:0.9rem;color:var(--ink-primary);overflow-wrap:anywhere}
.net-group-title{margin:1.1rem 0 0.45rem;font-size:0.8125rem;font-weight:600;color:var(--ink-primary)}
.net-group-title:first-of-type{margin-top:0.25rem}
.net-list{margin:0;padding-left:1.1rem;color:var(--ink-secondary);font-size:0.9rem;display:grid;gap:0.35rem}
.net-list strong{color:var(--ink-primary);font-weight:600}
.track-footnote{margin-top:auto;padding-top:1rem;border-top:1px solid var(--border-weak);font-family:var(--font-mono);font-size:0.78rem;color:var(--ink-muted);line-height:1.5}

/* Unobstructed 4-Photo Manufacturing Proof Strip */
.proof-block{margin-top:2.25rem}
.proof-block-head{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:0.5rem 1rem;margin-bottom:1rem}
.proof-block-head h3{margin:0;font-size:1.08rem;font-weight:600;color:var(--ink-primary)}
.proof-block-head p{margin:0;font-size:0.86rem;color:var(--ink-muted)}
.proof-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:1.25rem}
.proof-fig{margin:0;min-width:0;display:flex;flex-direction:column}
.proof-img-wrap{aspect-ratio:16/10;border:1px solid var(--border-std);border-radius:2px;overflow:hidden;background:var(--bg-canvas)}
.proof-img-wrap img{width:100%;height:100%;object-fit:cover}
.proof-cap{margin-top:0.6rem;display:flex;flex-direction:column;gap:0.2rem}
.proof-cap-head{display:flex;align-items:baseline;gap:0.45rem;flex-wrap:wrap}
.proof-cap-title{font-size:0.88rem;font-weight:600;color:var(--ink-primary)}
.proof-cap-desc{margin:0;font-size:0.8125rem;line-height:1.48;color:var(--ink-muted)}

/* Swiss Horizontal-Hairline 11-Certification Compliance Ledger */
.spec-table-wrap{width:100%;max-width:100%;overflow-x:auto;-webkit-overflow-scrolling:touch;background:var(--bg-canvas);border-top:2px solid var(--brand-primary);border-bottom:1px solid var(--border-std)}
.spec-table{width:100%;border-collapse:separate;border-spacing:0;font-size:0.88rem;text-align:left;background:var(--bg-canvas)}
.spec-table thead th{background:var(--bg-stone);color:var(--ink-primary);font-size:0.78rem;font-weight:600;padding:0.8rem 0.9rem;border-bottom:1.5px solid var(--border-strong);border-right:0;white-space:nowrap}
.spec-table tbody th,.spec-table tbody td{padding:0.85rem 0.9rem;border-bottom:1px solid var(--border-weak);border-right:0;vertical-align:top;color:var(--ink-secondary);line-height:1.5}
.spec-table tbody tr:last-child th,.spec-table tbody tr:last-child td{border-bottom:0}
.spec-table tbody tr:hover th,.spec-table tbody tr:hover td{background:#F8FAFC}
.spec-table tbody th{font-family:var(--font-mono);font-size:0.8125rem;font-weight:600;color:var(--ink-primary);white-space:nowrap;background:var(--bg-canvas)}
.spec-table td.num-col,.spec-table th.num-col{font-family:var(--font-mono);font-variant-numeric:tabular-nums;text-align:right;white-space:nowrap}
.spec-table td.std-title{font-weight:500;color:var(--ink-primary);white-space:nowrap}
.status-dot{display:inline-flex;align-items:center;gap:0.4rem;font-family:var(--font-mono);font-size:0.76rem;font-weight:600;white-space:nowrap}
.status-dot::before{content:"";width:7px;height:7px;border-radius:50%;flex-shrink:0}
.status-active{color:var(--status-ok)}
.status-active::before{background:var(--status-ok)}
.status-ref{color:var(--brand-primary)}
.status-ref::before{background:var(--brand-primary)}
.ledger-note{margin:0.85rem 0 0;font-size:0.83rem;color:var(--ink-muted)}
.swipe-cue{display:none;margin:0 0 0.45rem;font-family:var(--font-mono);font-size:0.74rem;color:var(--ink-muted)}

/* Companion Open-Source Repositories */
.tool-cell{position:relative;display:flex;flex-direction:column;min-width:0;background:var(--bg-canvas);padding:1.6rem 1.75rem;transition:background .14s ease}
.tool-cell:hover{background:#F9FAFB}
.tool-role{margin:0 0 0.35rem;font-size:0.785rem;font-weight:600;color:var(--ink-muted)}
.tool-cell h3{margin:0 0 0.5rem;font-size:1.12rem;font-weight:600;color:var(--ink-primary)}
.tool-cell p{margin:0 0 1rem;font-size:0.92rem;color:var(--ink-secondary);line-height:1.58}
.tool-foot{margin-top:auto;font-size:0.86rem;font-weight:600;color:var(--brand-primary)}

/* Light Architectural Footer (#F4F6F8) — Native Transparent Logo */
.site-footer{background:var(--bg-stone);color:var(--ink-secondary);border-top:1px solid var(--border-std);padding:clamp(2.5rem,4vw,3.5rem) 0 2rem;font-size:0.875rem}
.site-footer a{color:var(--ink-secondary);text-decoration:none;transition:color .14s ease}
.site-footer a:hover{color:var(--brand-primary);text-decoration:underline}
.footer-grid{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr) minmax(0,1fr);gap:2rem;padding-bottom:2rem;border-bottom:1px solid var(--border-std)}
.footer-col{min-width:0}
.footer-brand-lockup{display:inline-flex;align-items:center;gap:0.65rem;margin-bottom:0.85rem}
.footer-logo{width:34px;height:34px;object-fit:contain;background:transparent;border:0;box-shadow:none;padding:0;flex-shrink:0}
.footer-brand-name{margin:0;font-size:0.95rem;font-weight:600;color:var(--ink-primary);letter-spacing:0.015em}
.footer-heading{margin:0 0 0.8rem;font-size:0.8125rem;font-weight:600;color:var(--ink-primary)}
.footer-copy{margin:0 0 0.55rem;color:var(--ink-secondary);line-height:1.58}
.footer-list{list-style:none;padding:0;margin:0;display:grid;gap:0.48rem}
.footer-list a{color:var(--ink-secondary)}
.footer-list strong{color:var(--ink-primary);font-weight:600}
.footer-desc{color:var(--ink-muted)}
.machine-strip{padding-top:1.25rem;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:0.65rem 1.25rem}
.machine-label{font-size:0.8125rem;font-weight:500;color:var(--ink-muted)}
.machine-links{display:flex;flex-wrap:wrap;gap:0.4rem 1.1rem;align-items:center}
.machine-links a{font-family:var(--font-mono);font-size:0.8rem;color:var(--ink-secondary)}
.machine-links a:hover{color:var(--brand-primary)}

/* 404 Page */
.not-found-wrap{padding:clamp(3rem,6vw,5rem) 0}
.not-found-card{max-width:720px;background:var(--bg-canvas);border:1px solid var(--border-std);border-top:2px solid var(--brand-primary);border-radius:2px;padding:clamp(1.5rem,3vw,2.5rem)}
.not-found-card h1{margin:0 0 0.65rem;font-size:clamp(1.5rem,2.4vw,2rem);font-weight:600;color:var(--ink-primary)}
.not-found-actions{display:flex;flex-wrap:wrap;gap:0.65rem;margin-top:1.35rem}

/* Responsive Breakpoints */
@media (max-width:860px){
  .topbar-nav,.topbar-actions{display:none}
  .mobile-nav{display:block}
  .hero{display:flex;flex-direction:column;align-items:stretch;min-block-size:auto;background:var(--bg-canvas)}
  .hero-scrim{display:none}
  .hero-bg-img{position:static;width:100%;height:auto;aspect-ratio:16/10;object-fit:cover;object-position:center 54%}
  .hero-inner{padding-block:0}
  .hero-copy{max-width:100%;padding:1.35rem 0 1.65rem;border-top:3px solid var(--brand-primary)}
  .hero .eyebrow{color:var(--brand-primary)}
  .hero h1{color:var(--ink-primary);text-shadow:none;font-size:clamp(1.75rem,6.2vw,2.15rem)}
  .hero-lead{color:var(--ink-secondary)}
  .hero .btn-primary{background:var(--brand-primary);border-color:var(--brand-primary)}
  .hero .btn-primary:hover{background:var(--brand-hover);border-color:var(--brand-hover)}
  .btn-hero-outline{background:var(--bg-canvas);border-color:var(--border-strong);color:var(--ink-primary)}
  .btn-hero-outline:hover{background:var(--bg-stone);border-color:var(--brand-primary);color:var(--brand-primary)}
  .connected-grid-2,.footer-grid{grid-template-columns:1fr}
  .swipe-cue{display:block}
  .spec-table tbody th:first-child,.spec-table thead th:first-child{position:sticky;left:0;z-index:2;border-right:1px solid var(--border-weak)}
  .spec-table thead th:first-child{background:var(--bg-stone)}
  .spec-table tbody th:first-child{background:var(--bg-canvas)}
}
@media (max-width:768px){
  html{font-size:93.75%}
  .kpi-grid{grid-template-columns:repeat(2,minmax(0,1fr))}
  .kpi-tile{padding:1.05rem 1rem;border-bottom:1px solid var(--border-std)}
  .kpi-tile:first-child{padding-left:0}
  .kpi-tile:nth-child(2n){border-right:none;padding-right:0}
  .kpi-tile:nth-child(2n+1){padding-left:0}
  .kpi-tile:nth-last-child(-n+2){border-bottom:none}
  .fact-row{grid-template-columns:1fr;gap:0.2rem}
  .hero-ctas .btn{flex:1 1 170px}
}
@media (max-width:640px){
  .proof-grid{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;-webkit-overflow-scrolling:touch;gap:0.9rem;padding-bottom:0.5rem}
  .proof-fig{flex:0 0 82%;scroll-snap-align:start}
  .hub-cell,.registry-cell,.tool-cell{padding:1.25rem 1.1rem}
  .brand-sep,.brand-sub{display:none}
}
@media print{
  .topbar,.mobile-nav,.hero-ctas{display:none!important}
  body{background:#FFFFFF;color:#000000}
}`;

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

  // STRICT ANTI-PBN RULE: Organization.url = flagship main site (https://plastic-xc.com);
  // Organization.sameAs ONLY references this host-root GitHub repo (zero sibling-domain PBN welding).
  const orgNode = {
    '@type': 'Organization',
    '@id': orgId,
    name: cfg.company.legalName,
    legalName: cfg.company.fullLegalName,
    foundingDate: cfg.company.founded,
    url: cfg.company.flagshipUrl || 'https://plastic-xc.com',
    logo: {
      '@type': 'ImageObject',
      url: `${origin}/assets/media/xicheng-logo.webp`,
      width: 250,
      height: 250,
    },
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

  const graph = [orgNode, websiteNode];

  if (is404) {
    graph.push({
      '@type': 'WebPage',
      '@id': `${origin}/404.html#webpage`,
      url: `${origin}/404.html`,
      name: `404 Not Found | ${cfg.site.shortName}`,
      isPartOf: { '@id': websiteId },
    });
  } else {
    graph.push({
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
    });

    if (cfg.heroMedia?.path) {
      const absImg = `${origin}${cfg.heroMedia.path}`;
      graph.push({
        '@type': 'ImageObject',
        '@id': `${absImg}#hero-image`,
        url: absImg,
        contentUrl: absImg,
        name: cfg.heroMedia.title || 'XICHENG EP Manufacturing Base',
        caption: cfg.heroMedia.caption || '',
        description: cfg.heroMedia.alt || '',
        width: cfg.heroMedia.width || 1280,
        height: cfg.heroMedia.height || 720,
        encodingFormat: 'image/webp',
        creator: { '@id': orgId },
      });
    }
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
}

function buildTopbarHtml(cfg, { isHome = false } = {}) {
  const flagshipUrl = cfg.company.flagshipUrl || 'https://plastic-xc.com';
  return `<header class="topbar">
    <div class="wrap topbar-row">
      <a class="brand" href="/">
        <img class="brand-logo" src="/assets/media/xicheng-logo.webp" alt="XICHENG EP LTD logo" width="36" height="36" decoding="async" fetchpriority="high">
        <span class="brand-sep" aria-hidden="true"></span>
        <span class="brand-text">
          <span class="brand-name">${escapeHtml(cfg.site.shortName || 'XICHENG EP')}</span>
          <span class="brand-sub">${escapeHtml(cfg.site.navTagline || 'Engineering Standards')}</span>
        </span>
      </a>
      <nav class="topbar-nav" aria-label="Primary">
        <a href="/"${isHome ? ' aria-current="page"' : ''}>Directory</a>
        <a href="/#standards-hubs">Standards Hubs</a>
        <a href="/#manufacturing-network">Manufacturing</a>
        <a href="/#certifications">Certifications</a>
      </nav>
      <div class="topbar-actions">
        <a class="btn-top-cta" href="${escapeHtml(flagshipUrl)}" rel="nofollow noopener">plastic-xc.com &rarr;</a>
      </div>
      <details class="mobile-nav">
        <summary aria-label="Open navigation menu">Menu</summary>
        <nav class="mobile-nav-panel" aria-label="Mobile navigation">
          <a href="/">Directory <span>&rarr;</span></a>
          <a href="/#standards-hubs">Standards Hubs <span>&rarr;</span></a>
          <a href="/#manufacturing-network">Manufacturing Network <span>&rarr;</span></a>
          <a href="/#certifications">Certifications <span>&rarr;</span></a>
          <a href="/#companion-tools">Open-Source Tools <span>&rarr;</span></a>
          <a class="mobile-cta" href="${escapeHtml(flagshipUrl)}" rel="nofollow noopener">Visit plastic-xc.com &rarr;</a>
        </nav>
      </details>
    </div>
  </header>`;
}

function buildFooterHtml(cfg) {
  const flagshipUrl = cfg.company.flagshipUrl || 'https://plastic-xc.com';
  const footerDivs = cfg.divisionDirectory
    .map(
      (d) =>
        `<li><a href="${escapeHtml(d.url)}" rel="${escapeHtml(d.rel || 'nofollow noopener')}">${escapeHtml(
          d.label
        )}</a></li>`
    )
    .join('\n          ');

  const companionLinks = cfg.companionTools
    .map(
      (t) =>
        `<li><a href="${escapeHtml(t.url)}" rel="noopener noreferrer"><strong>${escapeHtml(
          t.name
        )}</strong></a> <span class="footer-desc">&mdash; ${escapeHtml(t.role)}</span></li>`
    )
    .join('\n          ');

  const hubQuickLinks = cfg.activeHubs
    .map((h) => `<li><a href="${escapeHtml(h.url)}">${escapeHtml(h.name)}</a></li>`)
    .join('\n          ');

  return `<footer class="site-footer">
    <div class="wrap">
      <div class="footer-grid">
        <div class="footer-col">
          <div class="footer-brand-lockup">
            <img class="footer-logo" src="/assets/media/xicheng-logo.webp" alt="XICHENG EP LTD logo" width="34" height="34" decoding="async">
            <span class="brand-sep" aria-hidden="true"></span>
            <h2 class="footer-brand-name">${escapeHtml(cfg.company.legalName)}</h2>
          </div>
          <p class="footer-copy">${escapeHtml(cfg.company.fullLegalName)} &middot; Founded ${escapeHtml(cfg.company.founded)} (${escapeHtml(cfg.company.heritageLabel)}).</p>
          <p class="footer-copy">Open engineering documentation published under <a href="${escapeHtml(cfg.site.licenseUrl)}" rel="license noopener">${escapeHtml(cfg.site.license)}</a>. Last verified ${escapeHtml(cfg.lastUpdated)} &middot; <a href="${escapeHtml(cfg.repoUrl)}" rel="noopener noreferrer">GitHub Source</a>.</p>
          <p class="footer-copy">Flagship Main Site: <a href="${escapeHtml(flagshipUrl)}" rel="nofollow noopener">plastic-xc.com</a> &middot; Engineering Desk: <a href="mailto:${escapeHtml(cfg.company.email)}">${escapeHtml(cfg.company.email)}</a></p>
        </div>

        <div class="footer-col">
          <h2 class="footer-heading">Flagship &amp; Vertical Portals</h2>
          <ul class="footer-list">
          ${footerDivs}
          </ul>
        </div>

        <div class="footer-col">
          <h2 class="footer-heading">Engineering Hubs &amp; Open Tools</h2>
          <ul class="footer-list">
          ${companionLinks}
          ${hubQuickLinks}
          </ul>
        </div>
      </div>

      <div class="machine-strip" aria-label="Open engineering index">
        <span class="machine-label">Open Engineering Index &middot; 5 Sitemaps</span>
        <div class="machine-links">
          <a href="/llms.txt">llms.txt</a>
          <a href="/robots.txt">robots.txt</a>
          <a href="/sitemap.xml">sitemap.xml</a>
        </div>
      </div>
    </div>
  </footer>`;
}

const MOBILE_NAV_SCRIPT = `<script>(function(){var d=document.querySelector('.mobile-nav');if(!d)return;document.addEventListener('click',function(e){if(d.open&&!d.contains(e.target))d.open=false;});document.addEventListener('keydown',function(e){if(e.key==='Escape'&&d.open)d.open=false;});d.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(){d.open=false;});});})();</script>`;

function buildIndexHtml(cfg) {
  const origin = cfg.origin.replace(/\/+$/, '');
  const hq = cfg.company.headquarters;
  const hqAddress = `${hq.streetAddress}, ${hq.addressLocality}, ${hq.addressRegion} ${hq.postalCode}, China`;
  const flagshipUrl = cfg.company.flagshipUrl || 'https://plastic-xc.com';
  const flagshipRfqUrl = cfg.company.flagshipRfqUrl || 'https://plastic-xc.com/contact-us/';
  const heroMedia = cfg.heroMedia;
  const ogImageUrl = `${origin}${heroMedia.path}`;
  const jsonLd = buildJsonLd(cfg, false);

  const kpiHtml = (cfg.kpis || [])
    .map(
      (k) => `<div class="kpi-tile">
          <span class="kpi-value">${escapeHtml(k.value)}</span>
          <span class="kpi-label">${escapeHtml(k.label)}</span>
        </div>`
    )
    .join('\n        ');

  const activeHubCards = cfg.activeHubs
    .map(
      (h, idx) => `<article class="hub-cell">
          <div class="hub-photo">
            <img src="${escapeHtml(h.image)}" alt="${escapeHtml(h.imageAlt || h.name)}" width="${escapeHtml(h.imageWidth || 1280)}" height="${escapeHtml(h.imageHeight || 720)}" decoding="async">
          </div>
          <p class="hub-code">${escapeHtml(h.indexCode || String(idx + 1).padStart(2, '0'))} &middot; ${escapeHtml(h.domainLabel || '')}</p>
          <h3 class="hub-title"><a class="card-stretched-link" href="${escapeHtml(h.url)}">${escapeHtml(h.name)}</a></h3>
          <p class="hub-summary">${escapeHtml(h.shortSummary || h.summary)}</p>
          <p class="hub-spec-line">${escapeHtml(h.specLine || '')}</p>
          <div class="hub-foot">
            <span class="hub-cta-label">Open Engineering Hub &rarr;</span>
            <a class="hub-sec-link" href="${escapeHtml(h.standardsUrl)}">Standards &amp; Calculator &rarr;</a>
          </div>
        </article>`
    )
    .join('\n        ');

  const chinaBasesHtml = cfg.company.majorChinaBases
    .map(
      (b) =>
        `<li><strong>${escapeHtml(b.city)}, ${escapeHtml(b.province)}</strong> (China)${
          b.role ? ` &mdash; ${escapeHtml(b.role)}` : ''
        }</li>`
    )
    .join('\n            ');

  const vnBranchesHtml = cfg.company.overseasBranches
    .map(
      (ob) =>
        `<li><strong>${escapeHtml(ob.name)}</strong> &mdash; ${escapeHtml(ob.address)}${
          ob.established ? ` (est. ${escapeHtml(ob.established)})` : ''
        }</li>`
    )
    .join('\n            ');

  const galleryHtml = (cfg.manufacturingGallery || [])
    .map(
      (g) => `<figure class="proof-fig">
          <div class="proof-img-wrap">
            <img src="${escapeHtml(g.path)}" alt="${escapeHtml(g.alt)}" width="${escapeHtml(g.width)}" height="${escapeHtml(g.height)}" decoding="async">
          </div>
          <figcaption class="proof-cap">
            <span class="proof-cap-head"><span class="fig-code">${escapeHtml(g.figCode)}</span><span class="proof-cap-title">${escapeHtml(g.title)}</span></span>
            <p class="proof-cap-desc">${escapeHtml(g.caption)}</p>
          </figcaption>
        </figure>`
    )
    .join('\n        ');

  const certRowsHtml = (cfg.certificationsLedger || [])
    .map((c) => {
      const isActive = String(c.status || '').toLowerCase() === 'active';
      const statusCls = isActive ? 'status-dot status-active' : 'status-dot status-ref';
      return `<tr>
          <th scope="row">${escapeHtml(c.code)}</th>
          <td class="std-title">${escapeHtml(c.standard)}</td>
          <td class="num-col">${escapeHtml(c.count)}</td>
          <td>${escapeHtml(c.scope)}</td>
          <td><span class="${statusCls}">${escapeHtml(c.status)}</span></td>
        </tr>`;
    })
    .join('\n        ');

  const companionCards = cfg.companionTools
    .map(
      (t) => `<article class="tool-cell">
          <p class="tool-role">${escapeHtml(t.role)}</p>
          <h3><a class="card-stretched-link" href="${escapeHtml(t.url)}" rel="noopener noreferrer">${escapeHtml(t.name)}</a></h3>
          <p>${escapeHtml(t.description)}</p>
          <span class="tool-foot">Open Repository on GitHub &rarr;</span>
        </article>`
    )
    .join('\n        ');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
  <title>${escapeHtml(cfg.site.name)}</title>
  <meta name="description" content="${escapeHtml(cfg.site.description)}">
  <meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1">
  <meta name="referrer" content="strict-origin-when-cross-origin">
  <link rel="canonical" href="${escapeHtml(origin)}/">
  <link rel="icon" type="image/webp" href="/assets/media/xicheng-logo.webp">
  <link rel="preload" href="/assets/fonts/ibm-plex-sans-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="describedby" type="text/markdown" title="Open Engineering Directory (llms.txt)" href="${escapeHtml(origin)}/llms.txt">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${escapeHtml(cfg.site.name)}">
  <meta property="og:description" content="${escapeHtml(cfg.site.description)}">
  <meta property="og:url" content="${escapeHtml(origin)}/">
  <meta property="og:image" content="${escapeHtml(ogImageUrl)}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:image" content="${escapeHtml(ogImageUrl)}">
  <style>${INLINE_CSS}</style>
  <script type="application/ld+json">
${safeJsonForHtmlScript(jsonLd)}
  </script>
</head>
<body>
  ${buildTopbarHtml(cfg, { isHome: true })}

  <section class="hero" aria-labelledby="hero-heading">
    <img class="hero-bg-img" src="${escapeHtml(heroMedia.path)}" alt="${escapeHtml(heroMedia.alt)}" width="${escapeHtml(heroMedia.width)}" height="${escapeHtml(heroMedia.height)}" fetchpriority="high" decoding="async">
    <div class="hero-scrim" aria-hidden="true"></div>
    <div class="wrap hero-inner">
      <div class="hero-copy">
        <p class="eyebrow">${escapeHtml(cfg.site.heroEyebrow)}</p>
        <h1 id="hero-heading">${escapeHtml(cfg.site.heroTitle)}</h1>
        <p class="hero-lead">${escapeHtml(cfg.site.tagline)}</p>
        <div class="hero-ctas">
          <a class="btn btn-primary" href="#standards-hubs">Explore 4 Engineering Hubs</a>
          <a class="btn btn-hero-outline" href="${escapeHtml(flagshipUrl)}" rel="nofollow noopener">Visit plastic-xc.com &rarr;</a>
        </div>
      </div>
    </div>
  </section>

  <section class="kpi-strip" aria-label="Registry coverage summary">
    <div class="wrap">
      <div class="kpi-grid">
        ${kpiHtml}
      </div>
    </div>
  </section>

  <main>
    <section class="section" id="standards-hubs" aria-labelledby="hubs-heading">
      <div class="wrap">
        <div class="section-head">
          <p class="section-eyebrow">Specialized Technical Registries</p>
          <h2 id="hubs-heading">Four Live Engineering &amp; Compliance Hubs</h2>
          <p>Select an engineering discipline to open verified standards matrices, zero-login calculation sheets, and machine-readable JSON/CSV datasets.</p>
        </div>
        <div class="connected-grid-2">
          ${activeHubCards}
        </div>
      </div>
    </section>

    <section class="section section-stone" id="manufacturing-network" aria-labelledby="footprint-heading">
      <div class="wrap">
        <div class="section-head">
          <p class="section-eyebrow">Verified OEM Entity &amp; Production Footprint</p>
          <h2 id="footprint-heading">XICHENG EP LTD Manufacturing Network &amp; Engineering Desk</h2>
          <p>Direct manufacturer since ${escapeHtml(cfg.company.founded)} supplying thermoplastic scrubbers, pickling tanks, laboratory exhaust systems, and corrosion-resistant ducting worldwide.</p>
        </div>
        <div class="connected-grid-2">
          <article class="registry-cell">
            <p class="registry-label">Corporate Entity &amp; Engineering Desk (Office Only)</p>
            <h3>${escapeHtml(cfg.company.legalName)} &mdash; Founded ${escapeHtml(cfg.company.founded)}</h3>
            <p class="registry-sub">${escapeHtml(hq.role)}</p>
            <dl class="fact-rows">
              <div class="fact-row">
                <dt>Legal Entity</dt>
                <dd>${escapeHtml(cfg.company.fullLegalName)}</dd>
              </div>
              <div class="fact-row">
                <dt>Shenzhen HQ</dt>
                <dd>${escapeHtml(hqAddress)}</dd>
              </div>
              <div class="fact-row">
                <dt>Flagship Main Site</dt>
                <dd><a href="${escapeHtml(flagshipUrl)}" rel="nofollow noopener">plastic-xc.com</a> (Full-line 20-category OEM catalog)</dd>
              </div>
              <div class="fact-row">
                <dt>Primary RFQ Desk</dt>
                <dd><a href="${escapeHtml(flagshipRfqUrl)}" rel="nofollow noopener">plastic-xc.com/contact-us/</a></dd>
              </div>
              <div class="fact-row">
                <dt>Engineering Email</dt>
                <dd><a href="mailto:${escapeHtml(cfg.company.email)}">${escapeHtml(cfg.company.email)}</a></dd>
              </div>
              <div class="fact-row">
                <dt>Phone / WhatsApp</dt>
                <dd><a href="tel:${escapeHtml(String(cfg.company.telephone || '').replace(/\s+/g, ''))}">${escapeHtml(cfg.company.telephone)}</a> (${escapeHtml(cfg.company.officeHours)})</dd>
              </div>
            </dl>
          </article>

          <article class="registry-cell">
            <p class="registry-label">Global Manufacturing &amp; Service Network</p>
            <h3>${escapeHtml(cfg.company.manufacturingSummary)}</h3>
            <p class="net-group-title">China Major Fabrication Bases (+ ${(cfg.company.regionalChinaCenters || []).join(' & ')} Centers)</p>
            <ul class="net-list">
              ${chinaBasesHtml}
            </ul>
            <p class="net-group-title">Domestic Subsidiary Network</p>
            <ul class="net-list">
              <li><strong>30+ Subsidiary Factories</strong> operating across 20+ provinces in China</li>
            </ul>
            <p class="net-group-title">Overseas Branches in Vietnam</p>
            <ul class="net-list">
              ${vnBranchesHtml}
            </ul>
            <p class="track-footnote">${escapeHtml(cfg.company.trackRecord)}</p>
          </article>
        </div>

        <div class="proof-block">
          <div class="proof-block-head">
            <h3>Workshop Fabrication, Heavy Rigging &amp; FAT Verification</h3>
            <p>Unobstructed local photography from XICHENG EP production bays and hydrostatic test yards.</p>
          </div>
          <div class="proof-grid">
            ${galleryHtml}
          </div>
        </div>
      </div>
    </section>

    <section class="section" id="certifications" aria-labelledby="cert-heading">
      <div class="wrap">
        <div class="section-head">
          <p class="section-eyebrow">Quality Assurance &amp; Execution Standards</p>
          <h2 id="cert-heading">11-Certification Compliance Ledger</h2>
          <p>Verified live certifications and thermoplastic fabrication execution standards maintained by XICHENG EP LTD across export deliveries.</p>
        </div>
        <p class="swipe-cue">&larr; Swipe table horizontally &rarr;</p>
        <div class="spec-table-wrap" tabindex="0" role="region" aria-label="11-Certification Compliance Ledger">
          <table class="spec-table">
            <thead>
              <tr>
                <th scope="col">Code / Program</th>
                <th scope="col">Credential / Standard</th>
                <th scope="col" class="num-col">Count</th>
                <th scope="col">Verified Engineering Scope</th>
                <th scope="col">Status</th>
              </tr>
            </thead>
            <tbody>
              ${certRowsHtml}
            </tbody>
          </table>
        </div>
        <p class="ledger-note">Total active certifications: 11 (CE &times;4, ISO 9001, ISO 14001, Material Test Reports &times;4, RoHS / UL94 V-0). Current certificate copies and batch MTC documentation are provided upon EPC pre-qualification request.</p>
      </div>
    </section>

    <section class="section section-stone" id="companion-tools" aria-labelledby="tools-heading">
      <div class="wrap">
        <div class="section-head">
          <p class="section-eyebrow">Open-Source Engineering Ecosystem</p>
          <h2 id="tools-heading">Companion Calculation &amp; Chemical Resistance Repositories</h2>
          <p>Neutral open-source engineering libraries referenced unidirectionally across our standards hubs for packed-bed hydraulics and polymer compatibility.</p>
        </div>
        <div class="connected-grid-2">
          ${companionCards}
        </div>
      </div>
    </section>
  </main>

  ${buildFooterHtml(cfg)}
  ${MOBILE_NAV_SCRIPT}
</body>
</html>
`;
}

function build404Html(cfg) {
  const origin = cfg.origin.replace(/\/+$/, '');
  const jsonLd = buildJsonLd(cfg, true);
  const hubButtons = cfg.activeHubs
    .map((h) => `<a class="btn btn-outline" href="${escapeHtml(h.url)}">${escapeHtml(h.name)}</a>`)
    .join('\n          ');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
  <title>404 Not Found | ${escapeHtml(cfg.site.shortName)}</title>
  <meta name="description" content="Requested resource not found on ${escapeHtml(cfg.owner)}.github.io. Navigate to the XICHENG EP open engineering directory or one of the four live compliance hubs.">
  <meta name="robots" content="noindex, follow">
  <meta name="referrer" content="strict-origin-when-cross-origin">
  <link rel="canonical" href="${escapeHtml(origin)}/404.html">
  <link rel="icon" type="image/webp" href="/assets/media/xicheng-logo.webp">
  <link rel="preload" href="/assets/fonts/ibm-plex-sans-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="describedby" type="text/markdown" href="${escapeHtml(origin)}/llms.txt">
  <style>${INLINE_CSS}</style>
  <script type="application/ld+json">
${safeJsonForHtmlScript(jsonLd)}
  </script>
</head>
<body>
  ${buildTopbarHtml(cfg, { isHome: false })}
  <main class="wrap not-found-wrap">
    <section class="not-found-card">
      <p class="section-eyebrow">HTTP 404</p>
      <h1>Engineering Resource Not Found</h1>
      <p>The requested path does not exist at host root. Return to the main directory or jump directly to one of our four active engineering hubs:</p>
      <div class="not-found-actions">
        <a class="btn btn-primary" href="/">Engineering Standards Directory &rarr;</a>
        ${hubButtons}
        <a class="btn btn-outline" href="/llms.txt">llms.txt Index</a>
      </div>
    </section>
  </main>
  ${buildFooterHtml(cfg)}
  ${MOBILE_NAV_SCRIPT}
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
    `- [Host-Root robots.txt](${origin}/robots.txt): RFC 9309 allowlist for all 16 AI & search crawlers plus all 5 Sitemaps.`,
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

async function selfValidateOutputs(files, cfg) {
  const forbidden = [
    /jun(?:e)?\.?\s+11,\s*2025/i,
    /alibaba[\s_-]*sgs/i,
    /\b56\s*(?:m²|m2)\b(?!\s*\/)/i,
    /made-in-china\.com/i,
    /\bbao['’ -]?an\b/i,
    /\+518000\b/,
    /youtube\.com\/@XichengEP/i,
    /xicheng02310-wq/i,
    /fonts\.googleapis\.com|fonts\.gstatic\.com|cdn\.jsdelivr\.net|unpkg\.com/i,
  ];
  const siblingDomains = ['air-emissions.com', 'pickling-tank.com', 'xicheng-lab.com', 'plastic-xc.com'];
  const origin = cfg.origin.replace(/\/+$/, '');

  const sitemapMatches = files['robots.txt'].match(/^Sitemap:\s*https:\/\/[^\r\n]+/gm) || [];
  const expectedSitemaps = 1 + cfg.activeHubs.length;
  if (sitemapMatches.length !== expectedSitemaps) {
    throw new Error(`Expected ${expectedSitemaps} Sitemaps in robots.txt, found ${sitemapMatches.length}`);
  }
  for (const line of sitemapMatches) {
    if (!line.startsWith(`Sitemap: ${origin}/`)) {
      throw new Error(`Sitemap host mismatch in robots.txt: ${line}`);
    }
  }
  if (Buffer.byteLength(files['llms.txt']) >= 10240) {
    throw new Error(`llms.txt exceeds 10 KB (${Buffer.byteLength(files['llms.txt'])} bytes)`);
  }

  const referencedLocalAssets = new Set();

  for (const [name, content] of Object.entries(files)) {
    for (const rx of forbidden) {
      if (rx.test(content)) {
        throw new Error(`Redline or forbidden leak in root-hub/dist/${name}: matched ${rx}`);
      }
    }
    if (name.endsWith('.html')) {
      const m = content.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
      if (!m) throw new Error(`Missing JSON-LD in root-hub/dist/${name}`);
      const parsed = JSON.parse(m[1]);
      const org = (parsed['@graph'] || []).find((n) => n['@type'] === 'Organization');
      if (org?.url !== 'https://plastic-xc.com') {
        throw new Error(`Organization.url must be https://plastic-xc.com in ${name}`);
      }
      const expectedLogoUrl = `${origin}/assets/media/xicheng-logo.webp`;
      if (org?.logo?.url !== expectedLogoUrl || org?.logo?.width !== 250 || org?.logo?.height !== 250) {
        throw new Error(`Organization.logo missing or invalid in ${name}`);
      }
      if (!content.includes('<link rel="icon" type="image/webp" href="/assets/media/xicheng-logo.webp">')) {
        throw new Error(`Missing favicon <link rel="icon"> in ${name}`);
      }
      if (!content.includes('href="/assets/fonts/ibm-plex-sans-latin-wght-normal.woff2"')) {
        throw new Error(`Missing IBM Plex Sans preload in ${name}`);
      }
      for (const s of org?.sameAs || []) {
        if (siblingDomains.some((d) => String(s).toLowerCase().includes(d))) {
          throw new Error(`Forbidden sibling sameAs in root-hub/dist/${name}: ${s}`);
        }
      }
      // Verify zero external <img> hotlinks & non-empty alt
      for (const imgM of content.matchAll(/<img\b([^>]*)>/gi)) {
        const attrs = imgM[1];
        const srcM = attrs.match(/\bsrc="([^"]+)"/i);
        const altM = attrs.match(/\balt="([^"]*)"/i);
        if (!altM || !altM[1].trim()) {
          throw new Error(`Empty or missing alt on <img> in ${name}`);
        }
        if (!srcM || /^https?:\/\//i.test(srcM[1]) || srcM[1].startsWith('//')) {
          throw new Error(`Forbidden external <img> hotlink in ${name}: ${srcM ? srcM[1] : '(missing src)'}`);
        }
        referencedLocalAssets.add(srcM[1].replace(/^\/+/, ''));
      }
      // Verify anti-PBN nofollow on commercial links inside <footer>
      const footMatch = content.match(/<footer[\s\S]*?<\/footer>/i);
      if (footMatch) {
        const links = [...footMatch[0].matchAll(/<a\b([^>]*)>/gi)];
        for (const l of links) {
          const attrs = l[1];
          const hrefM = attrs.match(/href="([^"]+)"/i);
          if (hrefM && siblingDomains.some((d) => hrefM[1].toLowerCase().includes(d))) {
            const relM = attrs.match(/rel="([^"]+)"/i);
            if (!relM || !/\bnofollow\b/i.test(relM[1])) {
              throw new Error(`Commercial footer link missing rel="nofollow" in ${name}: ${hrefM[1]}`);
            }
          }
        }
      }
      if (name === '404.html' && !/content="noindex,\s*follow"/i.test(content)) {
        throw new Error('404.html must include <meta name="robots" content="noindex, follow">');
      }
    }
  }

  // Verify all self-hosted WOFF2 fonts & all referenced local images exist in dist/
  for (const fontRel of REQUIRED_FONTS) {
    const info = await stat(path.join(DIST_DIR, fontRel)).catch(() => null);
    if (!info || !info.isFile() || info.size === 0) {
      throw new Error(`Self-hosted font missing or empty in dist: ${fontRel}`);
    }
  }
  for (const assetRel of referencedLocalAssets) {
    const info = await stat(path.join(DIST_DIR, assetRel)).catch(() => null);
    if (!info || !info.isFile() || info.size === 0) {
      throw new Error(`Referenced local image missing or empty in dist: ${assetRel}`);
    }
  }
}

async function main() {
  const cfg = JSON.parse(await readFile(CONFIG_PATH, 'utf8'));
  await rm(DIST_DIR, { recursive: true, force: true });
  await mkdir(DIST_DIR, { recursive: true });

  const copiedAssets = await copyDirRecursive(ASSETS_SRC_DIR, path.join(DIST_DIR, 'assets'));

  const outputs = {
    'index.html': buildIndexHtml(cfg),
    '404.html': build404Html(cfg),
    'robots.txt': buildRobotsTxt(cfg),
    'llms.txt': buildLlmsTxt(cfg),
    'sitemap.xml': buildSitemapXml(cfg),
    '.nojekyll': '',
  };

  await Promise.all(
    Object.entries(outputs).map(([rel, body]) => writeFile(path.join(DIST_DIR, rel), body, 'utf8'))
  );

  await selfValidateOutputs(outputs, cfg);

  console.log(
    `[root-hub] Built ${Object.keys(outputs).length} text files + ${copiedAssets} asset(s) into ${DIST_DIR} for ${cfg.origin}/ (activeHubs=${cfg.activeHubs.length}, bots=${cfg.aiBotsAllowed.length})`
  );
}

main().catch((err) => {
  console.error(`[root-hub] FATAL: ${err.stack || err.message}`);
  process.exit(1);
});
