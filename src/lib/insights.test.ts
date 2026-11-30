import { describe, expect, it, vi } from 'vitest';
import { articlePath, categoryFor, getInsights, formatDate, reliabilitySeries, seriesPart, setPageMetadata, type InsightPost } from './insights';

const post: InsightPost = { id: 1, title: 'Example article', slug: 'example-article', excerpt: null, content: 'Example', author: 'John Svercek', publishedDate: null, createdAt: null, updatedAt: null };

describe('Insights publication routing', () => {
  it('provides a permanent path for published content', () => {
    expect(articlePath(post)).toBe('/insights/example-article');
  });
  it('recognizes published series entries', () => {
    expect(seriesPart({ ...post, slug: reliabilitySeries[0].slug })?.part).toBe(1);
    expect(seriesPart({ ...post, title: 'Unpublished companion' })).toBeUndefined();
  });
  it('recognizes approved series and generic categories', () => {
    expect(categoryFor({ ...post, slug: reliabilitySeries[0].slug })).toBe('AI Reliability');
    expect(categoryFor(post)).toBe('Other Insights');
  });
  it('does not show invalid dates', () => {
    expect(formatDate(null)).toBe('');
    expect(formatDate('invalid')).toBe('');
  });
  it('publishes the first article but not the second when the CMS has no posts', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => [] }));
    try {
      const posts = getInsights();
      expect(posts.map(item => item.slug)).toEqual(['ai-instruction-drift']);
      expect(posts[0].draft).toBe(false);
      expect(formatDate(posts[0].publishedDate)).toBe('December 1, 2026');
      expect(posts[0].firstPublicDate).toBe('2026-11-29');
      expect(posts[0].updatedAt).toBe('2026-11-30');
    } finally { vi.unstubAllGlobals(); }
  });
  it('updates article sharing and author metadata without leaking it onto other routes', () => {
    const article = getInsights()[0];
    const property = (key: string) => document.head.querySelector<HTMLMetaElement>(`meta[property="${key}"]`)?.content;
    setPageMetadata(`${article.title} | JCS Technologies`, article.excerpt!, articlePath(article), article);
    expect(property('og:image')).toBe('https://www.jcstechnologies.com' + article.illustration!.sharing.src);
    expect(property('og:image:width')).toBe('1200');
    expect(property('og:image:height')).toBe('627');
    expect(property('og:image:type')).toBe('image/png');
    expect(property('og:image:alt')).toBe(article.illustration!.alt);
    expect(property('article:published_time')).toBe('2026-12-01');
    expect(document.head.querySelector<HTMLMetaElement>('meta[name="author"]')?.content).toBe(article.author);
    expect(JSON.parse(document.head.querySelector('script[data-article-schema]')!.textContent!).author.name).toBe(article.author);
    setPageMetadata('Insights', 'Public articles', '/insights');
    expect(property('og:image')).toBeUndefined();
    expect(property('og:image:width')).toBeUndefined();
    expect(property('article:published_time')).toBeUndefined();
    expect(document.head.querySelector('meta[name="author"]')).toBeNull();
    expect(document.head.querySelector('script[data-article-schema]')).toBeNull();
  });
});
