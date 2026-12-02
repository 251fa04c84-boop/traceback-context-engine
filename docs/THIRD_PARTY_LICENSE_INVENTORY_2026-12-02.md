# Third-party dependency license inventory — 2 December 2026

## Scope and method

This is a metadata inventory of the committed `package-lock.json` on the Codegeist candidate branch. It counts all 404 `node_modules/*` package entries in the lockfile and reads each package's declared `license` field. It is not a legal opinion, a verification of every upstream license text, or a complete source-distribution notice bundle.

## Declared license metadata

| Declared value | Locked packages |
| --- | ---: |
| Apache-2.0 | 211 |
| MIT | 156 |
| BSD-2-Clause | 10 |
| SEE LICENSE IN LICENSE.txt | 9 |
| BlueOak-1.0.0 | 6 |
| ISC | 6 |
| BSD-3-Clause | 4 |
| 0BSD | 1 |
| Python-2.0 | 1 |
| **Total** | **404** |

No package entry in this lockfile snapshot had a missing `license` field. No GPL, AGPL, SSPL or other obvious strong-copyleft identifier appeared in the declared metadata inventory. This observation is limited to package-lock declarations and should not be treated as proof that all transitive code, bundled assets, fonts, or generated artifacts are free of additional terms.

## Atlassian Forge licensing constraint

Atlassian's [Forge Terms](https://developer.atlassian.com/platform/forge/developer-terms/) state that Forge apps must not include code licensed under GPL, Affero, or another copyleft license. Treat this as a hard release gate, not merely a preference. The current lockfile's declared metadata inventory shows no such license identifier, but the nine `SEE LICENSE IN LICENSE.txt` entries and all non-package assets still require inspection before legal clearance.

## Required manual follow-up

Nine Atlassian Forge SDK packages declare `SEE LICENSE IN LICENSE.txt` rather than an SPDX identifier:

- `@forge/api@8.5.1`
- `@forge/auth@1.0.0`
- `@forge/bridge@7.4.0`
- `@forge/egress@3.0.1`
- `@forge/i18n@1.0.2`
- `@forge/manifest@13.9.1`
- `@forge/react@12.6.0`
- `@forge/resolver@2.0.2`
- `@forge/util@4.1.0`

Before a public source release or redistribution of bundled dependencies, inspect the exact upstream `LICENSE.txt` files for these versions and include any required notices. Do not infer their terms from the package publisher or SPDX labels on unrelated packages.


## Exact Forge SDK license-file inspection — 2 December 2026

The exact `LICENSE.txt` files were retrieved from the published package contents for all nine locked versions listed above. All nine files contain the same notice:

- Copyright (c) 2026 Atlassian.
- Permission to use the software is expressly subject to the Atlassian Developer Terms.
- The notice states that use is not permitted if those terms are not agreed to.
- The notice does not label the package MIT, Apache-2.0, or another OSI-approved permissive license.

Exact inspected package files:

| Package | Version | Inspected license file |
| --- | ---: | --- |
| @forge/api | 8.5.1 | https://unpkg.com/@forge/api@8.5.1/LICENSE.txt |
| @forge/auth | 1.0.0 | https://unpkg.com/@forge/auth@1.0.0/LICENSE.txt |
| @forge/bridge | 7.4.0 | https://unpkg.com/@forge/bridge@7.4.0/LICENSE.txt |
| @forge/egress | 3.0.1 | https://unpkg.com/@forge/egress@3.0.1/LICENSE.txt |
| @forge/i18n | 1.0.2 | https://unpkg.com/@forge/i18n@1.0.2/LICENSE.txt |
| @forge/manifest | 13.9.1 | https://unpkg.com/@forge/manifest@13.9.1/LICENSE.txt |
| @forge/react | 12.6.0 | https://unpkg.com/@forge/react@12.6.0/LICENSE.txt |
| @forge/resolver | 2.0.2 | https://unpkg.com/@forge/resolver@2.0.2/LICENSE.txt |
| @forge/util | 4.1.0 | https://unpkg.com/@forge/util@4.1.0/LICENSE.txt |

The referenced [Atlassian Developer Terms](https://developer.atlassian.com/platform/marketplace/atlassian-developer-terms/) are effective 1 December 2025. In addition to the separate Forge copyleft restriction, those terms contain restrictions on use of the Atlassian Platform, including a restriction on using it to build a competitive product or an app that substantially replicates Atlassian App functionality (Section 6(f)). Whether this incident-investigation app remains a permitted complementary integration is a legal/product-scope question for the entrant to confirm; this inventory does not make that determination or accept terms on the entrant's behalf.

## Non-package asset scan

A recursive Git tree scan of candidate commit `424ec1bea20e07ece44171127ed106fdd2ac30d4` returned 94 tracked paths and no standalone files with common font, image, video, or PDF extensions (`.woff`, `.woff2`, `.ttf`, `.otf`, `.svg`, `.png`, `.jpg`, `.jpeg`, `.gif`, `.webp`, `.ico`, `.mp4`, or `.pdf`). This is a filename-based scan only; it does not prove that source files contain no inline SVG, copied snippets, embedded assets, or generated third-party material. Those source-level items remain a manual review item.

## Updated release gate

- [x] Inspect the nine Forge SDK `LICENSE.txt` files at the exact locked versions; all nine reference Atlassian Developer Terms.
- [x] Scan tracked paths for standalone common font/image/video/PDF assets; none found by extension.
- [ ] Confirm entrant/developer acceptance and applicability of the Atlassian Developer Terms, including Section 6(f); do not treat this document as legal advice or acceptance.
- [ ] Review inline SVG/icons, copied snippets, and generated/bundled third-party material in source files.
- [ ] Produce a consolidated third-party notices file before public redistribution if required by the inspected terms.


### Source-level UI and application scan

Reviewed all 15 tracked application files under `src/` at candidate branch head `b491eed20358d6cfbeaa3a684a5dd0ab84798155`. A targeted scan found no inline SVG markup, `@font-face`, embedded `data:image` payloads, external font/image asset URLs, Lucide references, icon-font references, or copyright markers in those source files. The Forge UI entry imports UI primitives from `@forge/react`; the root `package.json` declares no separate font or icon-library dependency. This narrows the source-level asset review, but it is not a complete copyright review of all repository text, generated build output, or third-party package contents.
