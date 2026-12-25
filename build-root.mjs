#!/usr/bin/env node
/**
 * Standalone zero-dependency builder for host-root GitHub Pages flagship portal:
 * https://xicheng02310-wq.github.io/
 *
 * Emits into ./dist:
 *   - index.html  (Flagship Industrial B2B Engineering Portal + valid anti-PBN JSON-LD)
 *   - assets/**   (Copied local verified WebP photography, skipping OS desktop.ini)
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

const BRAND_MARK_LOGO = `<span class="brand-mark-logo"><img src="/assets/media/xicheng-logo.webp" alt="XICHENG EP LTD logo" width="34" height="34" decoding="async" fetchpriority="high"></span>`;

const INLINE_CSS = `:root{
  --navy-950:#0b1628;
  --navy-900:#0d1b30;
  --navy-850:#10243e;
  --navy-800:#132c4c;
  --bg:#f4f6f9;
  --surface:#ffffff;
  --surface-subtle:#eef2f7;
  --ink:#0f1c2e;
  --ink-secondary:#334155;
  --ink-muted:#526277;
  --border:#d6e0eb;
  --border-strong:#bcc9d9;
  --accent:#0284c7;
  --accent-bright:#38bdf8;
  --accent-hover:#0369a1;
  --container-max:1320px;
  --section-py:clamp(2.75rem,4vw,4rem);
  --font-sans:system-ui,-apple-system,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif;
  --font-mono:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;
}
*,*::before,*::after{box-sizing:border-box}
html{font-size:100%;scroll-behavior:smooth;scroll-padding-top:76px;overflow-x:clip;max-width:100%}
body{margin:0;font-family:var(--font-sans);color:var(--ink);background:var(--bg);line-height:1.6;overflow-x:clip;max-width:100%;-webkit-font-smoothing:antialiased}
img{max-width:100%;height:auto;display:block}
a{color:var(--accent-hover);text-decoration-thickness:1px;text-underline-offset:3px}
a:focus-visible,summary:focus-visible{outline:2px solid var(--accent-bright);outline-offset:2px}
.sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
.wrap{width:100%;max-width:var(--container-max);margin:0 auto;padding:0 clamp(1rem,2.4vw,2rem)}

/* Executive Topbar */
.topbar{position:sticky;top:0;z-index:40;background:rgba(11,22,40,0.95);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border-bottom:1px solid rgba(255,255,255,0.1);min-height:64px;display:flex;align-items:center}
.topbar-row{display:flex;align-items:center;justify-content:space-between;gap:1rem;min-height:64px}
.brand{display:inline-flex;align-items:center;gap:0.7rem;text-decoration:none;color:#f8fafc;min-width:0;flex-shrink:0}
.brand-mark-logo{display:inline-flex;align-items:center;justify-content:center;width:40px;height:40px;padding:3px;background:#ffffff;border-radius:7px;border:1px solid rgba(255,255,255,0.28);box-shadow:0 2px 8px rgba(2,6,23,0.38);overflow:hidden;flex-shrink:0}
.brand-mark-logo img{width:100%;height:100%;object-fit:contain;display:block}
.brand-text{display:flex;flex-direction:column;line-height:1.15;min-width:0}
.brand-name{font-weight:800;font-size:0.98rem;letter-spacing:0.04em;color:#f8fafc;white-space:nowrap}
.brand-sub{font-family:var(--font-mono);font-size:0.72rem;letter-spacing:0.05em;text-transform:uppercase;color:#94a3b8;white-space:nowrap}
.topbar-nav{display:flex;align-items:center;gap:1.75rem}
.topbar-nav a{color:#cbd5e1;text-decoration:none;font-size:0.9rem;font-weight:500;white-space:nowrap;transition:color .15s ease}
.topbar-nav a:hover{color:#ffffff}
.topbar-actions{display:flex;align-items:center;gap:0.75rem;flex-shrink:0}
.btn-top-cta{display:inline-flex;align-items:center;gap:0.4rem;padding:0.5rem 0.95rem;border-radius:4px;background:var(--accent);border:1px solid rgba(56,189,248,0.45);color:#ffffff;font-size:0.86rem;font-weight:600;text-decoration:none;white-space:nowrap;min-block-size:40px;transition:background .15s ease,transform .15s ease}
.btn-top-cta:hover{background:var(--accent-hover);color:#ffffff}

/* Zero-JS Accessible Mobile Menu */
.mobile-nav{display:none;position:relative}
.mobile-nav summary{list-style:none;display:inline-flex;align-items:center;justify-content:center;gap:0.4rem;padding:0.45rem 0.85rem;min-block-size:42px;border-radius:4px;border:1px solid rgba(255,255,255,0.22);background:rgba(255,255,255,0.06);color:#f8fafc;font-size:0.86rem;font-weight:600;cursor:pointer;user-select:none}
.mobile-nav summary::-webkit-details-marker{display:none}
.mobile-nav-panel{position:absolute;right:0;top:calc(100% + 10px);width:min(280px,calc(100vw - 24px));background:#0d1b30;border:1px solid rgba(255,255,255,0.16);border-radius:6px;padding:0.75rem;box-shadow:0 20px 44px rgba(2,6,23,0.65);display:flex;flex-direction:column;gap:0.35rem;z-index:60}
.mobile-nav-panel a{display:flex;align-items:center;justify-content:space-between;padding:0.65rem 0.75rem;min-block-size:44px;border-radius:4px;color:#e2e8f0;text-decoration:none;font-size:0.92rem;font-weight:500}
.mobile-nav-panel a:hover{background:rgba(255,255,255,0.08);color:#ffffff}
.mobile-nav-panel a.mobile-cta{margin-top:0.35rem;background:var(--accent);color:#ffffff;font-weight:600;justify-content:center}

/* Dark-Navy Industrial Cinema Split Hero */
.hero{position:relative;color:#f8fafc;background:
  linear-gradient(rgba(148,163,184,0.055) 1px,transparent 1px),
  linear-gradient(90deg,rgba(148,163,184,0.055) 1px,transparent 1px),
  linear-gradient(135deg,#0b1628 0%,#10243e 60%,#132c4c 100%);
  background-size:36px 36px,36px 36px,100% 100%;
  padding:clamp(2.5rem,4.4vw,4.25rem) 0 clamp(2.25rem,3.6vw,3.5rem);
}
.hero-grid{display:grid;grid-template-columns:minmax(0,1.12fr) minmax(0,0.98fr);gap:clamp(1.75rem,3.4vw,3.5rem);align-items:center}
.hero-copy{min-width:0}
.hero-eyebrow{display:inline-flex;align-items:center;gap:0.55rem;font-family:var(--font-mono);font-size:0.785rem;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:var(--accent-bright);margin:0 0 0.9rem}
.hero-eyebrow::before{content:"";width:18px;height:2px;background:var(--accent-bright);flex-shrink:0}
.hero h1{margin:0 0 1rem;font-size:clamp(1.85rem,3.1vw,2.75rem);line-height:1.15;letter-spacing:-0.02em;font-weight:800;color:#ffffff;text-wrap:balance}
.hero-lead{margin:0 0 1.6rem;max-width:58ch;font-size:clamp(0.98rem,1.15vw,1.08rem);line-height:1.62;color:#cbd5e1}
.hero-ctas{display:flex;flex-wrap:wrap;gap:0.8rem;align-items:center}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:0.45rem;padding:0.72rem 1.25rem;min-block-size:46px;border-radius:4px;font-size:0.92rem;font-weight:600;text-decoration:none;cursor:pointer;transition:background .15s ease,border-color .15s ease,color .15s ease}
.btn-primary{background:var(--accent);border:1px solid rgba(56,189,248,0.45);color:#ffffff}
.btn-primary:hover{background:var(--accent-hover);color:#ffffff}
.btn-ghost{background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.28);color:#f8fafc}
.btn-ghost:hover{background:rgba(255,255,255,0.14);border-color:rgba(255,255,255,0.45);color:#ffffff}

/* Full-Bleed 16:10 Dark-Cinema Proof Card */
.hero-media-card{position:relative;margin:0;aspect-ratio:16/10;border-radius:5px;overflow:hidden;border:1px solid rgba(255,255,255,0.15);background:#08101e;box-shadow:0 24px 48px -18px rgba(2,6,23,0.75);min-width:0}
.hero-media-card img{width:100%;height:100%;object-fit:cover;object-position:center 46%}
.hero-media-scrim{position:absolute;inset:0;background:linear-gradient(180deg,rgba(11,22,40,0.22) 0%,rgba(11,22,40,0.08) 42%,rgba(11,22,40,0.9) 100%);pointer-events:none}
.hero-media-tag{position:absolute;top:0.85rem;left:0.85rem;z-index:2;font-family:var(--font-mono);font-size:0.74rem;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:#f1f5f9;background:rgba(11,22,40,0.74);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);border:1px solid rgba(255,255,255,0.2);padding:0.32rem 0.62rem;border-radius:3px}
.hero-media-caption{position:absolute;left:0;right:0;bottom:0;z-index:2;padding:1rem 1.1rem;display:flex;flex-direction:column;gap:0.2rem}
.hero-media-title{font-size:0.96rem;font-weight:700;color:#ffffff;line-height:1.25}
.hero-media-spec{font-family:var(--font-mono);font-size:0.78rem;color:#cbd5e1;line-height:1.35}

/* Seamless 4-KPI Bar */
.kpi-strip{background:var(--navy-900);border-top:1px solid rgba(255,255,255,0.1);border-bottom:1px solid rgba(255,255,255,0.1)}
.kpi-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr))}
.kpi-tile{padding:1.2rem 1.25rem;display:flex;flex-direction:column;gap:0.2rem;min-width:0;border-right:1px solid rgba(255,255,255,0.09)}
.kpi-tile:last-child{border-right:none}
.kpi-value{font-size:clamp(1.55rem,2.2vw,2rem);font-weight:800;font-variant-numeric:tabular-nums;color:#ffffff;line-height:1.1;letter-spacing:-0.02em}
.kpi-label{font-size:0.84rem;font-weight:500;color:#cbd5e1;line-height:1.3}

/* Sections */
.section{padding:var(--section-py) 0}
.section-surface{background:var(--surface);border-top:1px solid var(--border);border-bottom:1px solid var(--border)}
.section-head{margin-bottom:1.75rem;max-width:72ch}
.section-eyebrow{margin:0 0 0.35rem;font-family:var(--font-mono);font-size:0.785rem;font-weight:700;letter-spacing:0.07em;text-transform:uppercase;color:var(--accent-hover)}
.section-head h2{margin:0 0 0.45rem;font-size:clamp(1.38rem,2vw,1.75rem);line-height:1.22;letter-spacing:-0.015em;color:var(--ink)}
.section-head p{margin:0;color:var(--ink-secondary);font-size:0.96rem}

/* Balanced 2x2 Whole-Card Clickable Portal Grid */
.hubs-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1.35rem}
.hub-card{position:relative;display:flex;flex-direction:column;min-width:0;background:var(--surface);border:1px solid var(--border);border-top:3px solid var(--hub-accent,#0284c7);border-radius:5px;padding:1.45rem 1.5rem 1.25rem;box-shadow:0 1px 2px rgba(15,28,46,0.04);transition:border-color .16s ease,box-shadow .16s ease,transform .16s ease}
.hub-card:hover{border-color:var(--border-strong);border-top-color:var(--hub-accent,#0284c7);box-shadow:0 14px 28px -16px rgba(15,28,46,0.24);transform:translateY(-2px)}
.hub-card-top{display:flex;align-items:center;justify-content:space-between;gap:0.65rem;flex-wrap:wrap;margin-bottom:0.8rem}
.hub-badge{display:inline-flex;align-items:center;font-family:var(--font-mono);font-size:0.74rem;font-weight:700;letter-spacing:0.04em;padding:0.2rem 0.55rem;border-radius:3px;color:var(--hub-accent,#0284c7);background:var(--surface-subtle);background:color-mix(in srgb,var(--hub-accent,#0284c7) 10%,#ffffff);border:1px solid var(--border);border-color:color-mix(in srgb,var(--hub-accent,#0284c7) 26%,#ffffff)}
.hub-domain{font-family:var(--font-mono);font-size:0.78rem;color:var(--ink-muted)}
.hub-title{margin:0 0 0.55rem;font-size:1.18rem;line-height:1.3;font-weight:750;color:var(--ink)}
.card-stretched-link{color:inherit;text-decoration:none}
.card-stretched-link::after{content:"";position:absolute;inset:0;z-index:1}
.hub-card:hover .card-stretched-link{color:var(--hub-accent,#0284c7)}
.hub-summary{margin:0 0 1rem;color:var(--ink-secondary);font-size:0.93rem;line-height:1.58}
.chip-row{display:flex;flex-wrap:wrap;gap:0.45rem;margin-bottom:1.15rem}
.chip{display:inline-flex;align-items:center;font-family:var(--font-mono);font-size:0.76rem;font-weight:500;color:var(--ink-secondary);background:var(--surface-subtle);border:1px solid var(--border);padding:0.2rem 0.55rem;border-radius:3px}
.hub-card-foot{margin-top:auto;padding-top:0.9rem;border-top:1px solid #e6ecf3;display:flex;align-items:center;justify-content:space-between;gap:0.75rem;flex-wrap:wrap}
.hub-cta-label{font-size:0.9rem;font-weight:700;color:var(--hub-accent,#0284c7)}
.hub-sec-link{position:relative;z-index:2;font-family:var(--font-mono);font-size:0.78rem;font-weight:600;color:var(--ink-secondary);text-decoration:none;padding:0.32rem 0.62rem;border-radius:3px;border:1px solid var(--border);background:var(--bg);transition:background .15s ease,border-color .15s ease,color .15s ease}
.hub-sec-link:hover{background:var(--surface-subtle);border-color:var(--border-strong);color:var(--ink)}

/* Manufacturing Network & Companion Tools 2-Col Grids */
.two-col-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1.35rem}
.info-card{background:var(--surface);border:1px solid var(--border);border-radius:5px;padding:1.45rem 1.5rem;display:flex;flex-direction:column;min-width:0}
.section-surface .info-card{background:#f8fafc}
.info-tag{display:inline-flex;align-self:flex-start;font-family:var(--font-mono);font-size:0.74rem;font-weight:700;letter-spacing:0.05em;text-transform:uppercase;color:var(--accent-hover);background:#e0f2fe;border:1px solid #bae6fd;padding:0.2rem 0.55rem;border-radius:3px;margin-bottom:0.75rem}
.info-card h3{margin:0 0 0.45rem;font-size:1.12rem;line-height:1.3;color:var(--ink)}
.info-note{margin:0 0 1rem;font-size:0.86rem;font-weight:600;color:var(--ink-muted)}
.fact-dl{margin:0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0.85rem 1rem}
.fact-dl>div{min-width:0}
.fact-dl dt{font-family:var(--font-mono);font-size:0.72rem;font-weight:700;letter-spacing:0.05em;text-transform:uppercase;color:var(--ink-muted);margin-bottom:0.15rem}
.fact-dl dd{margin:0;font-size:0.9rem;color:var(--ink);overflow-wrap:anywhere}
.fact-dl .fact-span-2{grid-column:1/-1}
.net-list{margin:0.25rem 0 0;padding-left:1.15rem;color:var(--ink-secondary);font-size:0.9rem;display:grid;gap:0.35rem}
.net-subhead{margin:0.95rem 0 0.35rem;font-family:var(--font-mono);font-size:0.74rem;font-weight:700;letter-spacing:0.05em;text-transform:uppercase;color:var(--accent-hover)}
.track-bar{margin-top:auto;padding-top:0.95rem;border-top:1px solid var(--border);font-family:var(--font-mono);font-size:0.79rem;color:var(--ink-secondary);line-height:1.5}

.tool-card{position:relative;display:flex;flex-direction:column;min-width:0;background:var(--surface);border:1px solid var(--border);border-radius:5px;padding:1.35rem 1.45rem;transition:border-color .15s ease,box-shadow .15s ease,transform .15s ease}
.tool-card:hover{border-color:var(--border-strong);box-shadow:0 10px 24px -16px rgba(15,28,46,0.22);transform:translateY(-2px)}
.tool-card h3{margin:0 0 0.45rem;font-size:1.08rem;color:var(--ink)}
.tool-card p{margin:0 0 1rem;font-size:0.92rem;color:var(--ink-secondary)}
.tool-card-foot{margin-top:auto;font-size:0.86rem;font-weight:700;color:var(--accent-hover)}

/* WCAG AAA Dark-Navy Footer (>= 11:1 Contrast) */
.site-footer{background:var(--navy-950);color:#e2e8f0;border-top:3px solid var(--accent);padding:clamp(2.5rem,4vw,3.5rem) 0 2rem;font-size:0.88rem}
.site-footer a{color:#e2e8f0;text-decoration:none;transition:color .15s ease}
.site-footer a:hover{color:#ffffff;text-decoration:underline}
.footer-grid{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr) minmax(0,1fr);gap:2rem;padding-bottom:2rem;border-bottom:1px solid rgba(255,255,255,0.12)}
.footer-col{min-width:0}
.footer-brand-lockup{display:inline-flex;align-items:center;gap:0.65rem;margin-bottom:0.75rem}
.footer-brand-lockup .footer-heading{margin:0;font-size:0.9rem;color:#ffffff}
.footer-logo-badge{display:inline-flex;align-items:center;justify-content:center;width:34px;height:34px;padding:2px;background:#ffffff;border-radius:6px;border:1px solid rgba(255,255,255,0.24);box-shadow:0 1px 4px rgba(2,6,23,0.35);overflow:hidden;flex-shrink:0}
.footer-logo-badge img{width:100%;height:100%;object-fit:contain;display:block}
.footer-heading{margin:0 0 0.75rem;font-family:var(--font-mono);font-size:0.78rem;font-weight:700;letter-spacing:0.07em;text-transform:uppercase;color:#f8fafc}
.footer-copy{margin:0 0 0.6rem;color:#cbd5e1;line-height:1.58}
.footer-list{list-style:none;padding:0;margin:0;display:grid;gap:0.45rem}
.footer-list a{color:#cbd5e1}
.footer-list a:hover{color:#ffffff}
.footer-list .footer-desc{color:#cbd5e1;opacity:0.9}
.machine-strip{padding-top:1.35rem;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:0.75rem 1.25rem}
.machine-label{font-family:var(--font-mono);font-size:0.76rem;font-weight:700;letter-spacing:0.05em;text-transform:uppercase;color:#cbd5e1}
.machine-links{display:flex;flex-wrap:wrap;gap:0.5rem 0.9rem;align-items:center}
.machine-links a{font-family:var(--font-mono);font-size:0.8rem;color:#e2e8f0;padding:0.24rem 0.55rem;border-radius:3px;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.14)}
.machine-links a:hover{background:rgba(56,189,248,0.16);border-color:rgba(56,189,248,0.45);color:#ffffff;text-decoration:none}

/* 404 Layout */
.not-found-wrap{padding:clamp(3rem,6vw,5rem) 0}
.not-found-card{max-width:680px;background:var(--surface);border:1px solid var(--border);border-top:3px solid var(--accent);border-radius:5px;padding:clamp(1.5rem,3vw,2.5rem)}
.not-found-card h1{margin:0 0 0.65rem;font-size:clamp(1.5rem,2.4vw,2rem);color:var(--ink)}
.not-found-actions{display:flex;flex-wrap:wrap;gap:0.65rem;margin-top:1.35rem}
.not-found-actions .btn-outline{background:var(--bg);border:1px solid var(--border-strong);color:var(--ink)}
.not-found-actions .btn-outline:hover{background:var(--surface-subtle);color:var(--ink)}

/* Responsive Breakpoints */
@media (max-width:1024px){
  .hero-grid{grid-template-columns:1fr}
  .hero-media-card{max-width:720px}
}
@media (max-width:860px){
  .topbar-nav,.topbar-actions{display:none}
  .mobile-nav{display:block}
  .hubs-grid,.two-col-grid,.footer-grid{grid-template-columns:1fr}
}
@media (max-width:768px){
  html{font-size:93.75%}
  .kpi-grid{grid-template-columns:repeat(2,minmax(0,1fr))}
  .kpi-tile{border-bottom:1px solid rgba(255,255,255,0.09)}
  .kpi-tile:nth-child(2n){border-right:none}
  .kpi-tile:nth-last-child(-n+2){border-bottom:none}
  .fact-dl{grid-template-columns:1fr}
  .hero-ctas .btn{flex:1 1 160px}
}
@media (max-width:420px){
  .brand-sub{font-size:0.68rem}
  .hub-card{padding:1.2rem 1.1rem}
  .info-card{padding:1.2rem 1.1rem}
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

function buildTopbarHtml(cfg) {
  const flagshipUrl = cfg.company.flagshipUrl || 'https://plastic-xc.com';
  return `<header class="topbar">
    <div class="wrap topbar-row">
      <a class="brand" href="/">
        ${BRAND_MARK_LOGO}
        <span class="brand-text">
          <span class="brand-name">${escapeHtml(cfg.site.shortName || 'XICHENG EP')}</span>
          <span class="brand-sub">${escapeHtml(cfg.site.navTagline || 'Engineering Standards')}</span>
        </span>
      </a>
      <nav class="topbar-nav" aria-label="Primary">
        <a href="/#standards-hubs">Standards Hubs</a>
        <a href="/#manufacturing-network">Manufacturing Network</a>
        <a href="${escapeHtml(flagshipUrl)}" rel="nofollow noopener">Main Site</a>
      </nav>
      <div class="topbar-actions">
        <a class="btn-top-cta" href="${escapeHtml(flagshipUrl)}" rel="nofollow noopener">plastic-xc.com &rarr;</a>
      </div>
      <details class="mobile-nav">
        <summary aria-label="Open navigation menu">&#9776; Menu</summary>
        <nav class="mobile-nav-panel" aria-label="Mobile navigation">
          <a href="/#standards-hubs">Standards Hubs <span>&rarr;</span></a>
          <a href="/#manufacturing-network">Manufacturing Network <span>&rarr;</span></a>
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
            <span class="footer-logo-badge"><img src="/assets/media/xicheng-logo.webp" alt="XICHENG EP LTD logo" width="30" height="30" decoding="async"></span>
            <h2 class="footer-heading">${escapeHtml(cfg.company.legalName)}</h2>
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

      <div class="machine-strip" aria-label="Machine-readable index">
        <span class="machine-label">Machine-Readable Index (5 Sitemaps &middot; 16 AI Crawlers)</span>
        <div class="machine-links">
          <a href="/llms.txt">llms.txt</a>
          <a href="/robots.txt">robots.txt</a>
          <a href="/sitemap.xml">sitemap.xml</a>
        </div>
      </div>
    </div>
  </footer>`;
}

function buildIndexHtml(cfg) {
  const origin = cfg.origin.replace(/\/+$/, '');
  const hq = cfg.company.headquarters;
  const hqAddress = `${hq.streetAddress}, ${hq.addressLocality}, ${hq.addressRegion} ${hq.postalCode}, China`;
  const flagshipUrl = cfg.company.flagshipUrl || 'https://plastic-xc.com';
  const flagshipRfqUrl = cfg.company.flagshipRfqUrl || 'https://plastic-xc.com/contact-us/';
  const heroMedia = cfg.heroMedia || {
    path: '/assets/media/manufacturing-base-aerial.webp',
    width: 1280,
    height: 720,
    badge: 'DIRECT OEM · EST. 2009',
    title: 'XICHENG EP Manufacturing Network',
    caption: '4 China Production Bases · 30+ Factories · 2 Vietnam Branches',
    alt: 'Aerial view of the XICHENG EP LTD industrial thermoplastic manufacturing base and export dispatch yard',
  };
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
    .map((h) => {
      const chips = (h.chips || [])
        .slice(0, 3)
        .map((c) => `<span class="chip">${escapeHtml(c)}</span>`)
        .join('');
      return `<article class="hub-card" style="--hub-accent:${escapeHtml(h.accent || '#0284c7')}">
          <div class="hub-card-top">
            <span class="hub-badge">${escapeHtml(h.badge || 'LIVE HUB')}</span>
            <span class="hub-domain">${escapeHtml(h.domainLabel || '')}</span>
          </div>
          <h3 class="hub-title"><a class="card-stretched-link" href="${escapeHtml(h.url)}">${escapeHtml(h.name)}</a></h3>
          <p class="hub-summary">${escapeHtml(h.shortSummary || h.summary)}</p>
          <div class="chip-row">${chips}</div>
          <div class="hub-card-foot">
            <span class="hub-cta-label">Open Engineering Hub &rarr;</span>
            <a class="hub-sec-link" href="${escapeHtml(h.standardsUrl)}">Standards &amp; Tool &rarr;</a>
          </div>
        </article>`;
    })
    .join('\n        ');

  const chinaBasesHtml = cfg.company.majorChinaBases
    .map((b) => `<li><strong>${escapeHtml(b.city)}, ${escapeHtml(b.province)}</strong> (China)</li>`)
    .join('\n            ');

  const vnBranchesHtml = cfg.company.overseasBranches
    .map(
      (ob) =>
        `<li><strong>${escapeHtml(ob.name)}</strong> &mdash; ${escapeHtml(ob.address)}${
          ob.established ? ` (est. ${escapeHtml(ob.established)})` : ''
        }</li>`
    )
    .join('\n            ');

  const companionCards = cfg.companionTools
    .map(
      (t) => `<article class="tool-card">
          <span class="info-tag">${escapeHtml(t.role)}</span>
          <h3><a class="card-stretched-link" href="${escapeHtml(t.url)}" rel="noopener noreferrer">${escapeHtml(t.name)}</a></h3>
          <p>${escapeHtml(t.description)}</p>
          <span class="tool-card-foot">Open Repository on GitHub &rarr;</span>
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
  ${buildTopbarHtml(cfg)}

  <section class="hero" aria-labelledby="hero-heading">
    <div class="wrap hero-grid">
      <div class="hero-copy">
        <p class="hero-eyebrow">${escapeHtml(cfg.site.heroEyebrow || 'XICHENG EP LTD · OPEN ENGINEERING REGISTRY')}</p>
        <h1 id="hero-heading">${escapeHtml(cfg.site.heroTitle || cfg.site.name)}</h1>
        <p class="hero-lead">${escapeHtml(cfg.site.tagline)}</p>
        <div class="hero-ctas">
          <a class="btn btn-primary" href="#standards-hubs">Explore 4 Engineering Hubs &darr;</a>
          <a class="btn btn-ghost" href="${escapeHtml(flagshipUrl)}" rel="nofollow noopener">Visit Flagship Main Site &rarr;</a>
        </div>
      </div>
      <figure class="hero-media-card">
        <img src="${escapeHtml(heroMedia.path)}" alt="${escapeHtml(heroMedia.alt)}" width="${escapeHtml(heroMedia.width)}" height="${escapeHtml(heroMedia.height)}" fetchpriority="high" decoding="async">
        <div class="hero-media-scrim" aria-hidden="true"></div>
        <span class="hero-media-tag">${escapeHtml(heroMedia.badge)}</span>
        <figcaption class="hero-media-caption">
          <span class="hero-media-title">${escapeHtml(heroMedia.title)}</span>
          <span class="hero-media-spec">${escapeHtml(heroMedia.caption)}</span>
        </figcaption>
      </figure>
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
          <p>Select a discipline to access verified engineering standards, interactive zero-login calculators, and open JSON/CSV datasets.</p>
        </div>
        <div class="hubs-grid">
          ${activeHubCards}
        </div>
      </div>
    </section>

    <section class="section section-surface" id="manufacturing-network" aria-labelledby="footprint-heading">
      <div class="wrap">
        <div class="section-head">
          <p class="section-eyebrow">Verified OEM Entity &amp; Production Footprint</p>
          <h2 id="footprint-heading">XICHENG EP LTD Manufacturing Network &amp; Engineering Desk</h2>
          <p>Direct manufacturer since ${escapeHtml(cfg.company.founded)} delivering thermoplastic scrubbers, pickling tanks, laboratory exhaust systems, and corrosion-resistant ducting globally.</p>
        </div>
        <div class="two-col-grid">
          <article class="info-card">
            <span class="info-tag">Corporate HQ &middot; Office Only</span>
            <h3>${escapeHtml(cfg.company.legalName)} (Founded ${escapeHtml(cfg.company.founded)})</h3>
            <p class="info-note">${escapeHtml(hq.role)}</p>
            <dl class="fact-dl">
              <div class="fact-span-2">
                <dt>Shenzhen Head Office</dt>
                <dd>${escapeHtml(hqAddress)}</dd>
              </div>
              <div>
                <dt>Flagship Main Site</dt>
                <dd><a href="${escapeHtml(flagshipUrl)}" rel="nofollow noopener">plastic-xc.com</a></dd>
              </div>
              <div>
                <dt>Primary RFQ Desk</dt>
                <dd><a href="${escapeHtml(flagshipRfqUrl)}" rel="nofollow noopener">plastic-xc.com/contact-us/</a></dd>
              </div>
              <div>
                <dt>Engineering Email</dt>
                <dd><a href="mailto:${escapeHtml(cfg.company.email)}">${escapeHtml(cfg.company.email)}</a></dd>
              </div>
              <div>
                <dt>Phone / WhatsApp</dt>
                <dd><a href="tel:${escapeHtml(String(cfg.company.telephone || '').replace(/\s+/g, ''))}">${escapeHtml(cfg.company.telephone)}</a> (${escapeHtml(cfg.company.officeHours)})</dd>
              </div>
            </dl>
          </article>

          <article class="info-card">
            <span class="info-tag">Global Production Network</span>
            <h3>${escapeHtml(cfg.company.manufacturingSummary)}</h3>
            <p class="net-subhead">China Major Fabrication Bases (+ ${(cfg.company.regionalChinaCenters || []).join(' & ')})</p>
            <ul class="net-list">
              ${chinaBasesHtml}
            </ul>
            <p class="net-subhead">Overseas Branches in Vietnam</p>
            <ul class="net-list">
              ${vnBranchesHtml}
            </ul>
            <p class="track-bar">${escapeHtml(cfg.company.trackRecord)}</p>
          </article>
        </div>
      </div>
    </section>

    <section class="section" id="companion-tools" aria-labelledby="tools-heading">
      <div class="wrap">
        <div class="section-head">
          <p class="section-eyebrow">Open-Source Engineering Ecosystem</p>
          <h2 id="tools-heading">Companion Calculation &amp; Chemical Resistance Repositories</h2>
          <p>Neutral open-source engineering tools referenced across our standards hubs for packed-bed hydraulics and polymer compatibility checks.</p>
        </div>
        <div class="two-col-grid">
          ${companionCards}
        </div>
      </div>
    </section>
  </main>

  ${buildFooterHtml(cfg)}
  <script>(function(){var d=document.querySelector('.mobile-nav');if(!d)return;document.addEventListener('click',function(e){if(d.open&&!d.contains(e.target))d.open=false;});document.addEventListener('keydown',function(e){if(e.key==='Escape'&&d.open)d.open=false;});d.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(){d.open=false;});});})();</script>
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
  <link rel="describedby" type="text/markdown" href="${escapeHtml(origin)}/llms.txt">
  <style>${INLINE_CSS}</style>
  <script type="application/ld+json">
${safeJsonForHtmlScript(jsonLd)}
  </script>
</head>
<body>
  ${buildTopbarHtml(cfg)}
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
  <script>(function(){var d=document.querySelector('.mobile-nav');if(!d)return;document.addEventListener('click',function(e){if(d.open&&!d.contains(e.target))d.open=false;});document.addEventListener('keydown',function(e){if(e.key==='Escape'&&d.open)d.open=false;});d.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(){d.open=false;});});})();</script>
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
  ];
  const siblingDomains = ['air-emissions.com', 'pickling-tank.com', 'xicheng-lab.com', 'plastic-xc.com'];

  const sitemapCount = (files['robots.txt'].match(/^Sitemap:\s*https:\/\//gm) || []).length;
  const expectedSitemaps = 1 + cfg.activeHubs.length;
  if (sitemapCount !== expectedSitemaps) {
    throw new Error(`Expected ${expectedSitemaps} Sitemaps in robots.txt, found ${sitemapCount}`);
  }
  if (Buffer.byteLength(files['llms.txt']) >= 10240) {
    throw new Error(`llms.txt exceeds 10 KB (${Buffer.byteLength(files['llms.txt'])} bytes)`);
  }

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
      if (org?.url !== 'https://plastic-xc.com') {
        throw new Error(`Organization.url must be https://plastic-xc.com in ${name}`);
      }
      const expectedLogoUrl = `${cfg.origin.replace(/\/+$/, '')}/assets/media/xicheng-logo.webp`;
      if (org?.logo?.url !== expectedLogoUrl || org?.logo?.width !== 250 || org?.logo?.height !== 250) {
        throw new Error(`Organization.logo missing or invalid in ${name}`);
      }
      if (!content.includes('<link rel="icon" type="image/webp" href="/assets/media/xicheng-logo.webp">')) {
        throw new Error(`Missing favicon <link rel="icon"> in ${name}`);
      }
      for (const s of org?.sameAs || []) {
        if (siblingDomains.some((d) => String(s).toLowerCase().includes(d))) {
          throw new Error(`Forbidden sibling sameAs in root-hub/dist/${name}: ${s}`);
        }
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

  if (cfg.heroMedia?.path) {
    const relImg = cfg.heroMedia.path.replace(/^\/+/, '');
    const imgInfo = await stat(path.join(DIST_DIR, relImg)).catch(() => null);
    if (!imgInfo || !imgInfo.isFile() || imgInfo.size === 0) {
      throw new Error(`Hero local asset missing or empty in dist: ${relImg}`);
    }
  }
  const logoInfo = await stat(path.join(DIST_DIR, 'assets/media/xicheng-logo.webp')).catch(() => null);
  if (!logoInfo || !logoInfo.isFile() || logoInfo.size === 0) {
    throw new Error('Brand logo asset missing or empty in dist: assets/media/xicheng-logo.webp');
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
