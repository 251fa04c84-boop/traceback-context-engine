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

## Release gate

- [x] Every locked package entry has a declared license field in the lockfile.
- [x] Inventory counts recorded for all 404 locked package entries.
- [ ] Inspect the nine Forge SDK `LICENSE.txt` files at the exact locked versions.
- [ ] Review non-package assets, fonts, icons, copied snippets, and any generated/bundled third-party material.
- [ ] Produce a consolidated third-party notices file before public redistribution if required by the inspected terms.

The external competitor-repository review is separate: no competitor source code or runtime dependency was copied into this project.
