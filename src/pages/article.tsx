import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { articlePath, fetchInsights, formatDate, seriesPart, categoryFor, setPageMetadata, headingId, articleHeadings, type InsightPost } from '@/lib/insights';

export default function ArticlePage() {
  const { slug } = useParams();
  const [posts, setPosts] = useState<InsightPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const post = posts.find(item => item.slug === slug);

  useEffect(() => {
    const controller = new AbortController();
    fetchInsights(controller.signal).then(setPosts).catch(() => { if (!controller.signal.aborted) setError(true); }).finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!post) return;
    return setPageMetadata(`${post.title} | JCS Technologies`, post.excerpt || post.title, articlePath(post));
  }, [post]);

  if (loading || error || !post) return <div className="max-w-3xl mx-auto px-5 py-16"><Link to="/insights" className="underline">← Back to Insights</Link><p className="my-8" role="status">{loading ? 'Loading article…' : error ? 'Article temporarily unavailable.' : 'Article not found.'}</p></div>;

  const part = seriesPart(post);
  const headings = articleHeadings(post.content);
  const related = posts.filter(item => item.id !== post.id && (part ? Boolean(seriesPart(item)) : categoryFor(item) === categoryFor(post)));
  return <article className="max-w-3xl mx-auto px-5 sm:px-8 py-12">
    <Link to="/insights" className="text-sm underline">← All Insights</Link>
    <header className="mt-8 mb-10 border-b pb-8">
      <p className="font-semibold text-muted-foreground text-sm mb-4">{part ? `Practical AI Reliability · Part ${part.part}` : categoryFor(post)}</p>
      <h1 className="text-3xl sm:text-5xl font-bold leading-tight mb-5">{post.title}</h1>
      {post.excerpt && <p className="text-xl leading-relaxed text-muted-foreground mb-5">{post.excerpt}</p>}
      <p className="text-sm">{[post.author, post.draft ? 'Draft preview — not published' : formatDate(post.publishedDate || post.createdAt)].filter(Boolean).join(' · ')}</p>
    </header>
    {headings.length > 3 && <nav aria-label="Article contents" className="mb-10 border-b pb-8"><h2 className="text-xl font-semibold mb-4">In this article</h2><ul className="space-y-2 text-sm">{headings.map((heading, index) => <li key={index} className={heading.level === 3 ? 'pl-4' : ''}><a href={`#${heading.id}`} className="underline underline-offset-2">{heading.title}</a></li>)}</ul></nav>}
    <div className="text-[17px] leading-8 break-words space-y-5">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={{
        h1: ({children}) => <h2 className="text-3xl font-bold mt-9">{children}</h2>,
        h2: ({children}) => <h2 id={headingId(String(children))} className="scroll-mt-24 text-2xl font-bold mt-8">{children}</h2>,
        h3: ({children}) => <h3 id={headingId(String(children))} className="scroll-mt-24 text-xl font-semibold mt-6">{children}</h3>,
        p: ({children}) => <p className="whitespace-pre-line">{children}</p>,
        a: ({children, href}) => <a className="underline underline-offset-2" href={href}>{children}</a>,
        ul: ({children}) => <ul className="list-disc pl-6 space-y-2">{children}</ul>,
        ol: ({children}) => <ol className="list-decimal pl-6 space-y-2">{children}</ol>,
        blockquote: ({children}) => <blockquote className="border-l-4 pl-5 bg-muted py-3">{children}</blockquote>,
        pre: ({children}) => <pre className="bg-muted p-4 rounded whitespace-pre-wrap break-words overflow-auto text-sm leading-6">{children}</pre>,
        table: ({children}) => <div className="overflow-x-auto my-6"><table className="w-full min-w-[500px] border-collapse text-sm leading-relaxed">{children}</table></div>,
        th: ({children}) => <th className="border border-border bg-muted text-left p-3 font-semibold">{children}</th>,
        td: ({children}) => <td className="border border-border p-3 align-top">{children}</td>,
      }}>{post.content}</ReactMarkdown>
    </div>
    <footer className="mt-12 border-t pt-6">
      <p className="font-semibold">{post.author}</p>
      {['John Svercek', 'John C Svercek'].includes(post.author) && <p className="text-muted-foreground mt-2">Founder of JCS Technologies, with more than 30 years of enterprise software engineering experience. <a href="https://www.linkedin.com/in/johnsvercek" target="_blank" rel="noopener noreferrer" className="underline">Connect on LinkedIn</a> or <Link to="/contact" className="underline">contact John</Link>.</p>}
      {related.length > 0 && <section className="mt-8"><h2 className="font-bold text-xl mb-3">Related articles</h2><ul className="space-y-2">{related.map(item => <li key={item.id}><Link to={articlePath(item)} className="underline">{item.title}</Link></li>)}</ul></section>}
    </footer>
  </article>;
}
