import { BrowserRouter, Route, Routes } from 'react-router'
import PeopleLayout from './PeopleLayout.jsx'
import { lazy, Suspense } from 'react'

const PersonDetail = lazy(() => import('./PersonDetail.jsx'))

const people = [
  { id: 'an', name: 'An', role: 'Developer' },
  { id: 'binh', name: 'Binh', role: 'Designer' },
]

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/people" element={<PeopleLayout people={people} />}>
          <Route index element={<p>Select a person.</p>} />
          <Route
            path=":id"
            element={
              <section className="person-detail-panel" aria-label="Person details">
                <Suspense
                  fallback={
                    <div aria-busy="true" aria-live="polite">
                      <span className="visually-hidden">Loading person details…</span>
                      <div className="detail-skeleton" aria-hidden="true">
                        <div />
                        <div />
                        <div />
                        <div />
                      </div>
                    </div>
                  }
                >
                  <PersonDetail people={people} />
                </Suspense>
              </section>
            }
          />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}