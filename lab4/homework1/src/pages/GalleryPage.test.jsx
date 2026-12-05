import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import App from '../App';

beforeAll(() => {
  if (!HTMLDialogElement.prototype.showModal) {
    HTMLDialogElement.prototype.showModal = function showModal() {
      this.open = true;
    };
  }
  if (!HTMLDialogElement.prototype.close) {
    HTMLDialogElement.prototype.close = function close() {
      this.open = false;
      this.dispatchEvent(new Event('close'));
    };
  }
});

afterEach(() => {
  cleanup();
});

describe('Homework 1 — Photo & Evidence Gallery SPA', () => {
  it('filters records when deep-linked with ?category=evidence', () => {
    render(
      <MemoryRouter initialEntries={['/?category=evidence']}>
        <App />
      </MemoryRouter>
    );

    const evidenceBtn = screen.getByRole('button', { name: 'Evidence' });
    expect(evidenceBtn.getAttribute('aria-pressed')).toBe('true');
    expect(
      screen.getByText(/Showing 2 of 6 verified records/i)
    ).toBeTruthy();
  });

  it('opens the native <dialog> lightbox when deep-linked with ?photoId=ev-101 and closes cleanly', () => {
    render(
      <MemoryRouter initialEntries={['/?category=evidence&photoId=ev-101']}>
        <App />
      </MemoryRouter>
    );

    const dialog = document.querySelector('dialog.lightbox-dialog');
    expect(dialog).toBeTruthy();
    expect(dialog.open).toBe(true);

    const closeBtn = screen.getByRole('button', {
      name: /Close photo lightbox/i,
    });
    expect(closeBtn).toBeTruthy();

    fireEvent.click(closeBtn);
    expect(dialog.open).toBe(false);
  });

  it('renders an accessible alert banner for an invalid photoId', () => {
    render(
      <MemoryRouter initialEntries={['/?photoId=non-existent-id']}>
        <App />
      </MemoryRouter>
    );

    const alert = screen.getByRole('alert');
    expect(alert.textContent).toContain('non-existent-id');
  });

  it('renders 404 boundary on unknown routes', () => {
    render(
      <MemoryRouter initialEntries={['/unknown-route']}>
        <App />
      </MemoryRouter>
    );

    const alert = screen.getByRole('alert');
    expect(alert.textContent).toContain('404');
  });
});
