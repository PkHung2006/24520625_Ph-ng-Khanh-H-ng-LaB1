import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import App from './App.jsx'

afterEach(cleanup)

test('selecting a person changes the URL and keeps the list visible', () => {
    window.history.replaceState({}, '', '/people')
    render(<App />)

    const personLink = screen.getByRole('link', { name: 'An' })
    fireEvent.click(personLink)

    expect(window.location.pathname).toBe('/people/an')
    expect(screen.getByRole('navigation', { name: 'People directory' })).toBeTruthy()
    expect(personLink.getAttribute('aria-current')).toBe('page')
})

test('opening a valid person URL shows the name and role', async () => {
    window.history.replaceState({}, '', '/people/an')
    render(<App />)

    await screen.findByText('Developer')
    const details = screen.getByRole('main')

    expect(details.textContent).toContain('An')
    expect(details.textContent).toContain('Developer')
})

test('opening an unknown person URL shows a 404 message', async () => {
    window.history.replaceState({}, '', '/people/unknown')
    render(<App />)

    const alert = await screen.findByRole('alert')
    expect(alert.textContent).toBe('404: Person Not Found')
})