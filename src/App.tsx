import { createBrowserRouter, RouterProvider, Outlet, useLocation } from 'react-router-dom';
import { Suspense, useEffect } from 'react';
import { getInsights, setPageMetadata } from './lib/insights';
import AiroErrorBoundary from '../dev-tools/src/AiroErrorBoundary';
import RootLayout, { RootLayoutConfig } from './layouts/RootLayout';
import { routes } from './routes';
import Spinner from './components/Spinner';
import ScrollToTop from './components/ScrollToTop';

const SpinnerFallback = () => (
  <div className="flex justify-center py-8 h-screen items-center">
    <Spinner />
  </div>
);

function RouteMetadata() {
  const { pathname } = useLocation();
  useEffect(() => {
    const path = pathname.replace(/\/$/, '') || '/';
    const article = getInsights().find(post => `/insights/${post.slug}` === path);
    const pages: Record<string, [string, string]> = {
      '/': ['JCS Technologies - AI Solutions & Software Development', 'Enterprise software development and practical AI solutions.'],
      '/traditional-development': ['Traditional Development | JCS Technologies', 'Enterprise software development and legacy modernization.'],
      '/ai-solutions': ['AI Solutions | JCS Technologies', 'Practical AI solutions and enterprise engineering.'],
      '/insights': ['Practical AI and Engineering Insights | JCS Technologies', 'Articles on AI reliability, instruction drift, prompt engineering, and practical AI development by John Svercek.'],
      '/contact': ['Contact | JCS Technologies', 'Contact John Svercek at JCS Technologies.'],
    };
    const [title, description] = article ? [`${article.title} | JCS Technologies`, article.excerpt || article.title] : pages[path] || ['Page not found | JCS Technologies', 'This page is no longer available or does not exist.'];
    setPageMetadata(title, description, path, article);
  }, [pathname]);
  return null;
}

/**
 * Centralized header configuration for the entire site
 *
 * This configuration is shared across all pages to maintain consistent navigation.
 * Update these values to change the header across the entire application.
 */
const headerConfig: RootLayoutConfig['header'] = {
  logo: {
    text: 'JCS Technologies',
    href: '/'
  },
  navItems: [
    { href: '/', label: 'Home' },
    { href: '/traditional-development', label: 'Traditional Development' },
    { href: '/ai-solutions', label: 'AI Solutions' },
    { href: '/insights', label: 'Insights' },
    { href: '/contact', label: 'Contact' }
  ],
  sticky: true
};

/**
 * Centralized footer configuration for the entire site
 *
 * This configuration is shared across all pages to maintain consistent footer.
 * Update these values to change the footer across the entire application.
 */
const footerConfig: RootLayoutConfig['footer'] = {
  variant: 'simple',
  copyright: {
    text: 'JCS Technologies, Inc.',
    showYear: true,
    position: 'center'
  }
};

// Create router with layout wrapper
const router = createBrowserRouter([
  {
    path: '/',
    element: import.meta.env.DEV ? (
      <AiroErrorBoundary>
        <Suspense fallback={<SpinnerFallback />}>
          <ScrollToTop />
          <RouteMetadata />
          <RootLayout config={{ header: headerConfig, footer: footerConfig }}>
            <Outlet />
          </RootLayout>
        </Suspense>
      </AiroErrorBoundary>
    ) : (
      <Suspense fallback={<SpinnerFallback />}>
        <ScrollToTop />
        <RouteMetadata />
        <RootLayout config={{ header: headerConfig, footer: footerConfig }}>
          <Outlet />
        </RootLayout>
      </Suspense>
    ),
    children: routes,
  },
]);

export default function App() {
  return <RouterProvider router={router} />;
}
