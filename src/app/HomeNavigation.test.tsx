import { StrictMode } from 'react'
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { beforeEach, expect, test, vi } from 'vitest'
import { loadCatalog, type Catalog } from '../content/catalog'
import type { ProgressRepository } from '../domain/progress'
import { LearningApp } from './LearningApp'

beforeEach(() => { window.history.replaceState(null, '', '/') })

function navigate(hash: string) {
  act(() => {
    window.history.pushState(null, '', hash)
    window.dispatchEvent(new HashChangeEvent('hashchange'))
  })
}

function repository() {
  return {
    getAll: vi.fn().mockResolvedValue([]),
    setTopicCovered: vi.fn(),
    close: vi.fn(),
  } satisfies ProgressRepository
}

test.each(['', '#/home'])('opens Home at %s with the real SQL collection and accessible navigation', async (hash) => {
  navigate(hash || '/')
  const store = repository()
  render(<StrictMode><LearningApp progressRepository={store} /></StrictMode>)
  expect(screen.getByRole('heading', { name: 'What would you like to learn?' })).toHaveFocus()
  expect(screen.getByRole('link', { name: 'MindAtom home' })).toHaveAttribute('href', '#/home')
  const nav = screen.getByRole('navigation')
  expect(within(nav).getByRole('link', { name: 'Home' })).toHaveAttribute('aria-current', 'page')
  expect(within(nav).getAllByRole('link')).toHaveLength(4)
  expect(screen.getByText('6 cards · 3 topics with cards')).toBeVisible()
  expect(screen.getByRole('heading', { name: 'SQL Flashcards' })).toBeVisible()
  expect(screen.getAllByRole('article')).toHaveLength(1)
  expect(screen.getByRole('link', { name: 'Create from PDF' })).toHaveAttribute('href', '#/decks/new')
  expect(screen.getByText('Coming soon', { exact: true })).toBeVisible()
  await waitFor(() => expect(store.getAll).toHaveBeenCalled())
  expect(store.setTopicCovered).not.toHaveBeenCalled()
  expect(document.title).toContain('Home | MindAtom')
})

test('Home connects Discover, SQL details and the original flashcard flow', async () => {
  const store = repository()
  render(<LearningApp progressRepository={store} />)
  fireEvent.click(screen.getByRole('link', { name: 'Explore decks' }))
  expect(await screen.findByRole('heading', { name: 'Find your next concept' })).toHaveFocus()
  expect(screen.getByRole('link', { name: 'Discover' })).toHaveAttribute('aria-current', 'page')
  fireEvent.click(screen.getByRole('link', { name: 'View deck' }))
  expect(await screen.findByRole('heading', { name: 'SQL Flashcards', level: 1 })).toHaveFocus()
  expect(screen.getByText('3 of 14')).toBeVisible()
  expect(screen.getByText('11 topics still have content coming soon.')).toBeVisible()
  fireEvent.click(screen.getByRole('link', { name: 'Study SQL' }))
  await screen.findByRole('link', { name: 'Start learning Joins' })
  expect(screen.getAllByRole('article')).toHaveLength(14)
  fireEvent.click(screen.getByRole('link', { name: 'Start learning Joins' }))
  expect(await screen.findByRole('heading', { name: 'Inner Join', level: 1 })).toHaveFocus()
  fireEvent.click(screen.getByRole('button', { name: 'Reveal answer' }))
  expect(screen.getByRole('region', { name: 'Answer' })).toBeVisible()
  expect(store.setTopicCovered).not.toHaveBeenCalled()
})

test('discovery searches the actual seed by normalized subject, creator and title, with no-match recovery', () => {
  navigate('#/discover')
  render(<LearningApp progressRepository={repository()} />)
  const search = screen.getByRole('searchbox', { name: 'Search decks' })
  const scope = screen.getByRole('combobox', { name: 'Search by' })
  expect(search).toHaveAttribute('maxlength', '100')
  for (const [value, query] of [['subject', '  ｓｑｌ  '], ['creator', '  mInDaToM '], ['title', 'FLASHCARDS']]) {
    fireEvent.change(scope, { target: { value } })
    fireEvent.change(search, { target: { value: query } })
    expect(screen.getByText('1 deck available')).toBeVisible()
    expect(screen.getByRole('link', { name: 'View deck' })).toBeVisible()
  }
  fireEvent.change(scope, { target: { value: 'subject' } })
  fireEvent.change(search, { target: { value: 'MindAtom' } })
  expect(screen.getByText('No decks found')).toBeVisible()
  expect(screen.queryByRole('link', { name: 'View deck' })).not.toBeInTheDocument()
  const showAll = screen.getByRole('button', { name: 'Show all decks' })
  showAll.focus()
  fireEvent.click(showAll)
  expect(search).toHaveValue('')
  expect(search).toHaveFocus()
  expect(scope).toHaveValue('all')
  expect(screen.getByRole('link', { name: 'View deck' })).toBeVisible()
  fireEvent.change(screen.getByRole('combobox', { name: 'Subject' }), { target: { value: 'SQL' } })
  fireEvent.change(search, { target: { value: '<script>private deck</script>' } })
  expect(screen.getByText('No decks found')).toBeVisible()
  fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }))
  expect(search).toHaveFocus()
  expect(screen.getByRole('combobox', { name: 'Subject' })).toHaveValue('all')
  expect(screen.getAllByRole('article')).toHaveLength(1)
})

test('My collection and Create deck explain unavailable features and offer working learning exits', async () => {
  const store = repository()
  render(<LearningApp progressRepository={store} />)
  fireEvent.click(screen.getByRole('link', { name: 'Open my collection' }))
  expect(await screen.findByRole('heading', { name: 'My collection', level: 1 })).toHaveFocus()
  expect(screen.getByRole('link', { name: 'My collection' })).toHaveAttribute('aria-current', 'page')
  expect(screen.getByText('Creating decks and saving shared decks to a personal collection are not available yet.')).toBeVisible()
  expect(screen.getByRole('link', { name: 'View my SQL progress' })).toHaveAttribute('href', '#/topics')
  fireEvent.click(screen.getByRole('link', { name: 'Create deck' }))
  expect(await screen.findByRole('heading', { name: 'Create from PDF', level: 1 })).toHaveFocus()
  expect(screen.getByRole('link', { name: 'Create deck' })).toHaveAttribute('aria-current', 'page')
  expect(screen.getByText(/Uploading and processing PDFs are not available yet/)).toBeVisible()
  expect(document.querySelector('input[type="file"]')).not.toBeInTheDocument()
  expect(screen.queryByRole('button', { name: /save|publish|generate|upload/i })).not.toBeInTheDocument()
  fireEvent.click(screen.getByRole('link', { name: 'Explore available decks' }))
  await screen.findByRole('heading', { name: 'Find your next concept' })
  expect(store.setTopicCovered).not.toHaveBeenCalled()
})

test('Back, Forward and remount retain destinations and reset revealed answers after leaving study', async () => {
  const store = repository()
  const view = render(<LearningApp progressRepository={store} />)
  fireEvent.click(screen.getByRole('link', { name: 'View deck' }))
  await screen.findByRole('heading', { name: 'SQL Flashcards', level: 1 })
  fireEvent.click(screen.getByRole('link', { name: 'Home' }))
  await screen.findByRole('heading', { name: 'What would you like to learn?' })
  act(() => { window.history.back() })
  expect(await screen.findByRole('heading', { name: 'SQL Flashcards', level: 1 })).toHaveFocus()
  act(() => { window.history.forward() })
  await screen.findByRole('heading', { name: 'What would you like to learn?' })
  navigate('#/topics/joins/cards/joins-left-basic')
  fireEvent.click(screen.getByRole('button', { name: 'Reveal answer' }))
  fireEvent.click(screen.getByRole('link', { name: 'Home' }))
  await screen.findByRole('heading', { name: 'What would you like to learn?' })
  act(() => { window.history.back() })
  expect(await screen.findByRole('heading', { name: 'Left Join', level: 1 })).toHaveFocus()
  expect(screen.queryByRole('region', { name: 'Answer' })).not.toBeInTheDocument()
  navigate('#/decks/sql-flashcards')
  view.unmount()
  render(<LearningApp progressRepository={repository()} />)
  expect(screen.getByRole('heading', { name: 'SQL Flashcards', level: 1 })).toHaveFocus()
  expect(window.location.hash).toBe('#/decks/sql-flashcards')
})

test.each(['#/decks/unknown', '#/decks/sql-flashcards/cards/basic-select', '#/library/unknown'])('unknown navigation %s does not substitute the SQL deck', (hash) => {
  navigate(hash)
  render(<LearningApp progressRepository={repository()} />)
  expect(screen.getByRole('heading', { name: "This card isn't available" })).toHaveFocus()
  expect(screen.queryByRole('link', { name: 'Study SQL' })).not.toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Back to topics' })).toHaveAttribute('href', '#/topics')
})

test('deck counts come from available content, including an empty catalogue', () => {
  const original = loadCatalog()
  const reduced = { ...original, cards: original.cards.filter((card) => card.id === 'basic-select') }
  const view = render(<LearningApp loadContent={() => reduced} progressRepository={repository()} />)
  expect(screen.getByText('1 card · 1 topic with cards')).toBeVisible()
  view.unmount()
  const empty: Catalog = { schemaVersion: 1, contentVersion: 'empty', cards: [], topics: [] }
  render(<LearningApp loadContent={() => empty} progressRepository={repository()} />)
  expect(screen.getByText('0 cards · 0 topics with cards')).toBeVisible()
  navigate('#/decks/sql-flashcards')
  expect(screen.getByText('0 of 0')).toBeVisible()
  expect(screen.queryByText(/topics still have content coming soon/)).not.toBeInTheDocument()
})

test('failed content can recover into Home without faking an available deck before load', () => {
  const loader = vi.fn().mockImplementationOnce(() => { throw new Error('Invalid content') }).mockImplementation(loadCatalog)
  render(<LearningApp loadContent={loader} progressRepository={repository()} />)
  expect(screen.getByRole('heading', { name: "We couldn't load the cards" })).toBeVisible()
  expect(screen.queryByRole('link', { name: 'View deck' })).not.toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Try again' }))
  expect(screen.getByRole('heading', { name: 'What would you like to learn?' })).toHaveFocus()
  expect(screen.getByRole('link', { name: 'View deck' })).toBeVisible()
})
