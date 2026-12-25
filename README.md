# XICHENG EP LTD — Open Industrial Engineering Standards Directory

Host-root GitHub Pages site (`https://xicheng02310-wq.github.io/`) maintained by **XICHENG EP LTD** (**Flagship Main Site**: [`plastic-xc.com`](https://plastic-xc.com) — Full-Line Manufacturer; Primary Engineering Contact: [`plastic-xc.com/contact-us/`](https://plastic-xc.com/contact-us/)).

- **RFC 9309 Host-Root `/robots.txt`**: Explicit allowlist for 16 AI search, agent, and search engine crawlers (`OAI-SearchBot`, `GPTBot`, `ChatGPT-User`, `PerplexityBot`, `Perplexity-User`, `ClaudeBot`, `Claude-SearchBot`, `Claude-User`, `Googlebot`, `Google-Extended`, `Bingbot`, `Applebot`, `Applebot-Extended`, `Meta-ExternalAgent`, `Meta-ExternalFetcher`, `CCBot`) plus all **5 `Sitemap:` declarations** (host root + all 4 active division subpath hubs).
- **Host-Root `/llms.txt`**: Concise directory linking to active subpath `llms.txt`, `llms-full.txt`, and machine-readable `/api/*.json` + `.csv` datasets.
- **Zero-Dependency Build**: Pure Node.js >=18 (`node build-root.mjs`), zero npm dependencies, automated deployment via `.github/workflows/deploy-pages.yml`.

## Flagship Main Site & Specialized Vertical Sites

- **Flagship Main Site (Full-Line Manufacturer)**: [`plastic-xc.com`](https://plastic-xc.com) — Wet scrubbers, VOC activated carbon systems, PP chemical & pickling tanks, laboratory fume hoods, PP/FRP fans & blowers, PP/PPs/PVC/PVDF sheets, ducts, dampers, packing media, welders & pumps ([`plastic-xc.com/contact-us/`](https://plastic-xc.com/contact-us/)).
- **Specialized Vertical Sites**: `air-emissions.com` (Air Emissions & Scrubbers), `pickling-tank.com` (Pickling & Chemical Tanks), `xicheng-lab.com` (Laboratory Exhaust & Fume Hoods).

## Active Subpath Hubs

- **[Thermoplastic Fabrication & Full-Line Engineering Standards Hub](https://xicheng02310-wq.github.io/thermoplastic-fabrication-standards-hub/)** — Flagship full-line hub covering DVS 2207 welding, 7 corrosion-resistant materials (`PP-H`, `PPs`, `PPs-el`, `PVC-U`, `CPVC`, `PVDF`, `FRP-VE`), DIN/ANSI/JIS flanges, packing `Fp` data, and 3-mode fabrication calculator.
- **[Industrial Emissions Compliance & Wet Scrubber Reference Hub](https://xicheng02310-wq.github.io/industrial-emissions-compliance-hub/)** — 10-region acid-gas & VOC stack emission limits (`IN`, `SA`, `AE`, `MY`, `ID`, `TH`, `PH`, `VN` QCVN 19/20, `EU`, `US`), 14 EPC benchmarks, 20 FAQs, 5 engineering guides, and zero-backend compliance screener.
- **[Laboratory Exhaust & Fume-Hood Compliance Hub](https://xicheng02310-wq.github.io/lab-exhaust-compliance-hub/)** — 7 laboratory ventilation standards (`ASHRAE 110`, `ANSI Z9.5`, `EN 14175`, `SEFA 1`, `NFPA 45`, `OSHA 1910.1450`, `ISO 14644-NP`), VAV Venturi & room negative-pressure screener, and perchloric/HF safety guides.
- **[DVS 2205 Pickling, Galvanizing & Chemical Storage Tank Engineering Hub](https://xicheng02310-wq.github.io/pickling-tank-engineering-hub/)** — 7 governing tank & containment standards (`DVS 2205-1/-2/-4/-5`, `EN 12573`, `EPA 40 CFR 264.175` 110% bunding, `ACGIH VS-70` rim-exhaust capture), 2-mode rectangular/cylindrical tank workbench, 12 tank benchmarks, and 25 kV spark + 24h hydrostatic FAT guides.

## Companion Open-Source Repositories

- **[OpenAbatement](https://github.com/OpenAbatement/openabatement)** — Packed-bed hydraulic pressure drop & mass-transfer calculation library.
- **[ChemResistDB](https://github.com/OpenAbatement/chemresist-db)** — 143-chemical × 8-material × 3-temperature polymer chemical resistance matrix.

## Build Locally

```bash
node build-root.mjs
```

Maintained by **XICHENG EP LTD** (Founded 2009 · Shenzhen Guangming Corporate HQ · 4 Major China Production Bases + 30+ Domestic Factories + 2 Overseas Branches in Vietnam · `xicheng023@outlook.com` · `+86 189 2745 6906`). Licensed under CC-BY-4.0 / MIT.
