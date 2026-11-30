// Verifies the deployable directory and the expected static-host route contract.
// This is not a substitute for the separately approved live Vercel verification.
import assert from 'node:assert/strict';
import { readFile, readdir, stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { join, resolve, sep } from 'node:path';

const root = resolve('dist/client');
const registry = JSON.parse(await readFile('src/lib/published-insights.json', 'utf8'));
const config = JSON.parse(await readFile('vercel.json', 'utf8'));
assert.equal(config.cleanUrls, true);
assert.equal(config.rewrites, undefined);
assert.deepEqual(registry.map(post => post.slug), ['ai-instruction-drift']);
assert.equal(registry[0].draft, false);
const absent = ['17-short-prompts-for-deeper-thinking', 'first-native-generated-post', 'drift-defenses-claude-instructions'];
const files = await readdir(root, { recursive: true });
for (const file of files) {
  assert(!absent.some(slug => file.includes(slug)));
  if (/\.(js|html|xml|json|css)$/.test(file)) {
    const data = await readFile(join(root,file),'utf8');
    assert(!absent.some(slug => data.includes(slug)), `Unexpected retired or unpublished slug: ${file}`);
    assert(!data.includes('/api/blog/posts'), `Unexpected publishing client: ${file}`);
  }
}
const sitemap = await readFile(join(root,'sitemap.xml'),'utf8');
assert(sitemap.includes('/insights/ai-instruction-drift'));
const article = await readFile(join(root,'insights/ai-instruction-drift.html'),'utf8');
assert(article.includes('property="og:type" content="article"'));
assert(article.includes('property="article:published_time"'));
assert(article.includes('rel="canonical" href="https://www.jcstechnologies.com/insights/ai-instruction-drift"'));
const illustration = registry[0].illustration;
assert.equal(registry[0].publishedDate,'2026-12-01');
assert.equal(registry[0].firstPublicDate,'2026-11-29');
assert(article.includes('property="article:published_time" content="2026-12-01"'));
assert(article.includes('name="author" content="John C Svercek"'));
assert(article.includes(`property="og:image" content="https://www.jcstechnologies.com${illustration.sharing.src}"`));
assert(article.includes('property="og:image:width" content="1200"'));
assert(article.includes('property="og:image:height" content="627"'));
assert(article.includes('property="og:image:type" content="image/png"'));
assert(article.includes('property="og:image:alt"'));
assert(article.includes('"@type":"Article"') && article.includes('"name":"John C Svercek"'));
assert(sitemap.includes('<lastmod>2026-11-30</lastmod>') && !sitemap.includes('<lastmod>2026-12-01</lastmod>'));
for(const image of [illustration.sharing, ...illustration.hero.variants]) assert((await stat(join(root,image.src.slice(1)))).isFile());
assert((await readFile(join(root,'robots.txt'),'utf8')).includes('Allow: /'));
// Local static equivalent of cleanUrls + native 404.html. No external requests.
const server = createServer(async (req,res) => {
  const path = new URL(req.url,'http://localhost').pathname;
  if(path==='/thoughts') {res.writeHead(308,{Location:'/insights'}).end();return;}
  const rel = path==='/' ? 'index.html' : path.slice(1);
  for (const candidate of [rel,`${rel}.html`]) {
    const dest=resolve(root,candidate);
    if(!dest.startsWith(root+sep)) continue;
    try {if((await stat(dest)).isFile()) {res.writeHead(200).end(await readFile(dest));return;}} catch {}
  }
  res.writeHead(404).end(await readFile(join(root,'404.html')));
});
await new Promise(resolve => server.listen(0,'127.0.0.1',resolve));
try {
  const base=`http://127.0.0.1:${server.address().port}`;
  const paths=['/','/traditional-development','/ai-solutions','/insights','/contact','/insights/ai-instruction-drift','/robots.txt','/sitemap.xml',illustration.sharing.src,...illustration.hero.variants.map(v=>v.src)];
  for(const path of paths) {const response=await fetch(base+path);assert.equal(response.status,200,path);await response.arrayBuffer();console.log('200',path);}
  const excluded=[...absent.map(slug=>`/insights/${slug}`),'/insights/unknown','/admin/login','/admin/thoughts','/api/blog/posts','/api/admin/verify','/api/health','/api/commerce/create-checkout-session'];
  for(const path of excluded){const response=await fetch(base+path);assert.equal(response.status,404,path);assert((await response.text()).includes('Page not found'));console.log('404',path);}
  const redirect=await fetch(base+'/thoughts',{redirect:'manual'});assert.equal(redirect.status,308);assert.equal(redirect.headers.get('location'),'/insights');console.log('308 /thoughts');
} finally {server.close();}
console.log('Static artifact and route contract verified.');
