# XICHENG EP LTD — Open Industrial Engineering Standards Directory

Host-root GitHub Pages site (`https://xicheng02310-wq.github.io/`) providing:

- **RFC 9309 Host-Root `/robots.txt`**: Explicit allowlist for 16 AI search, agent, and search engine crawlers (`OAI-SearchBot`, `GPTBot`, `ChatGPT-User`, `PerplexityBot`, `Perplexity-User`, `ClaudeBot`, `Claude-SearchBot`, `Claude-User`, `Googlebot`, `Google-Extended`, `Bingbot`, `Applebot`, `Applebot-Extended`, `Meta-ExternalAgent`, `Meta-ExternalFetcher`, `CCBot`) plus sitemap discovery for both host root and active subpath hubs.
- **Host-Root `/llms.txt`**: Concise directory linking to active subpath `llms.txt`, `llms-full.txt`, and machine-readable `/api/*.json` + `.csv` datasets.
- **Zero-Dependency Build**: Pure Node.js >=18 (`node build-root.mjs`), zero npm dependencies, automated deployment via `.github/workflows/deploy-pages.yml`.

## Active Subpath Hubs

- **[Industrial Emissions Compliance & Wet Scrubber Reference Hub](https://xicheng02310-wq.github.io/industrial-emissions-compliance-hub/)** — 10-region acid-gas & VOC stack emission limits (`IN`, `SA`, `AE`, `MY`, `ID`, `TH`, `PH`, `VN` QCVN 19/20, `EU`, `US`), 14 EPC benchmarks, 20 FAQs, 5 engineering guides, and zero-backend compliance screener.

## Companion Open-Source Repositories

- **[OpenAbatement](https://github.com/OpenAbatement/openabatement)** — Packed-bed hydraulic pressure drop & mass-transfer calculation library.
- **[ChemResistDB](https://github.com/OpenAbatement/chemresist-db)** — 143-chemical × 8-material × 3-temperature polymer chemical resistance matrix.

## Build Locally

```bash
node build-root.mjs
```

Maintained by **XICHENG EP LTD** (Founded 2009 · Shenzhen Guangming Corporate HQ · 4 Major China Production Bases + 30+ Domestic Factories + 2 Overseas Branches in Vietnam · `xicheng023@outlook.com`). Licensed under CC-BY-4.0 / MIT.
