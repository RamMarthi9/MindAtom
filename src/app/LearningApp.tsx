import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { loadCatalog, type Catalog } from '../content/catalog'
import { resolveRoute } from './routes'
import { TopicListScreen } from './screens/TopicListScreen'
import { LearningScreen } from './screens/LearningScreen'
import { CollectionScreen, CreateDeckScreen, DiscoverScreen, HomeScreen, SqlDeckScreen } from './screens/DeckScreens'
import { Brand } from './components/Brand'
import { ProgressNotice } from './components/TopicCompletion'
import { useTopicProgress } from './useTopicProgress'
import { createProgressRepository } from '../storage/indexedDbProgress'
import type { ProgressRepository } from '../domain/progress'
import './App.css'

function subscribeToRoute(onChange: () => void) {
  window.addEventListener('hashchange', onChange)
  return () => window.removeEventListener('hashchange', onChange)
}
function readHash() { return window.location.hash }
type ContentState = { kind: 'ready'; catalog: Catalog } | { kind: 'error' }
function readContent(loader: () => Catalog): ContentState {
  try { return { kind: 'ready', catalog: loader() } }
  catch { return { kind: 'error' } }
}

function Notice({ title, children }: { title: string; children: React.ReactNode }) {
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => { heading.current?.focus() }, [])
  return <section className="empty-state"><h1 ref={heading} tabIndex={-1}>{title}</h1>{children}</section>
}

export function LearningApp({ loadContent = loadCatalog, progressRepository, accountControls, importControls, refreshProgressToken = 0 }: {
  loadContent?: () => Catalog
  progressRepository?: ProgressRepository
  accountControls?: React.ReactNode
  importControls?: React.ReactNode
  refreshProgressToken?: number
}) {
  const [content, setContent] = useState(() => readContent(loadContent))
  const [repository] = useState(() => progressRepository ?? createProgressRepository())
  const progress = useTopicProgress(content.kind === 'ready' ? content.catalog : null, repository)
  const reloadProgress = progress.reload
  useEffect(() => { if (refreshProgressToken > 0) void reloadProgress() }, [refreshProgressToken, reloadProgress])
  const hash = useSyncExternalStore(subscribeToRoute, readHash)
  const route = content.kind === 'ready' ? resolveRoute(hash, content.catalog) : null
  const title = route?.kind === 'card' ? route.card.title : route?.kind === 'home' ? 'Home'
    : route?.kind === 'discover' ? 'Discover' : route?.kind === 'collection' ? 'My collection'
      : route?.kind === 'create' ? 'Create from PDF' : route?.kind === 'deck' ? 'SQL Flashcards' : 'Learn SQL'
  const activeNavigation = route?.kind === 'deck' || route?.kind === 'topics' || route?.kind === 'card' ? 'discover' : route?.kind
  useEffect(() => { document.title = `${title} | MindAtom - One concept at a time.` }, [title])

  return <div className="app-shell app-shell--navigation">
    <a className="skip-link" href="#main-content" onClick={(event) => {
      event.preventDefault()
      document.getElementById('main-content')?.focus()
    }}>Skip to content</a>
    <header className="site-header navigation-header">
      <Brand logoOnly />
      <nav className="primary-navigation" aria-label="Main navigation">
        <a href="#/home" aria-current={activeNavigation === 'home' ? 'page' : undefined}>Home</a>
        <a href="#/discover" aria-current={activeNavigation === 'discover' ? 'page' : undefined}>Discover</a>
        <a href="#/library" aria-current={activeNavigation === 'collection' ? 'page' : undefined}>My collection</a>
        <a href="#/decks/new" className="navigation-create" aria-current={activeNavigation === 'create' ? 'page' : undefined}>Create deck</a>
      </nav>
      <div className="navigation-account">{accountControls}</div>
    </header>
    <main id="main-content" tabIndex={-1}>
      <ProgressNotice progress={progress} />
      {content.kind === 'error' ? <Notice title="We couldn't load the cards">
        <p>Please try loading the learning collection again.</p>
        <button className="primary-button" onClick={() => setContent(readContent(loadContent))}>Try again</button>
      </Notice> : route?.kind === 'home' ? <HomeScreen catalog={content.catalog} />
        : route?.kind === 'discover' ? <DiscoverScreen catalog={content.catalog} />
          : route?.kind === 'collection' ? <CollectionScreen />
            : route?.kind === 'create' ? <CreateDeckScreen />
              : route?.kind === 'deck' ? <SqlDeckScreen catalog={content.catalog} />
                : route?.kind === 'topics' ? <TopicListScreen key="topics" catalog={content.catalog} progress={progress} />
        : route?.kind === 'card' ? <LearningScreen key={hash} topic={route.topic} card={route.card} cards={route.cards} progress={progress} />
          : <Notice key={hash} title="This card isn't available"><p>The link may be out of date. Choose a topic to continue learning.</p><div className="deck-actions"><a className="primary-button" href="#/topics">Back to topics</a><a className="quiet-button" href="#/home">Back to Home</a></div></Notice>}
      {importControls}
    </main>
    <footer className="site-footer"><span>Learn. Revisit. Understand.</span><span>Progress is saved to your account</span></footer>
  </div>
}
