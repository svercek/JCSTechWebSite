import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { articlePath, categoryFor, fetchInsights, formatDate, reliabilitySeries, seriesPart, setPageMetadata, type InsightPost } from '@/lib/insights';

function ArticleCard({ post }: { post: InsightPost }) {
  return <Card className="flex flex-col">
    <CardHeader>
      <Badge variant="secondary" className="w-fit">{seriesPart(post) ? `AI Reliability · Part ${seriesPart(post)?.part}` : categoryFor(post)}</Badge>
      <CardTitle className="text-xl leading-snug"><Link to={articlePath(post)} className="hover:underline">{post.title}</Link></CardTitle>
      {post.excerpt && <CardDescription>{post.excerpt}</CardDescription>}
    </CardHeader>
    <CardContent className="mt-auto">
      <p className="text-sm text-muted-foreground mb-4">{[post.author, post.draft ? 'Draft preview' : formatDate(post.publishedDate || post.createdAt)].filter(Boolean).join(' · ')}</p>
      <Button asChild variant="outline" className="w-full"><Link to={articlePath(post)}>Read article <ArrowRight className="ml-2 h-4 w-4" /></Link></Button>
    </CardContent>
  </Card>;
}

export default function InsightsPage() {
  const [posts, setPosts] = useState<InsightPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [category, setCategory] = useState('All');

  useEffect(() => {
    const restore = setPageMetadata('Practical AI and Engineering Insights | JCS Technologies', 'Articles on AI reliability, instruction drift, prompt engineering, and practical AI development by John Svercek.', '/insights');
    const controller = new AbortController();
    fetchInsights(controller.signal).then(setPosts).catch(() => { if (!controller.signal.aborted) setError(true); }).finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => { controller.abort(); restore(); };
  }, []);

  const categories = ['All', ...new Set(posts.map(categoryFor))];
  const filtered = category === 'All' ? posts : posts.filter(post => categoryFor(post) === category);

  return <div>
    <section className="relative py-12 overflow-hidden text-white">
      <div className="absolute inset-0 bg-gradient-to-br from-teal-600 via-blue-700 to-purple-900" />
      <div className="relative container mx-auto px-4 text-center">
        <h1 className="text-4xl md:text-5xl font-bold mb-4">Practical AI and Engineering Insights</h1>
        <p className="text-lg max-w-3xl mx-auto opacity-90">Articles by John Svercek on AI reliability, LLM behavior, prompt engineering and practical AI development.</p>
      </div>
    </section>
    <section className="py-12 bg-muted">
      <div className="container mx-auto px-4 max-w-5xl">
        <Badge variant="secondary">Featured series</Badge>
        <h2 className="text-3xl font-bold mt-3 mb-3">Practical AI Reliability</h2>
        <p className="text-muted-foreground mb-6">Understanding where AI systems fall short and exploring practical approaches to dependable performance.</p>
        <div className="grid md:grid-cols-2 gap-6">
          {reliabilitySeries.map(item => {
            const post = posts.find(candidate => seriesPart(candidate)?.part === item.part);
            return post ? <ArticleCard key={item.part} post={post} /> : null;
          })}
        </div>
      </div>
    </section>
    <section className="container mx-auto px-4 max-w-5xl py-12">
      <h2 className="text-3xl font-bold mb-6">Browse articles</h2>
      {loading ? <p role="status">Loading articles…</p> : error ? <p role="alert">Articles are temporarily unavailable. Please try again later.</p> : <>
        <div className="flex gap-2 flex-wrap mb-8" aria-label="Article categories">
          {categories.map(value => <Button key={value} size="sm" variant={category === value ? 'default' : 'outline'} aria-pressed={category === value} onClick={() => setCategory(value)}>{value}</Button>)}
        </div>
        {filtered.length ? <div className="grid md:grid-cols-2 gap-6">{filtered.map(post => <ArticleCard key={post.id} post={post} />)}</div> : <p>No articles in this category yet.</p>}
      </>}
    </section>
    <section className="py-8 border-t text-center px-4">
      <a className="underline underline-offset-4" href="https://www.linkedin.com/in/johnsvercek" target="_blank" rel="noopener noreferrer">Connect with John Svercek on LinkedIn</a>
    </section>
  </div>;
}
