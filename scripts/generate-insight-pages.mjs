import { mkdir, readFile, writeFile } from 'node:fs/promises';

const base = new URL('../dist/client/', import.meta.url);
const template = await readFile(new URL('index.html', base), 'utf8');
const posts = JSON.parse(await readFile(new URL('../src/lib/published-insights.json', import.meta.url), 'utf8'));
const escape = value => String(value).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);

await mkdir(new URL('insights/', base), { recursive: true });
for (const post of posts) {
  if (!/^[a-z0-9-]+$/.test(post.slug) || post.draft) continue;
  const url = `https://www.jcstechnologies.com/insights/${post.slug}`;
  const title = escape(post.title);
  const description = escape(post.excerpt || post.title);
  const metadata = `<title>${title} | JCS Technologies</title>\n<meta name="description" content="${description}" />\n<link rel="canonical" href="${url}" />\n<meta property="og:type" content="article" />\n<meta property="og:title" content="${title}" />\n<meta property="og:description" content="${description}" />\n<meta property="og:url" content="${url}" />\n<meta property="og:site_name" content="JCS Technologies" />\n<meta property="article:author" content="https://www.linkedin.com/in/johnsvercek" />\n<meta property="article:published_time" content="${escape(post.publishedDate)}" />\n`;
  await writeFile(new URL(`insights/${post.slug}.html`, base), template.replace(/<title>[^<]*<\/title>/, metadata));
}
