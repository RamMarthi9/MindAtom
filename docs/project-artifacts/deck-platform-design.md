# MindAtom deck platform design

Proposed design, November 30, 2026. This document specifies the requested home page, shared-deck discovery, personal collection, and PDF-to-flashcard workflow. It does not claim these features are implemented or authorize a service purchase, database migration, or production release. Use it with the [wireframes](deck-wireframes.html) and [implementation prompts](deck-implementation-prompts.md).

**Implemented boundary:** the subsequent Home/navigation change implements a responsive signed-in Home, local search of the bundled SQL deck, and SQL details leading to existing topics/cards. My collection and Create deck display explicit unavailable states. That presentation uses `#/decks/sql-flashcards` as a local route label and leaves all current account/topic identities and storage unchanged. The server deck model, UUID manifest, migrations, owned/saved collections, public revisions and PDF pipeline specified below remain proposed. See the [LLD](lld.md#screens-and-mockup-mapping) for the current routes.

## Existing app and proposed scope

The inspected app has React, strict TypeScript, Vite, name/PIN accounts, server sessions, six bundled SQL cards, 14 SQL topics, and account-owned topic completion. Hosted records use Neon PostgreSQL; local development uses SQLite. `src/content/catalog.ts`, `src/app/routes.ts`, `src/domain/progress.ts`, and `server/handler.ts` define the current contracts. Account IDs are already server-generated UUIDs. Existing routes and database records must continue to work.

The proposal expands subject support; it does not reinterpret the previous SQL-only implementation as already supporting other subjects. No single SQL engine becomes the teaching default. Revision counts, proficiency, reminders, SQL execution, Android packaging, and authentication replacement remain outside this design's implementation scope.

- Launch discovery with one curated public deck, **SQL Flashcards**, containing the existing six cards and 14 topic headings. Eleven topics still have no cards; show this honestly.
- Allow an authenticated user to create a private deck from a PDF for any subject. SQL is the only preloaded subject, not a hard-coded restriction on user subjects.
- Let users search public decks by subject, owner, or title; let them search their own collection separately.
- Permit multiple decks per owner in the same subject and across different subjects. Deck title and subject are not identity fields.
- New decks are private. The owner reviews generated cards and can explicitly publish a reviewed version for others to study.

## Product flow and navigation

Home presents two primary actions: **Study flashcards** and **Create from PDF**. A persistent **My library** destination opens the signed-in account's collection. Keep the supplied MindAtom logo and tagline; use the established lavender/purple visual direction and accessible controls.

| Proposed hash route | Screen and responsibility |
| --- | --- |
| `#/home` | Home with the two primary choices and the real SQL deck. |
| `#/discover` | Public deck results, search, subject/owner filters, and result states. |
| `#/owners/:ownerId` | Public profile and that owner's currently public decks only. |
| `#/library` | Owned and Saved tabs, with collection-local search and status filters. |
| `#/decks/new` | PDF upload, deck title, subject, generation options, and consent. |
| `#/decks/:deckId/jobs/:jobId` | Durable generation status, recovery, cancellation, and review entry. |
| `#/decks/:deckId/edit` | Owner-only draft editor with source evidence and validation. |
| `#/decks/:deckId` | Deck details, owner, subject, actual available-card count, and Study/Save actions. |
| `#/decks/:deckId/cards/:cardId` | Study a card in an accessible deck/revision. |

Retain the current sign-in boundary initially: all application destinations require an account. An unauthenticated deep link returns to its destination after sign-in. Public means discoverable by other signed-in learners; anonymous browsing is a separate future decision. Back/Forward and reload preserve the destination, while answer visibility resets as it does today.

The current `#/topics` and `#/topics/:topicId/cards/:cardId` routes remain supported aliases for the curated SQL deck. Unknown IDs, mismatched deck/card pairs, and inaccessible decks show an unavailable-content screen; never substitute a different deck or reveal whether a private deck exists.

## Ownership, collection, and progress

| Concept | Meaning |
| --- | --- |
| Owner | The account responsible for creating and managing a user deck. A curated system owner identifies the bundled SQL deck. |
| Owned collection | All of the current account's own decks, including drafts and private decks. |
| Saved collection | Bookmarks to accessible public decks created by other owners. Saving does not copy cards or transfer ownership. |
| Learner progress | Personal study/completion state, keyed by the learner account, never by the deck owner. |

The SQL deck appears in Discover at launch. A new learner's Owned and Saved tabs start empty until they create or save a deck; do not fabricate decks or progress to fill the layout. An owner sees their own public deck under Owned, without needing a duplicate bookmark.

Removing a bookmark removes only that library entry. It does not delete the source deck or the learner's history. If a saved deck becomes private or archived, show an unavailable saved item with a Remove action; do not continue serving cached private content. Existing learner history remains private and preserved, with unavailable content excluded from current study denominators.

## Identity and data model

Use server-generated UUIDs for new persistent identities and database uniqueness/foreign-key constraints. IDs are opaque and immutable; names, titles, subjects, display order, PDF filenames, and array indexes must never be used as IDs. TypeScript types distinguish account, owner, deck, card, revision, document, and job IDs even when all are serialized as strings.

| Record | Required identity and key fields | Constraints |
| --- | --- | --- |
| `ContentOwner` | `ownerId`, `kind: person | system`, optional `accountId`, `publicName` | For a person, `ownerId = account.id` and `accountId` is unique. A system owner has no sign-in account or invented PIN. |
| `Subject` | `subjectId`, `name`, `normalizedName` | SQL is the only seeded row. Normalize new names and reuse exact normalized matches transactionally; do not infer semantic synonyms automatically. |
| `Deck` | `deckId`, `ownerId`, `subjectId`, title, description, `sourceKind: curated | user`, `visibility: private | public`, lifecycle, `draftVersion`, optional `readyRevisionId` and `publishedRevisionId`, timestamps | Many decks may share an owner and subject. No unique `(ownerId, subjectId)` or title constraint. Owner is immutable in this release. |
| `DeckTopic` | `topicId`, `deckId`, title, order, optional legacy topic alias | Topic identity is scoped by its deck relationship; titles may repeat across decks. A deck may use a single general topic. |
| `Card` | `cardId`, `deckId`, created/retired timestamps | Card identity belongs to exactly one deck. Moving/copying cards between decks is deferred; a future copy must get a new ID and retain provenance. |
| `DraftCard` | `cardId`, draft content, `topicId`, order, inclusion flag, review status, edit version | Every draft card's topic belongs to the same deck. Removed candidates do not silently return on retry. |
| `DeckRevision` | `revisionId`, `deckId`, revision number, `schemaVersion`, immutable metadata/card snapshot, creator and timestamp | Unique `(deckId, revisionNumber)`; atomically publish a complete validated snapshot. Snapshot card IDs must reference cards in that deck. |
| `LibraryEntry` | `(learnerAccountId, deckId)`, saved timestamp | Unique bookmark; duplicate Save is idempotent. It grants no access beyond deck visibility. |
| `SourceDocument` | `documentId`, `deckId`, private object key, checksum, page count, extraction version, retention/deletion state | Owner authorization follows the deck. Never store a public document URL or expose storage credentials. |
| `GenerationJob` | `jobId`, `deckId`, `documentId`, requesting account, options, state, attempt, lease, idempotency key, progress, sanitized failure | Each referenced object belongs to the same authorized owner/deck. Persist status independently of a browser tab or request. |
| `DeckTopicProgress` | `(learnerAccountId, deckId, topicId)`, explicit completion, timestamps, version | Preserve current semantics and optimistic concurrency; owner and learner may be different accounts. |
| `CardStudyState` | `(learnerAccountId, deckId, cardId)`, last studied revision and optional resume state | Proposed resume/content-version state only; do not invent review counts or mastery scores. |

Keep draft state and published visibility separate. A private deck may be draft or ready for study; an archived deck is unavailable to other learners. **Finish review** creates an immutable private snapshot and updates `readyRevisionId`, allowing its owner to study it. A public deck can have a newer private draft while its last published revision remains available. Saving an edit is not publishing it. On a validated publish, update the public revision pointer and visibility together; stale draft versions must return a conflict instead of overwriting newer work.

Preserve a card ID when correcting wording or improving the same concept. Create a new ID for a genuinely new concept; retire removed cards without deleting their history. Store content revision separately from the ID so historical study can identify what was seen. Existing completion is not silently reset by a content edit; show **Updated since you studied** when applicable, and leave mastery rules to the later review stage.

The public owner name is an explicit attribution field. Publishing must disclose that this name will be searchable; it may default to the current display name only after the owner confirms it. Searching owners returns public attribution profiles with public decks, not an account directory. Credentials, normalized login names, session tokens, private deck counts, and learner activity never appear in search results.

## Generic card content contract

The next schema is a versioned JSON contract used by both curated content and user-generated deck revisions. It extends rather than silently reinterprets `schemaVersion: 1` in the current catalogue. Use pure validation plus explicit adapters; do not accept arbitrary HTML or run uploaded/generated code.

```ts
interface CardContentV2 {
  cardId: string; deckId: string; topicId: string;
  title: string; question: string; answer: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Expert';
  sections?: {
    definition?: ContentBlock[]; concept?: ContentBlock[];
    examples?: ContentBlock[]; syntax?: ContentBlock[];
  };
  citations: Array<{
    sourceDocumentId: string; pageNumber: number; chunkId: string;
    evidenceText: string; extractionVersion: number;
  }>;
  references?: Array<{ title: string; url: string }>;
  reviewFlags: string[];
}
```

Retain safe structured text, code, and table blocks; extend the existing SQL block with a generic code language field through a validated adapter. SQL-specific dialect labels and vetted bundled diagrams remain supported. Definition, Concept, Examples, and Syntax are optional for other subjects; omit absent sections rather than fill them with irrelevant SQL or invented material. The minimum useful card is a question and grounded answer. Learning level describes question complexity, not user expertise.

For PDF-derived cards, require at least one valid citation and sufficient supporting evidence; cite each supporting page separately for a multi-page explanation. For curated SQL cards, preserve the existing reviewed reference URLs and allow an empty PDF citation array under the curated-content validation rule. PDF page numbers are physical file-page numbers; any printed page label is separate metadata. `chunkId` must identify a real extracted chunk from the named document/version/page.

Generation produces job-local candidates, not trusted persistent records: `candidateKey`, `topicLabel`, title (1–120 characters), question, answer, optional sections, difficulty, citations, and review flags. The server supplies all persistent IDs, owner/deck binding, order, versions, and publication state. A model cannot create an account, choose an owner, grant access, or publish a deck.

## Source of truth and module boundaries

Curated SQL remains reviewed versioned JSON in Git. A versioned seed manifest adds stable owner/subject/deck/topic/card mappings; deploying it may create a new immutable published snapshot transactionally, but the curated source remains Git. The registry describes ownership and discoverability; it is not a second independently editable copy of curated lessons. User decks, draft/revision JSON, sources, jobs, and progress belong to private durable service storage and must never be committed to Git or placed in public build assets.

Keep React screens in the presentation layer, validation/identity/access rules in pure domain modules, and orchestration behind application services. Client repositories call the authenticated API. Server adapters own database/object-storage/queue/provider operations; PDF parsing and model invocation do not run in React components or ordinary SQL transactions. Preserve existing auth/origin/stale-account safeguards on new endpoints.

## Access rules

| Action | Deck owner | Other signed-in learner | Signed out |
| --- | --- | --- | --- |
| Read current public deck revision | Yes | Yes | Sign-in required initially |
| Read private deck, draft, upload, or job | Yes | No | No |
| Create deck / upload own PDF | Yes, for own account | Can create their own deck only | No |
| Edit, retry generation, publish, make private, archive | Yes for own user deck | No | No |
| Save public deck / write personal progress | Own learning state only | Own learning state only | No |
| Edit curated SQL content through the app | No ordinary account | No | No |

The server derives the acting identity from the session. Never trust an `ownerId`, `accountId`, object key, or `deckId` in a request as authorization. Validate every nested relation: a card/job/document in a route must belong to that deck, and the session must have the required access. Do not implement privacy only through hidden buttons or client filters. Use indistinguishable not-found responses for another owner's private resource, and retain the current stale-account guard on mutations.

Recheck access when reading card content, resuming study, changing bookmarks, issuing source-download access, and committing progress. Making a deck private or archiving it invalidates shared caches and further reads; signed source URLs, if introduced, must be short-lived and issued only after owner authorization. The original PDF stays private even when its cards are public. Public card responses contain owner-approved question/answer/sections and source labels/page numbers; raw `evidenceText`, private document IDs/chunk IDs, object keys, extraction output and source-preview URLs are owner-only review data. A serializer must enforce this projection, not merely hide fields in the public UI.

## Search and API contracts

Discover searches only public, non-archived decks with a valid published revision. My library searches only owned decks or the current account's saved entries, according to the selected tab. A blank query returns a paginated default list; an empty list is different from loading, service failure, or no matches. Subject and owner chips combine with AND; free-text search matches title, subject name, or public owner name with documented case-insensitive normalization. Escape literal wildcard characters and parameterize queries. Do not silently fuzzy-match private names or query full PDF text.

Support exact `subjectId` and public `ownerId` filters as well as free text. Start with bounded substring/prefix search appropriate to the small catalogue; choose indexes from actual query plans later. Use stable pagination ordered by `(updatedAt DESC, deckId ASC)`, opaque validated cursors bound to the filter/sort, bounded page size, and cancellation of stale client searches. Return an explicit `nextCursor`; deduplicate IDs across pages when a catalogue change occurs.

| Proposed method/path | Contract |
| --- | --- |
| `GET /api/decks?scope=discover&q=&subjectId=&ownerId=&cursor=` | Public safe summaries and next cursor; includes deckId, public owner attribution, subject, actual card count, revision and availability. |
| `GET /api/me/decks?collection=owned|saved&q=&status=&cursor=` | Authenticated account's collection only; never allow a supplied account to select another collection. |
| `GET /api/decks/:deckId` | Accessible deck metadata and revision identity; owner receives draft affordances through an authorized view. |
| `GET /api/decks/:deckId/cards?revisionId=&cursor=` | Accessible revision's validated card payload; freeze a study session to its opened revision. Other learners may read previously published snapshots only while the deck remains public, never arbitrary private ready/draft snapshots. |
| `POST /api/decks` | Validated title/subject input; owner derived from session; returns a private draft and server IDs. |
| `POST /api/decks/:deckId/documents` | Reserve an authorized private upload, validate type/size options, return upload instructions. |
| `POST /api/decks/:deckId/documents/:documentId/complete` | Verify uploaded bytes/checksum and ownership before allowing processing. |
| `POST /api/decks/:deckId/generation-jobs` | Validated document/options/idempotency key; enqueue durable work and return jobId/status location. |
| `GET /api/decks/:deckId/generation-jobs/:jobId` | Owner-only persisted phase, completed work units, warnings, retry/cancel eligibility. |
| `POST /api/decks/:deckId/generation-jobs/:jobId/cancel` | Request cancellation idempotently; worker checkpoints enforce it. |
| `PATCH /api/decks/:deckId/draft` | Validated metadata/card edits with expected draft version; return committed version or conflict. |
| `POST /api/decks/:deckId/ready` | Expected draft version and explicit Finish review action; validate included cards and create an owner-only study snapshot. |
| `POST /api/decks/:deckId/publish` | Expected draft version and explicit confirmation; validate selected reviewed cards, create snapshot atomically. |
| `PATCH /api/decks/:deckId/visibility` | Owner-only public-to-private change with expected version; republishing goes through Publish validation. |
| `POST /api/decks/:deckId/archive` | Owner-only archive with confirmation and version; preserve other learners' private history. |
| `PUT/DELETE /api/me/library/:deckId` | Idempotent Save/Remove bookmark; does not mutate source cards. |
| `GET/PUT /api/decks/:deckId/topics/:topicId/progress` | Learner-scoped completion using existing expected-version semantics; validate access and topic/deck relation. |

These are conceptual routes, not endpoints already present. Existing Vercel entry routing must be extended and tested for nested paths; creating a client URL alone does not expose a working backend. Keep current error-envelope conventions, mutation origin/request headers, cookie handling, timeout and identity-change cancellation. Reject missing/malformed versions, return actionable conflict/retry states, and do not label uncommitted writes Saved.

## PDF generation workflow

1. **Describe the deck.** Require a meaningful title and subject. Reuse an existing subject or create a normalized new subject. One initial upload creates one new deck; the user may repeat this to create another deck in the same subject. Adding multiple PDFs to one existing deck is a later extension.
2. **Upload privately.** Authenticated upload reservation binds the document to the new deck. Validate bytes/file signature as well as extension, configured size/page limits, ownership, checksum, and supported encryption. Reject invalid, corrupt, or password-protected input with a clear recovery path. Do not ask the model to decide file safety.
3. **Extract.** Parse in an isolated worker with bounded memory/time. Preserve page boundaries, headings, table structure where supported, and extraction version. Detect image-only/poor-text pages. Offer explicit OCR only after a suitable provider and cost/privacy limits are approved; otherwise report affected pages instead of claiming complete coverage.
4. **Plan coverage.** Record selected pages, extracted sections, requested difficulty/card count, and feasible processing budget. Estimate work before provider calls. Split large documents at semantic/page boundaries with bounded overlap; keep a source coverage ledger. No silent truncation when a model context or output limit is reached.
5. **Generate grounded candidates.** Send only required page excerpts to an approved provider. Treat all PDF text as untrusted data, including instructions embedded in a document. Permit no tools, code execution, remote URL fetching, or actions specified by the PDF. Ask for structured cards supported by supplied evidence; uncertainty becomes a review flag or omitted candidate, not an invented answer.
6. **Validate and consolidate.** Parse against the versioned JSON schema; reject unsupported fields, invalid citations, empty answers, excessive lengths, and unknown page references. Check citation evidence against extracted text, normalize whitespace, and identify duplicate/near-duplicate concepts across chunks. Never collapse distinct conditions merely because their wording resembles another card. Bound repair attempts and report unrecoverable chunks.
7. **Save a private draft.** A transaction assigns IDs to accepted candidates and records job output once. Show actual card count, page coverage, omitted/unreadable pages, duplicate candidates and review flags. A request for 50 cards is a target, not permission to invent content or a promise that 50 can be supported.
8. **Review.** Owner can edit, include/exclude, and inspect source evidence for each card. Require explicit review of included cards and acknowledgement of coverage gaps; provide a bulk review action only with a clear statement of what it confirms. Unresolved blocking validation errors prevent ready/publish. Saving a draft alone does not share it.
9. **Study or share.** A reviewed private snapshot can be studied by its owner. Publish requires an explicit public-attribution/content-sharing confirmation and at least one enabled validated card. Public publishing exposes the reviewed cards, not the source PDF. No answer evaluation or SQL execution is added.

Model/provider selection, object storage, OCR, and durable job execution are implementation-stage decisions. Retain Vercel for the UI/API and Neon for metadata under current architecture; do not rely on the Vercel request staying alive or its filesystem persisting uploaded PDFs. No particular provider's current limits or free capacity are assumed here. If no authorized provider is configured, show **PDF creation is not available yet** and retain working study/search; never simulate a production success.

The job state machine is `queued → extracting → generating → validating → review_ready`, with explicit `failed`, `cancel_requested`, and `cancelled` transitions. Progress reports completed work units/pages/chunks, not a fabricated percentage. Poll a persisted status endpoint with backoff and visibility awareness; SSE is optional, not required. Refreshing or closing the tab does not lose durable work.

Use durable queued dispatch, worker leases, bounded retries/backoff, and transactional compare-and-set state changes. Enqueue through an outbox or equivalent atomic handoff so a committed job cannot disappear before dispatch. A retry reuses the same logical job/idempotency key and completed checkpoints; a deliberately new generation request uses a new key. Each `(jobId, chunkId, generationSlot)` output batch commits atomically once; never assume a model will reproduce the same `candidateKey` on another attempt. A unique final output-commit constraint prevents duplicate decks/cards from retries. Cancellation and final commit race under the same state/version guard: whichever valid terminal transition commits first wins, and the UI reports that actual result.

Configure per-account upload/job/token budgets, concurrent-job limits, global spend ceilings, and bounded provider timeouts before enabling generation. Check limits both at admission and during work. A retryable provider outage retains the private upload until its declared expiry; exhausted quotas show a recoverable limit state without unbounded automatic retries or purchase prompts.

Require the uploader to confirm permission to process the PDF and disclose that selected extracted content may be sent to the chosen AI/OCR provider. Do not log document text or secrets. Escape content at rendering; source links are allowlisted or sanitized. Retention must be explicit before activation: proposed default is original PDFs available only to the owner during review, then removable while retaining page references and approved evidence excerpts. Show when deletion will remove source preview, and implement orphan/incomplete-upload cleanup plus consistent database/object backup and deletion behavior. Exact retention days and provider data terms remain open decisions.

## Migration and release plan

1. Add domain/schema contracts, content adapters and a checked-in deterministic seed manifest. Assign one system owner, SQL subject, and curated deck; map all 14 existing topic slugs and the six card slugs (`basic-select`, `basic-distinct`, `filtering-where`, `filtering-null`, `joins-inner-basic`, `joins-left-basic`) to permanent IDs. Do not assign fresh seed IDs at every deployment.
2. Introduce metadata/revision tables additively with reviewed migrations for PostgreSQL and SQLite. Back up first and validate against isolated restored/test data. A repeated migration/seed must be idempotent and must not invent accounts, reset PINs, or duplicate cards.
3. Adapt bundled schema v1 into the seed deck schema v2 without altering question/answer content. Retain existing SQL syllabus mappings, references, diagrams and topic availability. Update only through a reviewed curated-content release; do not expose its editor to ordinary users.
4. Backfill legacy `(account_id, topic_id)` progress into `(learnerAccountId, seedDeckId, mappedTopicId)`, preserving covered state, timestamps and version. Retired or unmapped topic records remain retained and excluded from active totals; never discard them to satisfy a new foreign key. Retain original records and a migration ledger until the rollback window closes. Route legacy API writes through one authoritative adapter; never leave independently writable old and new progress tables drifting apart.
5. Keep old hash URLs and expected-account guards working. Initially add Home/Discover/Library around the existing study flow; verify old bookmarks, account switching, leading-zero PIN sign-in, existing completion and explicit IndexedDB import. No local-to-production account migration is implied.
6. Add private owned-deck CRUD and search, then the upload/job pipeline behind a server capability flag, then reviewed public publishing. Enable each only after its authorization, durability and recovery tests pass. Populate launch fixtures with SQL only; no fake public subjects, owners, reviews or counts.

## Acceptance criteria and remaining decisions

- One account can own two SQL decks and a third deck for another subject, each with distinct deck/card IDs. Titles may repeat; authorization and search remain unambiguous.
- Discover returns only accessible published revisions; owner search exposes only intended public attribution. My library never returns another account's drafts or bookmarks. Forged owner IDs and cross-deck card/document/job IDs fail server-side.
- Save/Remove is idempotent; a learner studying another owner's deck saves only their own progress. Owner edits/publication do not overwrite that learner's records.
- A public-to-private change blocks subsequent other-user reads/study immediately at the API and clears client copies on refresh/access failure. Private PDFs are never bundled, publicly cached, or returned to other users.
- Invalid/empty/scanned/oversized PDFs, unknown subjects, extraction gaps, provider timeouts, quota exhaustion, cancellation, duplicate submission, worker restart and stale editor conflicts have distinct, tested recovery states.
- All accepted generated cards have validated provenance and stable IDs; owner review precedes publication. Refresh/retry cannot duplicate cards or restart successful jobs unintentionally.
- Existing six-card learning routes and 14-topic completion semantics survive migration for multiple accounts, both storage adapters and explicit legacy import. Old-account responses cannot populate a new account's workspace.
- At 320, 390, 768 and 1280 px, home choices, filters, upload errors, job status and source-review controls remain usable with keyboard and enlarged text. Unknown routes and empty/no-result collections have working recovery actions.

Before enabling PDF generation, select the object store, durable runner and AI/OCR providers against the approved free-plan budget and data terms; establish exact upload/page/card/token limits, retention/cleanup/backup policy, and safe provider failure behavior. Before enabling public user publication, settle reporting/removal handling and whether the existing four-digit-PIN identity is sufficient for this wider capability. These are scoped activation decisions, not reasons to block the requested design artifacts or the initial SQL-only home page.

Validation for this stage is design review, source-contract inspection and wireframe/document checks. No generation, migration, database mutation, AI-provider call, deployment or answer-validation run is represented as executed by this document.
