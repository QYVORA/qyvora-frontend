import React from 'react';
import { Link } from 'react-router-dom';
import SEO from '@/shared/components/SEO';
import PageHeader from '@/shared/components/ui/PageHeader';
import PublicContainer from '@/shared/components/layout/PublicContainer';
import { Card } from '@/shared/components/ui/Card';
import { SITEMAP_GROUPS } from '@/features/marketing/content/sitemapData';
import { PUBLIC_ROUTES, toolRoute } from '@/shared/config/routes';
import { TOOLS } from '@/features/marketing/data/tools/registry';
import { BLOG_POSTS } from '@/features/marketing/pages/BlogsPage/blogContent';

const SitemapPage: React.FC = () => {
  return (
    <div className="w-full bg-canvas">
      <SEO
        title="Sitemap | QYVORA"
        description="A human-readable index of every public QYVORA page, including learning, tools, services, credentials, status, and legal documents."
      />
      <PublicContainer className="pb-20 pt-24 md:pb-24 md:pt-28 lg:pt-32">
        <PageHeader
          kicker="QYVORA · Sitemap"
          title="Every public page"
          description="A human-readable index of the public site. Search engines can use the machine-readable version at /sitemap.xml."
        />

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {SITEMAP_GROUPS.map((group) => (
            <Card key={group.title} as="section" className="flex flex-col gap-4 p-[var(--app-card-pad)]">
              <h2 className="type-label uppercase tracking-[0.12em] text-accent">{group.title}</h2>
              <ul className="flex flex-col gap-2">
                {group.links.map((link) => (
                  <li key={`${group.title}-${link.to}`}>
                    <Link
                      to={link.to}
                      className="text-sm text-text-secondary transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </Card>
          ))}

          <Card as="section" className="flex flex-col gap-4 p-[var(--app-card-pad)]">
            <h2 className="type-label uppercase tracking-[0.12em] text-accent">Research</h2>
            <ul className="flex flex-col gap-2">
              <li>
                <Link
                  to={PUBLIC_ROUTES.blogs}
                  className="text-sm font-bold text-text-primary transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  All articles
                </Link>
              </li>
              {BLOG_POSTS.map((post) => (
                <li key={post.slug}>
                  <Link
                    to={`${PUBLIC_ROUTES.blogs}/${post.slug}`}
                    className="text-sm text-text-secondary transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  >
                    {post.title}
                  </Link>
                </li>
              ))}
            </ul>
          </Card>

          <Card as="section" className="flex flex-col gap-4 p-[var(--app-card-pad)] sm:col-span-2 lg:col-span-3">
            <h2 className="type-label uppercase tracking-[0.12em] text-accent">Tool documentation</h2>
            <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {TOOLS.map((tool) => (
                <li key={tool.slug}>
                  <Link
                    to={toolRoute(tool.slug)}
                    className="text-sm text-text-secondary transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  >
                    {tool.name}
                  </Link>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </PublicContainer>
    </div>
  );
};

export default SitemapPage;
