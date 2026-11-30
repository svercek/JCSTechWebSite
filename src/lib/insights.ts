import publishedInsights from './published-insights.json';

export interface InsightPost {
  id: number;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  author: string;
  publishedDate: string | null;
  firstPublicDate?: string;
  authorUrl?: string;
  createdAt: string | null;
  updatedAt: string | null;
  draft?: boolean;
  illustration?: {
    title: string;
    subtitle: string;
    alt: string;
    hero: { src: string; width: number; height: number; variants: { src: string; width: number }[] };
    sharing: { src: string; width: number; height: number; type: string };
  };
}

export function headingId(title: string) {
  return title.toLowerCase().trim().replace(/[^\p{L}\p{N}\s-]/gu, '').replace(/\s+/g, '-');
}

export function articleHeadings(content: string) {
  let inCode = false;
  return content.split('\n').flatMap(line => {
    if (line.startsWith('```')) { inCode = !inCode; return []; }
    if (inCode) return [];
    const match = /^(#{2,3})\s+(.+)$/.exec(line);
    return match ? [{ level: match[1].length, title: match[2], id: headingId(match[2]) }] : [];
  });
}

export const reliabilitySeries = [
  { slug: 'ai-instruction-drift', title: 'When AI Stops Following Your Rules: Understanding and Detecting Instruction Drift', part: 1 },
] as const;

export function seriesPart(post: InsightPost) {
  return reliabilitySeries.find(item => item.slug === post.slug || item.title.toLowerCase() === post.title.trim().toLowerCase());
}

export function categoryFor(post: InsightPost) {
  if (seriesPart(post)) return 'AI Reliability';
  return 'Other Insights';
}

export function articlePath(post: InsightPost) {
  return `/insights/${encodeURIComponent(post.slug)}`;
}

export function formatDate(value: string | null) {
  if (!value) return '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return new Date(`${value}T00:00:00Z`).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '' : date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
}

export function setPageMetadata(title: string, description: string, canonicalPath: string, article?: InsightPost) {
  document.title = title;
  const origin = 'https://www.jcstechnologies.com';
  const image = article?.illustration?.sharing;
  const entries = [
    ['name', 'description', description],
    ['property', 'og:title', article?.title || title],
    ['property', 'og:description', description],
    ['property', 'og:url', `https://www.jcstechnologies.com${canonicalPath}`],
    ['property', 'og:type', article ? 'article' : 'website'],
    ['property', 'og:site_name', 'JCS Technologies'],
    ['name', 'author', article?.author || ''],
    ['property', 'article:author', article?.authorUrl || ''],
    ['property', 'article:published_time', article?.publishedDate || ''],
    ['property', 'og:image', image ? `${origin}${image.src}` : ''],
    ['property', 'og:image:width', image ? String(image.width) : ''],
    ['property', 'og:image:height', image ? String(image.height) : ''],
    ['property', 'og:image:type', image?.type || ''],
    ['property', 'og:image:alt', article?.illustration?.alt || ''],
  ] as const;
  entries.forEach(([attribute, key, value]) => {
    let element = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
    if (!value) { element?.remove(); return; }
    if (!element) {
      element = document.createElement('meta');
      element.setAttribute(attribute, key);
      document.head.append(element);
    }
    element.content = value;
  });
  let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!canonical) { canonical = document.createElement('link'); canonical.rel = 'canonical'; document.head.append(canonical); }
  canonical.href = `https://www.jcstechnologies.com${canonicalPath}`;
  let structured = document.head.querySelector<HTMLScriptElement>('script[data-article-schema]');
  if (article) {
    if (!structured) { structured = document.createElement('script'); structured.type = 'application/ld+json'; structured.setAttribute('data-article-schema', ''); document.head.append(structured); }
    structured.textContent = JSON.stringify({ '@context': 'https://schema.org', '@type': 'Article', headline: article.title, description, mainEntityOfPage: `${origin}${canonicalPath}`, datePublished: article.publishedDate, author: { '@type': 'Person', name: article.author, ...(article.authorUrl ? { url: article.authorUrl } : {}) }, ...(article.illustration ? { image: `${origin}${article.illustration.hero.src}` } : {}) });
  } else structured?.remove();
}

export function getInsights(): InsightPost[] {
  return publishedInsights.filter(post => !post.draft).sort((a, b) => new Date(b.publishedDate || b.createdAt || 0).getTime() - new Date(a.publishedDate || a.createdAt || 0).getTime());
}
