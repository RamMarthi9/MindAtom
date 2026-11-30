# MindAtom deck wireframes

Design proposal, November 30, 2026. This change creates wireframes and implementation prompts; it does not enable new application features or processing services.

**Subsequent Home/navigation implementation:** the running application now uses these Home references for a responsive signed-in shell. Home, local Discover and SQL deck details connect to the existing SQL topics and cards. The real account name replaces the illustrative Demo learner. My collection and Create deck explain that bookmarks and PDF creation are not available yet; they do not simulate successful saves, uploads or generated cards. The interactive HTML below remains a separate, disposable prototype of the larger future platform. Actual application checks and publication state are recorded in [Project status](status.md).

Open [the interactive wireframes](deck-wireframes.html) in a browser. Use the screen selector to inspect all eight screens, or follow the buttons as a learner. Desktop and Mobile switch the preview width. The Reset demo button restores the initial SQL-only catalogue. Everything is local demonstration state; reload discards it. Choosing a PDF reads only its filename, never its bytes, and sends nothing over the network.

The supplied MindAtom logo remains the canonical asset. The [original learning mockup](app-design-reference.png) remains unchanged. This new reference defines the proposed deck navigation around the existing learning experience.

Earlier prototype-generated previews: [desktop home](deck-wireframe-desktop.png) and [mobile home](deck-wireframe-mobile.png). These remain preserved alongside the user-supplied references below. The interactive file contains the remaining screens and states.

## User-supplied Home screen references

On November 30, 2026, the user supplied the following screenshots, identified the first as the web-app wireframe and the second as the Android wireframe, and requested that they be saved for further processing. These are the current user-supplied Home layout references. Both files are stored unchanged; the original learning mockup, MindAtom logo, and earlier prototype previews remain separate artifacts.

| Target | Canonical image | Supplied attachment |
| --- | --- | --- |
| Web app | [Web Home wireframe](mindatom-home-web-wireframe.png) | `AIR_Screenshot_2026-11-30_15-13-11.png` |
| Android | [Android Home wireframe](mindatom-home-android-wireframe.png) | `AIR_Screenshot_2026-11-30_15-13-30.png` |

The web layout places the two learning choices side by side; the Android layout wraps navigation and stacks the choices. Both show the MindAtom logo, Home/Discover/My collection/Create deck navigation, and the initial SQL Flashcards deck. “Demo learner” is an illustrative account label. The current implementation supplies this Home/navigation and local SQL discovery; server-backed discovery, owned/saved collections, PDF creation and sharing remain proposed. The Android image guides the responsive browser layout and is not evidence of a built Android package. Use the interactive prototype and implementation handoff below for the other future screens and states.

## Scope and assumptions

- **Available at launch:** one curated public deck, SQL Flashcards, containing the existing six starter cards. The existing fourteen-topic SQL syllabus remains; eleven topics still await authored cards.
- **Creation capability:** users may create decks for any subject from their own PDFs. SQL is the only preloaded subject, not a permanent restriction on user-created subjects.
- **Ownership:** the existing authenticated account ID supplies the owner identity. A user may create many decks for the same subject or for different subjects. Deck titles and subject names do not identify owners or authorize access.
- **My collection:** Created by me lists owned drafts/private/public decks; Saved from others lists bookmarks to accessible published decks. Saving a bookmark does not copy cards, transfer ownership, or change another learner's progress.
- **Sharing:** new decks and PDFs are private. A deck becomes discoverable only through an explicit owner publication action after every included generated card is reviewed. Publishing cards does not publish the document.
- **Accounts:** these screens show a signed-in learner. Existing sign-in remains the entry gate; an expired session asks the user to sign in again and restore an authorized destination. Anonymous discovery is not proposed in this first stage.
- **Subject structure:** each deck has one subject initially. SQL topics remain nested learning groupings, separate from subjects and decks. Future multi-subject tagging is outside this design.

## Screen inventory

| Screen | Main content and action | States and behavior |
| --- | --- | --- |
| 01 Home | Two clear choices: Study existing flashcards and Create your own deck. SQL is available now; My collection is always reachable. | Starts with one public SQL deck and no invented public subjects or popularity metrics. |
| 02 Discover | Search field, Search by selector (all fields, subject, title, owner), subject filter, deck result cards with creator and card count. | SQL and MindAtom queries find the initial deck; unmatched searches show recovery. Only accessible published revisions are listed. |
| 03 My collection | Created by me and Saved from others tabs; search by subject/title; Create deck action. | First-time owned collection is empty. Bookmarked SQL appears in Saved from others. Private drafts remain owner-only. |
| 04 Create from PDF | Deck title, arbitrary subject, PDF chooser, document-use and processing consent, Generate draft cards. | Missing details/PDF/consent block submission. Source remains private. Implementation must show confirmed provider, file/page limits and processing terms before acceptance. |
| 05 Processing | Proposed accept/extract/generate/validate steps; cancellation and resumability explanation. | Preview controls expose scanned-PDF/OCR-needed, password-protected, no-text, provider-error and cancellation states. Retry retains the draft identity. No real progress percentage or duration is invented. |
| 06 Review cards | Editable questions/answers, page reference and source passage, per-card review, exclusion, private/public choice. | Editing invalidates that card's review. Empty answers, zero included cards and unreviewed cards block finishing. Save draft for later is available. Source examples are explicitly illustrative. |
| 07 Deck details | Subject, owner, visibility, card count, Study action and optional Save to my collection. | Owners and readers get different controls. SQL shows its actual topic/card availability. Metadata expands to show illustrative IDs. |
| 08 Study | Question, explicit answer reveal, previous/next boundaries, card/deck identity details. | Navigation resets reveal. Reading does not imply completion, revision or expertise. The implementation retains existing SQL panels, diagrams, topic completion and legacy links. |

## Layout and interaction rules

Desktop uses a shared navigation bar, two home choices, and side-by-side question/source review. At narrow widths the choices, filters and review columns stack; navigation wraps without hiding core actions. Form labels remain visible. Buttons have keyboard focus indicators and touch-sized hit areas. Errors use alert semantics; search counts and feedback use polite status announcements. A production React implementation must also test screen changes, focus return, loading announcements and screen-reader behavior.

Identifiers are not the main navigation vocabulary. Titles, subjects and creator names guide learners; stable IDs appear in secondary metadata for traceability. The prototype's curated IDs are illustrative labels and its generated draft/card UUIDs exist only in memory. The [architecture](deck-platform-design.md) specifies real server-assigned IDs, ownership enforcement and the stable mapping from existing SQL slugs.

Generic cards need a question, answer and source references. SQL-specific Syntax or query diagrams must not become compulsory fields for a history or biology deck. The existing SQL learning tiles remain available through an adapter; optional subject-appropriate learning sections can be added without changing identity.

## Walk through the proposal

1. Open Home. Choose Explore decks. Confirm SQL Flashcards is the only result.
2. Search `SQL` by Subject and `MindAtom` by Owner. Search an unknown value, then clear the filters.
3. Open SQL, save it to your collection, then view Saved from others. Return to Created by me and confirm it is empty.
4. Choose Create deck, enter a title and a subject such as Biology. Use Sample PDF or choose a PDF filename; check consent. The sample filename does not imply real content extraction.
5. Generate the draft and preview failure states. Retry preserves the same draft. Simulate draft ready.
6. Try finishing without review; it must fail. Edit a question, exclude/restore a card, and check each retained card against the illustrative source. Editing again must clear that card's review.
7. Save privately. It appears in Created by me but not Discover. The source PDF never appears in shared listings.
8. Create a second deck with the same subject and a third with another subject. All have different deck/card IDs under the same owner ID. There is no one-deck-per-subject restriction.
9. In a fresh draft, choose public only after reviewing all included cards. Publish it in the demonstration, then find it in Discover by subject or creator.
10. Open Study. Check hidden answers, reveal/hide, disabled navigation at each end and reveal reset when changing cards. Repeat at Mobile width.

## What the prototype does not implement

The preview has no authentication, database, upload, OCR, AI call, durable job, persistence, deletion, public revision editing, server pagination, or real account progress. It uses illustrative card text and short source excerpts. It does not demonstrate a verified extraction or the security guarantees of the future server. Production publishing, visibility revocation, concurrent edits and published/draft revision separation are specified in the architecture and prompts, not simulated by the finished-deck screen.

## Implementation handoff

Read [deck-platform-design.md](deck-platform-design.md) for model, authorization, source handling, revision rules and legacy migration. Use [deck-implementation-prompts.md](deck-implementation-prompts.md) for bounded stages and the separate grounded generation prompt. Run only the stage the user requests. Provider selection, durable object storage/job execution, limits and costs must be settled before enabling PDF processing; nothing in this design authorizes a purchase or a production deployment.
