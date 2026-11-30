import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import InsightsPage from './insights';
import ArticlePage from './article';
import ContactPage from './contact';
import { getInsights } from '@/lib/insights';

const post = getInsights()[0];
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });
describe('Public Insights pages', () => {
  it('lists only the approved article once, without filters or API access', () => {
    const mock = vi.fn(); vi.stubGlobal('fetch', mock);
    render(<MemoryRouter><InsightsPage /></MemoryRouter>);
    expect(screen.getAllByRole('link', { name: post.title })).toHaveLength(1);
    expect(screen.getAllByRole('link', { name: 'Read article' })).toHaveLength(1);
    expect(screen.queryByRole('heading', { name: 'Browse articles' })).not.toBeInTheDocument();
    expect(screen.getByText(/December 1, 2026/)).toBeInTheDocument();
    expect(mock).not.toHaveBeenCalled();
  });
  it('renders the approved article without related unpublished entries', () => {
    render(<MemoryRouter initialEntries={['/insights/ai-instruction-drift']}><Routes><Route path="/insights/:slug" element={<ArticlePage />} /></Routes></MemoryRouter>);
    expect(screen.getByRole('heading', { level: 1, name: post.title })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Related articles' })).not.toBeInTheDocument();
    expect(screen.getByText(/December 1, 2026/)).toBeInTheDocument();
    expect(screen.getByText('First available online November 29, 2026.')).toBeInTheDocument();
    const image = screen.getByRole('img', { name: post.illustration!.alt });
    expect(image).toHaveAttribute('width', '1440');
    expect(image).toHaveAttribute('height', '810');
    expect(image.getAttribute('srcset')).toContain('720w');
  });
  it.each(['17-short-prompts-for-deeper-thinking','first-native-generated-post','drift-defenses-claude-instructions','unknown'])('does not render unavailable article %s', slug => {
    render(<MemoryRouter initialEntries={[`/insights/${slug}`]}><Routes><Route path="/insights/:slug" element={<ArticlePage />} /></Routes></MemoryRouter>);
    expect(screen.getByRole('heading', { name: 'Article not found' })).toBeInTheDocument();
  });
  it('offers direct contact links with no form or promises', () => {
    const { container } = render(<MemoryRouter><ContactPage /></MemoryRouter>);
    expect(screen.getByRole('link', { name: 'info@jcstechnologies.com' })).toHaveAttribute('href', 'mailto:info@jcstechnologies.com');
    expect(screen.getByRole('link', { name: '813-731-4673' })).toHaveAttribute('href', 'tel:+18137314673');
    expect(screen.getByRole('link', { name: 'Connect with John Svercek' })).toHaveAttribute('href', 'https://www.linkedin.com/in/johnsvercek');
    expect(container.querySelector('form')).toBeNull();
    expect(screen.queryByText(/within 24 hours|Monday - Friday/i)).not.toBeInTheDocument();
  });
});
