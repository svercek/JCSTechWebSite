import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import InsightsPage from './insights';
import ArticlePage from './article';
import { reliabilitySeries, type InsightPost } from '@/lib/insights';

const posts: InsightPost[] = reliabilitySeries.map(item => ({ id: item.part, slug: item.slug, title: item.title, excerpt: 'Example summary', content: '## Example heading\n\nExample body.\n\n| Name | Value |\n| --- | --- |\n| Example | A |', author: 'John C Svercek', publishedDate: '2026-11-29T12:00:00Z', createdAt: null, updatedAt: null }));

afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

describe('Public Insights pages', () => {
  it('links to each published series article', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => posts }));
    render(<MemoryRouter><InsightsPage /></MemoryRouter>);
    expect(await screen.findAllByRole('link', { name: posts[0].title })).toHaveLength(2);
    expect(screen.getAllByRole('link', { name: 'Read article' })[0]).toHaveAttribute('href', '/insights/ai-instruction-drift');
  });
  it('renders a direct article URL with author, Markdown and related article', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => posts }));
    render(<MemoryRouter initialEntries={['/insights/ai-instruction-drift']}><Routes><Route path="/insights/:slug" element={<ArticlePage />} /></Routes></MemoryRouter>);
    expect(await screen.findByRole('heading', { level: 1, name: posts[0].title })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Example heading' })).toBeInTheDocument();
    expect(screen.getByRole('table')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Connect on LinkedIn' })).toHaveAttribute('href', 'https://www.linkedin.com/in/johnsvercek');
    expect(screen.getByRole('link', { name: posts[1].title })).toHaveAttribute('href', '/insights/drift-defenses-claude-instructions');
  });
});
