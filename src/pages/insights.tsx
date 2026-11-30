import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { articlePath, categoryFor, getInsights, formatDate, seriesPart, type InsightPost } from '@/lib/insights';

function ArticleCard({ post }: { post: InsightPost }) {
  return <Card className="flex flex-col">
    <CardHeader>
      <Badge variant="secondary" className="w-fit">{seriesPart(post) ? `AI Reliability · Part ${seriesPart(post)?.part}` : categoryFor(post)}</Badge>
      <h3 className="text-xl font-semibold leading-snug tracking-tight"><Link to={articlePath(post)} className="hover:underline focus-visible:underline">{post.title}</Link></h3>
      {post.excerpt && <CardDescription>{post.excerpt}</CardDescription>}
    </CardHeader>
    <CardContent className="mt-auto">
      <p className="text-sm text-muted-foreground mb-4">{[post.author, post.draft ? 'Draft preview' : formatDate(post.publishedDate || post.createdAt)].filter(Boolean).join(' · ')}</p>
      <Button asChild variant="outline" className="w-full"><Link to={articlePath(post)}>Read article <ArrowRight className="ml-2 h-4 w-4" /></Link></Button>
    </CardContent>
  </Card>;
}

export default function InsightsPage() {
  const posts = getInsights();
  const featured = posts.filter(post => seriesPart(post));
  const other = posts.filter(post => !seriesPart(post));


  return <div>
    <section className="relative py-12 overflow-hidden text-white">
      <div className="absolute inset-0 bg-gradient-to-br from-teal-600 via-blue-700 to-purple-900" />
      <div className="relative container mx-auto px-4 text-center">
        <h1 className="text-4xl md:text-5xl font-bold mb-4">Practical AI and Engineering Insights</h1>
        <p className="text-lg max-w-3xl mx-auto opacity-90">Articles by John Svercek on AI reliability, LLM behavior, prompt engineering and practical AI development.</p>
      </div>
    </section>
    {featured.length > 0 && <section className="py-12 bg-muted">
      <div className="container mx-auto px-4 max-w-5xl">
        <Badge variant="secondary">Featured series</Badge>
        <h2 className="text-3xl font-bold mt-3 mb-3">Practical AI Reliability</h2>
        <p className="text-muted-foreground mb-6">Understanding where AI systems fall short and exploring practical approaches to dependable performance.</p>
        <div className={`grid gap-6 ${featured.length > 1 ? 'md:grid-cols-2' : ''}`}>
          {featured.map(post => <ArticleCard key={post.slug} post={post} />)}
        </div>
      </div>
    </section>}
    {other.length > 0 && <section className="container mx-auto px-4 max-w-5xl py-12">
      <h2 className="text-3xl font-bold mb-6">Browse articles</h2>
      <div className={`grid gap-6 ${other.length > 1 ? 'md:grid-cols-2' : ''}`}>{other.map(post => <ArticleCard key={post.slug} post={post} />)}</div>
    </section>}
    <section className="py-8 border-t text-center px-4">
      <a className="underline underline-offset-4" href="https://www.linkedin.com/in/johnsvercek" target="_blank" rel="noopener noreferrer">Connect with John Svercek on LinkedIn</a>
    </section>
  </div>;
}
