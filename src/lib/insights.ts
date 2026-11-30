import publishedInsights from './published-insights.json';

export interface InsightPost {
  id: number;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  author: string;
  publishedDate: string | null;
  createdAt: string | null;
  updatedAt: string | null;
  draft?: boolean;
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
  { slug: 'drift-defenses-claude-instructions', title: 'Drift Defenses in Practice: How My Claude Instructions Work', part: 2 },
] as const;

export function seriesPart(post: InsightPost) {
  return reliabilitySeries.find(item => item.slug === post.slug || item.title.toLowerCase() === post.title.trim().toLowerCase());
}

export function categoryFor(post: InsightPost) {
  if (seriesPart(post)) return 'AI Reliability';
  if (/17 short prompts/i.test(post.title)) return 'Prompt Engineering';
  if (/first native generated post/i.test(post.title)) return 'AI Product Development';
  return 'Other Insights';
}

export function articlePath(post: InsightPost) {
  return `/insights/${encodeURIComponent(post.slug)}`;
}

export function formatDate(value: string | null) {
  if (!value) return '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return new Date(`${value}T12:00:00`).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '' : date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
}

export function setPageMetadata(title: string, description: string, canonicalPath: string) {
  const previousTitle = document.title;
  document.title = title;
  const entries = [
    ['name', 'description', description],
    ['property', 'og:title', title],
    ['property', 'og:description', description],
    ['property', 'og:url', `https://www.jcstechnologies.com${canonicalPath}`],
  ] as const;
  const undo = entries.map(([attribute, key, value]) => {
    let element = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
    const previous = element?.content;
    if (!element) {
      element = document.createElement('meta');
      element.setAttribute(attribute, key);
      document.head.append(element);
    }
    element.content = value;
    return () => { if (previous === undefined) element?.remove(); else if (element) element.content = previous; };
  });
  return () => { document.title = previousTitle; undo.forEach(restore => restore()); };
}

export async function fetchInsights(signal?: AbortSignal): Promise<InsightPost[]> {
  const posts = new Map<string, InsightPost>(publishedInsights.map(post => [post.slug, post]));
  try {
    const response = await fetch('/api/blog/posts?published=true', { signal });
    if (!response.ok) throw new Error('Unable to load articles');
    const data: unknown = await response.json();
    if (!Array.isArray(data)) throw new Error('Unexpected article response');
    data.filter((post): post is InsightPost => Boolean(post && typeof post.slug === 'string' && typeof post.title === 'string' && typeof post.content === 'string' && post.published !== false)).forEach(post => posts.set(post.slug, post));
  } catch (error) {
    if (signal?.aborted || !posts.size) throw error;
  }
  return [...posts.values()].sort((a, b) => (new Date(b.publishedDate || b.createdAt || 0).getTime() - new Date(a.publishedDate || a.createdAt || 0).getTime()));
}
