import { useEffect, useRef, useState } from 'react'
import type { Catalog } from '../../content/catalog'

// This is a view of the existing bundled SQL catalogue, not a new persisted deck identity.
const sqlDeck = { title: 'SQL Flashcards', subject: 'SQL', creator: 'MindAtom', href: '#/decks/sql-flashcards' }

function useScreenHeading() {
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => { heading.current?.focus() }, [])
  return heading
}

function availableTopics(catalog: Catalog) {
  return catalog.topics.filter((topic) => catalog.cards.some((card) => card.topicId === topic.id)).length
}

function DeckCard({ catalog, headingLevel = 2 }: { catalog: Catalog; headingLevel?: 2 | 3 }) {
  const Heading = headingLevel === 2 ? 'h2' : 'h3'
  const available = availableTopics(catalog)
  return <article className="deck-card">
    <div className="deck-card-badges"><span className="deck-subject">{sqlDeck.subject}</span><span className="deck-visibility">Public</span></div>
    <Heading>{sqlDeck.title}</Heading>
    <p className="deck-creator">{sqlDeck.subject} · by {sqlDeck.creator}</p>
    <p className="deck-count">{catalog.cards.length} {catalog.cards.length === 1 ? 'card' : 'cards'} · {available} {available === 1 ? 'topic' : 'topics'} with cards</p>
    <a className="primary-button" href={sqlDeck.href}>View deck</a>
  </article>
}

export function HomeScreen({ catalog }: { catalog: Catalog }) {
  const heading = useScreenHeading()
  return <div className="deck-page home-page">
    <section className="home-hero">
      <p className="eyebrow">One concept at a time.</p>
      <h1 ref={heading} tabIndex={-1}>What would you like to learn?</h1>
      <p>Study the SQL collection today. Creating flashcards from your own PDF is coming soon.</p>
    </section>
    <div className="home-choices">
      <section className="home-choice">
        <span className="choice-icon" aria-hidden="true">▤</span>
        <h2>Study existing flashcards</h2>
        <p>Find decks by subject or creator. Start with the SQL collection.</p>
        <a className="primary-button" href="#/discover">Explore decks</a>
      </section>
      <section className="home-choice">
        <span className="choice-icon" aria-hidden="true">+</span>
        <h2>Create your own deck</h2>
        <p>Planned: bring a PDF for any subject, review the cards, then keep them private or share.</p>
        <div className="choice-action"><a className="quiet-button" href="#/decks/new">Create from PDF</a><span className="coming-soon">Coming soon</span></div>
      </section>
    </div>
    <section aria-labelledby="available-decks-title">
      <div className="deck-section-heading"><h2 id="available-decks-title">Available now</h2><a className="quiet-button" href="#/library">Open my collection</a></div>
      <div className="deck-results"><DeckCard catalog={catalog} headingLevel={3} /></div>
    </section>
  </div>
}

type SearchScope = 'all' | 'subject' | 'creator' | 'title'
function normalized(value: string) { return value.normalize('NFKC').trim().toLocaleLowerCase() }

export function DiscoverScreen({ catalog }: { catalog: Catalog }) {
  const heading = useScreenHeading()
  const searchInput = useRef<HTMLInputElement>(null)
  const [query, setQuery] = useState('')
  const [scope, setScope] = useState<SearchScope>('all')
  const [subject, setSubject] = useState('all')
  const searchable = scope === 'all' ? `${sqlDeck.title} ${sqlDeck.subject} ${sqlDeck.creator}` : sqlDeck[scope]
  const matches = (subject === 'all' || subject === sqlDeck.subject) && normalized(searchable).includes(normalized(query))
  function clear() {
    setQuery(''); setScope('all'); setSubject('all')
    searchInput.current?.focus()
  }
  return <div className="deck-page">
    <section className="deck-intro"><p className="eyebrow">Discover</p><h1 ref={heading} tabIndex={-1}>Find your next concept</h1><p>Explore the available collection by subject, creator or deck title. SQL is the first collection.</p></section>
    <div className="deck-search" role="search" aria-label="Find flashcard decks">
      <div className="search-field"><label htmlFor="deck-search">Search decks</label><input ref={searchInput} id="deck-search" type="search" maxLength={100} value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Try SQL or MindAtom" /></div>
      <div className="search-field"><label htmlFor="deck-search-scope">Search by</label><select id="deck-search-scope" value={scope} onChange={(event) => setScope(event.target.value as SearchScope)}><option value="all">All fields</option><option value="subject">Subject</option><option value="creator">Creator</option><option value="title">Deck title</option></select></div>
      <div className="search-field"><label htmlFor="deck-subject">Subject</label><select id="deck-subject" value={subject} onChange={(event) => setSubject(event.target.value)}><option value="all">All subjects</option><option value="SQL">SQL</option></select></div>
      <button className="quiet-button" onClick={clear}>Clear filters</button>
    </div>
    <p className="deck-result-count" role="status">{matches ? '1 deck available' : 'No decks found'}</p>
    {matches ? <section aria-label="Available decks" className="deck-results"><DeckCard catalog={catalog} /></section>
      : <section className="deck-unavailable"><h2>No matching decks</h2><p>Try SQL or MindAtom, or clear the filters to see the available collection.</p><button className="primary-button" onClick={clear}>Show all decks</button></section>}
  </div>
}

export function SqlDeckScreen({ catalog }: { catalog: Catalog }) {
  const heading = useScreenHeading()
  const available = availableTopics(catalog)
  return <div className="deck-page">
    <a className="back-link" href="#/discover">Back to Discover</a>
    <section className="deck-detail">
      <div className="deck-card-badges"><span className="deck-subject">SQL</span><span className="deck-visibility">Public</span></div>
      <h1 ref={heading} tabIndex={-1}>{sqlDeck.title}</h1>
      <p className="deck-creator">SQL · by MindAtom</p>
      <p>Build your understanding of SQL, one concept at a time. Reveal answers and explore definitions, concepts, examples and syntax.</p>
      <dl className="deck-facts"><div><dt>Cards available</dt><dd>{catalog.cards.length}</dd></div><div><dt>Topics with cards</dt><dd>{available} of {catalog.topics.length}</dd></div></dl>
      {catalog.topics.length > available && <p>{catalog.topics.length - available} {catalog.topics.length - available === 1 ? 'topic still has' : 'topics still have'} content coming soon.</p>}
      <p>Your completed and incomplete topics stay saved in your account. Studying a card does not mark a topic completed automatically.</p>
      <a className="primary-button" href="#/topics">Study SQL</a>
    </section>
  </div>
}

export function CollectionScreen() {
  const heading = useScreenHeading()
  return <div className="deck-page"><section className="deck-intro"><p className="eyebrow">Your learning space</p><h1 ref={heading} tabIndex={-1}>My collection</h1></section>
    <section className="deck-unavailable"><span className="coming-soon">Coming soon</span><h2>Your own decks and saved collections</h2><p>Creating decks and saving shared decks to a personal collection are not available yet.</p><p>Your existing SQL learning progress is already saved separately in your account. You can keep studying and check your completed topics below.</p><div className="deck-actions"><a className="primary-button" href="#/topics">View my SQL progress</a><a className="quiet-button" href="#/discover">Explore decks</a></div></section>
  </div>
}

export function CreateDeckScreen() {
  const heading = useScreenHeading()
  return <div className="deck-page"><section className="deck-intro"><p className="eyebrow">Create your own deck</p><h1 ref={heading} tabIndex={-1}>Create from PDF</h1></section>
    <section className="deck-unavailable"><span className="coming-soon">Coming soon</span><h2>PDF flashcards are on the way</h2><p>The planned flow will let you bring a PDF, review generated cards, and choose whether to keep your deck private or share it.</p><p>Uploading and processing PDFs are not available yet. For now, start with the SQL collection.</p><a className="primary-button" href="#/discover">Explore available decks</a></section>
  </div>
}
