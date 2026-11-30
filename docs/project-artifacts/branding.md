# MindAtom branding reference

Decision date: November 30, 2026.

The user renamed the product **MindAtom - One concept at a time.** The product name is **MindAtom** and the tagline is **One concept at a time.** This identity applies to the website, repository, project documents, and the planned Android delivery. The app continues to teach general SQL; the rename does not add subjects, lessons, or an Android package.

## Supplied logo

![MindAtom atom-and-brain logo with its wordmark and tagline](../../public/brand/mindatom-logo.png)

The user supplied this image on November 30, 2026. Its canonical repository asset is [public/brand/mindatom-logo.png](../../public/brand/mindatom-logo.png), used by the website rather than duplicated in the artifact folder. Preserve the supplied image's artwork, wordmark, background, and proportions. Display it on both the account and learning screens, with accessible home navigation and responsive sizing. Page titles, metadata, browser icons, and visible text use MindAtom. The text tagline follows the user's requested sentence case and punctuation; the embedded image lettering remains unchanged.

The [original SQLFlashCards mockup](app-design-reference.png) is preserved as the historical layout reference. Its former product name and stacked-card logo are superseded by this reference. Its lavender/purple palette, rounded cards, four coloured learning sections, and learning hierarchy remain relevant. Its revision count and proficiency highlight are still illustrative, not implemented learner data.

## Project names and links

| Surface | New identity |
| --- | --- |
| Product | MindAtom - One concept at a time. |
| Public source repository | `RamMarthi9/MindAtom` |
| Private backup repository | `RamMarthi9/MindAtom-backups` |
| npm package and Vercel project | `mindatom` |
| Neon project display name | `MindAtom` |
| Canonical website | `https://mindatom-rammarthi9.vercel.app` |

The [deployment runbook](deployment.md#current-provisioning-state) and [status](status.md) distinguish requested names from verified provider changes and live deployment. Existing project IDs, repository history, pull requests, and private backup artifacts are retained. Current documentation links use the new repository path; earlier dated records retain the original product/resource names where they describe historical events.

## Compatibility and data preservation

Branding is separate from persistent identities. Renaming these internals would require a data migration or invalidate existing credentials, sessions, or archives, so this change retains them deliberately:

| Retained identifier | Reason |
| --- | --- |
| PostgreSQL database/schema `sqlflashcards`, owner `sqlflashcards_owner`, and read-only role `sqlflashcards_backup` | Continue using the same account and progress records and existing database grants. |
| Legacy IndexedDB `sqlflashcards`, version 1 | Preserve the earlier browser records for explicit import at their original browser origin. |
| Session cookie `sqlflashcards_session` | Keep existing same-origin sessions compatible. A new hostname still needs a fresh sign-in. |
| Pepper marker `sqlflashcards-pin-pepper-v1` | Continue validating the original pepper against stored PIN verifiers. |
| Database advisory-lock prefix `sqlflashcards` | Coordinate writes safely while old and new deployments overlap. |
| Encrypted archive format marker `SQLFCB01` and original historical artifact names | Preserve recovery of backups created before the rename. |

New deployments use `MINDATOM_PIN_PEPPER`; `SQLFLASHCARDS_PIN_PEPPER` remains accepted for compatibility. The secret value must remain unchanged. If both names are configured with different values, the server fails closed instead of choosing a new credential secret. Browser requests use `X-MindAtom-Request: 1`, while the server also accepts the previous `X-SQLFlashCards-Request: 1` for already-open clients. Neither header bypasses origin, session, ownership, or version checks.

Account IDs, topic/card IDs, local data paths, database contents, and backup encryption keys remain stable. The existing local `SQLFlashCards` directory also remains in place because it is the active IDE project and Git worktree; its Git origin now points to `RamMarthi9/MindAtom`. A future local directory move can be performed separately after closing dependent tools. A new HTTPS hostname has separate cookies and browser storage, but signing in retrieves the same server-owned progress. The old canonical and beta hostnames now redirect to MindAtom with paths and query strings preserved through an enabled Vercel project routing rule, promoted to production and verified with HTTP 308 responses. Initial source rules did not redirect, and manual alias redirects reset after a later deployment; the project routing rule replaces those alias settings as the operating configuration. See the [deployment record](deployment.md#rebrand-deployment-continuity) for the rule and verification boundary. The Android plan will reuse the same brand when packaging is implemented.

## Verification requirements

Confirm the supplied image is preserved, account and learning screens show the new brand, page titles and icons reference the correct assets, and the header fits narrow layouts. Run the repository checks, including the compatibility/security tests. Verify the renamed GitHub repositories and hosting projects, deploy the reviewed source, then sign in to existing test accounts at the new origin and confirm their progress. Update the private backup workflow's repository references and reviewed commit pins, re-enable its existing schedule, and confirm a successful encrypted backup. Record only checks actually performed in [status](status.md).
