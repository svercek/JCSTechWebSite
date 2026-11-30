import { mkdir, readFile, writeFile } from 'node:fs/promises';

const base = new URL('../dist/client/', import.meta.url);
const template = await readFile(new URL('index.html', base), 'utf8');
const posts = JSON.parse(await readFile(new URL('../src/lib/published-insights.json', import.meta.url), 'utf8'));
const escape = value => String(value).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
const meta = (attribute, key, value) => `<meta ${attribute}="${key}" content="${escape(value)}" />`;
const origin = 'https://www.jcstechnologies.com';
const pages = [
  ['', 'JCS Technologies - AI Solutions & Software Development', 'Enterprise software development and practical AI solutions.'],
  ['traditional-development', 'Traditional Development | JCS Technologies', 'Enterprise software development and legacy modernization.'],
  ['ai-solutions', 'AI Solutions | JCS Technologies', 'Practical AI solutions and enterprise engineering.'],
  ['insights', 'Practical AI and Engineering Insights | JCS Technologies', 'Articles on AI reliability, instruction drift, prompt engineering, and practical AI development by John Svercek.'],
  ['contact', 'Contact | JCS Technologies', 'Contact John Svercek at JCS Technologies.'],
];
if (posts.some(post => post.draft || !/^[a-z0-9-]+$/.test(post.slug) || !post.publishedDate) || new Set(posts.map(post => post.slug)).size !== posts.length) throw new Error('Registry must contain unique, approved, dated articles only');
for (const [slug, title, description] of pages) {
  const url = `${origin}/${slug}`;
  const metadata = `<title>${escape(title)}</title>\n<meta name="description" content="${escape(description)}" />\n<link rel="canonical" href="${url}" />\n<meta property="og:type" content="website" />\n<meta property="og:title" content="${escape(title)}" />\n<meta property="og:description" content="${escape(description)}" />\n<meta property="og:url" content="${url}" />\n<meta property="og:site_name" content="JCS Technologies" />`;
  await writeFile(new URL(`${slug || 'index'}.html`, base), template.replace(/<title>[^<]*<\/title>/, metadata));
}

await mkdir(new URL('insights/', base), { recursive: true });
for (const post of posts) {
  const url = `https://www.jcstechnologies.com/insights/${post.slug}`;
  const title = escape(post.title);
  const description = escape(post.excerpt || post.title);
  const image = post.illustration?.sharing;
  const imageMetadata = image ? [meta('property', 'og:image', `${origin}${image.src}`), meta('property', 'og:image:width', image.width), meta('property', 'og:image:height', image.height), meta('property', 'og:image:type', image.type), meta('property', 'og:image:alt', post.illustration.alt)].join('\n') : '';
  const schema = { '@context': 'https://schema.org', '@type': 'Article', headline: post.title, description: post.excerpt || post.title, mainEntityOfPage: url, datePublished: post.publishedDate, author: { '@type': 'Person', name: post.author, ...(post.authorUrl ? { url: post.authorUrl } : {}) }, ...(post.illustration ? { image: `${origin}${post.illustration.hero.src}` } : {}) };
  const metadata = `<title>${title} | JCS Technologies</title>\n<meta name="description" content="${description}" />\n<link rel="canonical" href="${url}" />\n<meta property="og:type" content="article" />\n<meta property="og:title" content="${title}" />\n<meta property="og:description" content="${description}" />\n<meta property="og:url" content="${url}" />\n<meta property="og:site_name" content="JCS Technologies" />\n${meta('name', 'author', post.author)}\n${post.authorUrl ? meta('property', 'article:author', post.authorUrl) : ''}\n${meta('property', 'article:published_time', post.publishedDate)}\n${imageMetadata}\n<script type="application/ld+json" data-article-schema>${JSON.stringify(schema).replace(/</g, '\\u003c')}</script>\n`;
  await writeFile(new URL(`insights/${post.slug}.html`, base), template.replace(/<title>[^<]*<\/title>/, metadata));
}
const entries = [...pages.map(([slug]) => `<url><loc>${origin}/${slug}</loc></url>`), ...posts.map(post => `<url><loc>${origin}/insights/${post.slug}</loc>${post.updatedAt ? `<lastmod>${escape(post.updatedAt).slice(0,10)}</lastmod>` : ''}</url>` )];
await writeFile(new URL('sitemap.xml', base), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries.join('\n')}\n</urlset>\n`);
await writeFile(new URL('404.html', base), `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Page not found | JCS Technologies</title><style>body{font-family:system-ui,sans-serif;max-width:44rem;margin:5rem auto;padding:1.5rem;color:#18344a}a{color:#176080}</style></head><body><header><strong>JCS Technologies</strong></header><main><h1>Page not found</h1><p>This page is no longer available or does not exist.</p><p><a href="/insights">Browse Insights</a> · <a href="/">Home</a></p></main></body></html>`);
