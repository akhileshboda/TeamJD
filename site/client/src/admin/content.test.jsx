import { afterEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import CollectionList from './components/CollectionList'
import RecordEditor from './components/RecordEditor'
import { TextField } from './components/fields'
import { ToastProvider } from './components/Toasts'
import * as phoneViewport from '../hooks/usePhone'

const json = (body, status = 200) => Promise.resolve(new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } }))

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

const rows = [
  { id: 'a', order: 1, status: 'published', title: 'Alpha', subtitle: 'First', updatedAt: new Date().toISOString(), category: 'posing' },
  { id: 'b', order: 2, status: 'hidden', title: 'Bravo', subtitle: 'Second', updatedAt: new Date().toISOString(), category: 'competition' },
  { id: 'c', order: 3, status: 'changed', title: 'Charlie', subtitle: 'Third', updatedAt: new Date().toISOString(), category: 'posing' },
]

function renderList(path = '/admin/things') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <ToastProvider><Routes>
        <Route path="/admin/things/*" element={(
          <CollectionList
            collection="things"
            title="Things"
            noun="thing"
            newDraft={{}}
            filters={[{ key: 'category', label: 'Category', anyLabel: 'Any category', options: [{ value: 'posing', label: 'Posing' }], match: (row, value) => row.category === value }]}
            emptyText="Nothing yet."
          />
        )} />
      </Routes></ToastProvider>
    </MemoryRouter>,
  )
}

describe('collection list', () => {
  it('filters by Live, Offline and Unpublished changes, custom filters and search, from the URL', async () => {
    vi.stubGlobal('fetch', vi.fn(() => json({ items: rows })))
    renderList('/admin/things?category=posing')
    expect(await screen.findByRole('link', { name: 'Alpha' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Bravo' })).not.toBeInTheDocument()

    expect(screen.getByRole('button', { name: /Off the site/ })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Unpublished changes/ }))
    expect(screen.queryByRole('link', { name: 'Alpha' })).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Charlie' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /^Live/ }))
    expect(screen.getByRole('link', { name: 'Alpha' })).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText('Search things'), { target: { value: 'zzz' } })
    expect(screen.getByText('Nothing matches these filters.')).toBeInTheDocument()
  })

  it('offers only the bulk actions that apply, each named the same as everywhere else', async () => {
    vi.stubGlobal('fetch', vi.fn(() => json({ items: rows })))
    renderList()
    const bar = () => within(screen.getByRole('region', { name: 'Selected things' }))
    const labels = () => bar().getAllByRole('button').map((button) => button.textContent)
    fireEvent.click(await screen.findByRole('button', { name: 'Select' }))
    fireEvent.click(screen.getByLabelText('Select Bravo'))
    expect(labels()).toEqual(['Select all 3', 'Go live', 'Delete', 'Done'])
    fireEvent.click(screen.getByLabelText('Select Charlie'))
    expect(labels()).toEqual(['Select all 3', 'Go live (1)', 'Publish changes (1)', 'Take offline (1)', 'Delete', 'Done'])
    fireEvent.click(screen.getByLabelText('Select Bravo'))
    expect(labels()).toEqual(['Select all 3', 'Publish changes', 'Take offline', 'Delete', 'Done'])
  })

  it('sends each bulk action only the rows it applies to, and reports what could not change', async () => {
    const bulk = []
    vi.stubGlobal('fetch', vi.fn((url, init = {}) => {
      if (url.endsWith('/bulk')) {
        bulk.push(JSON.parse(init.body))
        return json({ done: [], failed: [{ collection: 'things', id: 'b', error: 'Some fields need attention.', fields: { caption: 'Add a caption.' } }] })
      }
      return json({ items: rows })
    }))
    renderList()
    fireEvent.click(await screen.findByRole('button', { name: 'Select' }))
    fireEvent.click(screen.getByRole('button', { name: 'Select all 3' }))
    fireEvent.click(within(screen.getByRole('region', { name: 'Selected things' })).getByRole('button', { name: 'Go live (1)' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('1 could not change: Bravo (Add a caption.)')
    expect(bulk).toEqual([{ action: 'publish', ids: ['b'] }])
  })

  it('asks before taking items offline or deleting them', async () => {
    vi.stubGlobal('fetch', vi.fn(() => json({ items: rows })))
    renderList()
    fireEvent.click(await screen.findByRole('button', { name: 'Select' }))
    fireEvent.click(screen.getByLabelText('Select Alpha'))
    fireEvent.click(screen.getByLabelText('Select Charlie'))
    fireEvent.click(screen.getByRole('button', { name: 'Take offline' }))
    expect(screen.getByRole('alertdialog', { name: 'Take 2 things offline?' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))
    fireEvent.click(screen.getByRole('button', { name: 'Delete' }))
    expect(screen.getByRole('alertdialog', { name: 'Delete 2 things?' })).toBeInTheDocument()
  })

  it('shows a plain list and exposes selection only after Select', async () => {
    vi.stubGlobal('fetch', vi.fn(() => json({ items: rows })))
    renderList()
    const list = await screen.findByRole('list', { name: 'Things' })
    expect(within(list).queryByRole('checkbox')).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Select' }))
    fireEvent.click(screen.getByRole('button', { name: 'Select all 3' }))
    expect(within(list).getAllByRole('checkbox', { checked: true })).toHaveLength(3)
    const charlie = within(list).getByRole('link', { name: 'Charlie' }).closest('li')
    expect(within(charlie).getByText('Unpublished changes')).toBeInTheDocument()
  })

  it('switches a row live and offline, and says what is missing when it cannot go live', async () => {
    const bulk = []
    vi.stubGlobal('fetch', vi.fn((url, init = {}) => {
      if (url.endsWith('/bulk')) {
        const body = JSON.parse(init.body)
        bulk.push(body)
        if (body.action === 'publish') {
          return json({ done: [], failed: [{ collection: 'things', id: 'b', error: 'Some fields need attention.', fields: { caption: 'Add a caption.' } }] })
        }
        return json({ done: [{ collection: 'things', id: 'a' }], failed: [] })
      }
      return json({ items: rows })
    }))
    renderList()
    const alpha = await screen.findByRole('switch', { name: 'Live: Alpha' })
    expect(alpha).toHaveAttribute('aria-checked', 'true')
    fireEvent.click(alpha)
    expect(await screen.findByRole('status')).toHaveTextContent('“Alpha” is offline.')

    const bravo = screen.getByRole('switch', { name: 'Live: Bravo' })
    expect(bravo).toHaveAttribute('aria-checked', 'false')
    fireEvent.click(bravo)
    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('“Bravo” cannot go live yet. Add a caption.')
    expect(within(alert).getByRole('link', { name: 'Open it' })).toHaveAttribute('href', '/admin/things/b')
    // The success toast from the same list was replaced, not stacked.
    expect(screen.queryByText(/“Alpha” is offline/)).not.toBeInTheDocument()
    expect(bulk).toEqual([{ action: 'unpublish', ids: ['a'] }, { action: 'publish', ids: ['b'] }])
  })

  it('has no Live switch where items cannot be taken offline', async () => {
    vi.stubGlobal('fetch', vi.fn(() => json({ items: rows })))
    render(
      <MemoryRouter initialEntries={['/admin/things']}>
        <ToastProvider><Routes>
          <Route path="/admin/things/*" element={<CollectionList collection="things" title="Things" noun="thing" canHide={false} emptyText="" />} />
        </Routes></ToastProvider>
      </MemoryRouter>,
    )
    expect(await screen.findByRole('link', { name: 'Alpha' })).toBeInTheDocument()
    expect(screen.queryByRole('switch')).not.toBeInTheDocument()
    expect(screen.queryByRole('columnheader', { name: 'Live' })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Unpublished changes/ })).toBeInTheDocument()
  })
})

const liveRecord = { id: 'a', status: 'published', draft: { caption: 'Live caption' }, published: { caption: 'Live caption' } }
const draftRecord = { id: 'a', status: 'draft', draft: { caption: '' }, published: null }

function editorServer({ publishFails = false, start = liveRecord } = {}) {
  const calls = []
  let rev = 3
  const record = { ...start, rev, usage: [], updatedAt: new Date().toISOString() }
  const fetchMock = vi.fn((url, init = {}) => {
    calls.push([init.method || 'GET', url, init.body && JSON.parse(init.body)])
    if (url.endsWith('/preview')) return json({ results: [] })
    if (init.method === 'PUT') {
      const body = JSON.parse(init.body)
      if (body.rev !== rev) return json({ error: 'Changed in another tab.' }, 409)
      rev += 1
      return json({ ...record, rev, draft: body.draft, status: 'changed' })
    }
    if (url.endsWith('/publish')) {
      if (publishFails) return json({ error: 'Some fields need attention before this can go live.', fields: { caption: 'Add a short caption.' } }, 422)
      rev += 1
      return json({ ...record, rev, status: 'published', published: record.draft })
    }
    if (url.endsWith('/unpublish')) {
      rev += 1
      return json({ ...record, rev, status: 'hidden', published: null })
    }
    if (url.endsWith('/discard')) {
      rev += 1
      return json({ ...record, rev, status: 'published', draft: record.published })
    }
    return json(record)
  })
  return { fetchMock, calls }
}

function renderEditor({ state } = {}) {
  return render(
    <MemoryRouter initialEntries={[{ pathname: '/admin/things/a', state }]}>
      <ToastProvider><Routes>
        <Route path="/admin/things/:id" element={(
          <RecordEditor
            collection="things"
            id="a"
            backTo="/admin/things"
            backLabel="Things"
            noun="thing"
            titleOf={(draft) => draft.caption}
            previewPath={() => null}
            siteLocation={() => ['the Things page', 'the Home page']}
            renderFields={({ draft, update, errors }) => (
              <TextField label="Caption" value={draft.caption} error={errors.caption} onChange={(caption) => update({ caption })} />
            )}
          />
        )} />
      </Routes></ToastProvider>
    </MemoryRouter>,
  )
}

describe('record editor', () => {
  it('keeps a delayed save from changing the next record’s revision', async () => {
    const first = { ...liveRecord, id: 'a', rev: 3 }
    const second = { ...liveRecord, id: 'b', rev: 11, draft: { caption: 'Second caption' } }
    let finishFirst
    const saveFirst = new Promise((resolve) => { finishFirst = resolve })
    const fetchMock = vi.fn((url, { method, body } = {}) => {
      if (url.endsWith('/preview')) return json({})
      const record = url.endsWith('/a') ? first : second
      if (method !== 'PUT') return json(record)
      if (record === first) return saveFirst
      return json({ ...second, rev: 12, draft: JSON.parse(body).draft })
    })
    vi.stubGlobal('fetch', fetchMock)
    const editor = (id) => (
      <MemoryRouter>
        <ToastProvider>
          <RecordEditor collection="things" id={id} backTo="/admin/things" backLabel="Things" noun="thing"
            titleOf={(draft) => draft.caption}
            renderFields={({ draft, update }) => (
              <TextField label="Caption" value={draft.caption} onChange={(caption) => update({ caption })} />
            )} />
        </ToastProvider>
      </MemoryRouter>
    )
    const { rerender } = render(editor('a'))
    fireEvent.change(await screen.findByRole('textbox', { name: 'Caption' }), { target: { value: 'First edit' } })
    const findSave = (id) => fetchMock.mock.calls.find(([url, options]) => url.endsWith(`/${id}`) && options?.method === 'PUT')
    await waitFor(() => expect(findSave('a')).toBeDefined(), { timeout: 2500 })
    rerender(editor('b'))
    await screen.findByDisplayValue('Second caption')
    await act(async () => finishFirst(await json({ ...first, rev: 4, draft: { caption: 'First edit' } })))
    fireEvent.change(screen.getByRole('textbox', { name: 'Caption' }), { target: { value: 'Second edit' } })
    await waitFor(() => expect(findSave('b')).toBeDefined(), { timeout: 2500 })
    expect(JSON.parse(findSave('b')[1].body)).toEqual({ draft: { caption: 'Second edit' }, rev: 11 })
  })

  it('offers one phone discard action outside the desktop publishing controls', async () => {
    vi.spyOn(phoneViewport, 'usePhone').mockReturnValue(true)
    const { fetchMock, calls } = editorServer({
      start: { ...liveRecord, status: 'changed', draft: { caption: 'Saved draft' } },
    })
    vi.stubGlobal('fetch', fetchMock)
    renderEditor()
    const discard = await screen.findByRole('button', { name: 'Discard changes' })
    expect(within(screen.getByRole('region', { name: 'Publishing' })).queryByRole('button', { name: 'Discard changes' }))
      .not.toBeInTheDocument()

    fireEvent.click(discard)
    const dialog = screen.getByRole('alertdialog', { name: 'Discard your changes?' })
    fireEvent.click(within(dialog).getByRole('button', { name: 'Cancel' }))
    expect(screen.getByLabelText('Caption')).toHaveValue('Saved draft')
    expect(calls.some(([, url]) => url.endsWith('/discard'))).toBe(false)

    fireEvent.click(discard)
    fireEvent.click(within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Discard changes' }))
    await waitFor(() => expect(screen.getByLabelText('Caption')).toHaveValue('Live caption'))
    expect(calls.filter(([, url]) => url.endsWith('/discard'))).toEqual([
      ['POST', '/api/admin/collections/things/a/discard', { rev: 3 }],
    ])
    expect(screen.queryByRole('button', { name: 'Discard changes' })).not.toBeInTheDocument()
  })

  it('autosaves edits as a draft with the current revision, then publishes', async () => {
    const { fetchMock, calls } = editorServer()
    vi.stubGlobal('fetch', fetchMock)
    renderEditor()
    const field = await screen.findByLabelText('Caption')
    // One status line under the title, and one Publish button, off until something is waiting.
    expect(screen.getByText('Live on the Things page and the Home page')).toBeInTheDocument()
    expect(screen.getByText('Everything is published')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Publish' })).toBeDisabled()

    fireEvent.change(field, { target: { value: 'New caption' } })
    expect(screen.getByRole('button', { name: 'Publish' })).toBeEnabled()
    expect(screen.getByRole('button', { name: 'Discard changes' })).toBeInTheDocument()
    await waitFor(() => expect(calls.some(([method]) => method === 'PUT')).toBe(true), { timeout: 3000 })
    const put = calls.find(([method]) => method === 'PUT')
    expect(put[2]).toEqual({ draft: { caption: 'New caption' }, rev: 3 })
    await screen.findByText('Changes not published yet')

    fireEvent.click(screen.getByRole('button', { name: 'Publish' }))
    expect(await screen.findByText('Changes published. They are live now.')).toBeInTheDocument()
  })

  it('takes the item off the site and puts it back with the one button', async () => {
    const { fetchMock, calls } = editorServer()
    vi.stubGlobal('fetch', fetchMock)
    renderEditor()
    fireEvent.click(await screen.findByRole('button', { name: 'Take off the site' }))
    expect(await screen.findByText(/^Offline now\. Your edits are kept/)).toBeInTheDocument()
    expect(screen.getByText('Off the site. Nobody sees it until you put it on.')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Take off the site' })).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Put on the site' }))
    expect(await screen.findByText('Live now.')).toBeInTheDocument()
    expect(calls.filter(([method]) => method === 'POST').map(([, url]) => url.split('/').pop())).toEqual(['unpublish', 'publish'])
  })

  it('keeps an offline item offline and points at the fields to fill when going live is refused', async () => {
    const { fetchMock } = editorServer({ start: draftRecord, publishFails: true })
    vi.stubGlobal('fetch', fetchMock)
    renderEditor()
    const put = await screen.findByRole('button', { name: 'Put on the site' })
    expect(screen.getByText('Off the site. Nobody sees it until you put it on.')).toBeInTheDocument()
    fireEvent.click(put)
    expect(await screen.findByRole('alert')).toHaveTextContent('Some fields need attention')
    expect(screen.getByRole('button', { name: 'Put on the site' })).toBeInTheDocument()
    await waitFor(() => expect(screen.getByLabelText('Caption')).toHaveFocus())
  })

  it('shows the fields the list found missing when opened from it', async () => {
    vi.stubGlobal('fetch', editorServer({ start: draftRecord }).fetchMock)
    renderEditor({ state: { fieldErrors: { caption: 'Add a short caption.' } } })
    expect(await screen.findByText('Add a short caption.')).toBeInTheDocument()
    await waitFor(() => expect(screen.getByLabelText('Caption')).toHaveFocus())
  })

  it('shows the fields to fix when publishing fails validation', async () => {
    const { fetchMock } = editorServer({ publishFails: true })
    vi.stubGlobal('fetch', fetchMock)
    renderEditor()
    fireEvent.change(await screen.findByLabelText('Caption'), { target: { value: '' } })
    fireEvent.click(screen.getByRole('button', { name: 'Publish' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Some fields need attention')
    expect(screen.getByText('Add a short caption.')).toBeInTheDocument()
  })

  it('marks only optional fields, never required ones', async () => {
    vi.stubGlobal('fetch', editorServer().fetchMock)
    renderEditor()
    await screen.findByLabelText('Caption')
    expect(screen.getByText('optional')).toBeInTheDocument()
    expect(screen.queryByText('Required')).not.toBeInTheDocument()
  })
})
