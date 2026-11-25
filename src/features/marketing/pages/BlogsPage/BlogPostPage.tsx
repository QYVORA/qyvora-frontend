import React, { Suspense, lazy } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Calendar, User, Tag } from 'lucide-react';
import { IconArrowLeft, IconArrowRight, IconClock } from '@/shared/components/icons';
import SEO from '@/shared/components/SEO';
import PublicContainer from '@/shared/components/layout/PublicContainer';
import Button from '@/shared/components/ui/Button';
import PageHeader from '@/shared/components/ui/PageHeader';
import { BLOG_POSTS } from './blogContent';
import { buildBlogPosting } from '@/shared/seo/schema';

const HackerProtocolBootcampBlog = lazy(() => import('./HackerProtocolBootcampBlog').then(m => ({ default: m.HackerProtocolBootcampBlog })));
const AnansiCliBlog = lazy(() => import('./AnansiCliBlog').then(m => ({ default: m.AnansiCliBlog })));
const AfricaCybersecurityEcosystemBlog = lazy(() => import('./AfricaCybersecurityEcosystemBlog').then(m => ({ default: m.AfricaCybersecurityEcosystemBlog })));
const AttackersDiscoverCompaniesBlog = lazy(() => import('./AttackersDiscoverCompaniesBlog').then(m => ({ default: m.AttackersDiscoverCompaniesBlog })));
const AfricaNeedsCybersecurityProfessionalsBlog = lazy(() => import('./AfricaNeedsCybersecurityProfessionalsBlog').then(m => ({ default: m.AfricaNeedsCybersecurityProfessionalsBlog })));
const MappingAttackSurfacesBlog = lazy(() => import('./MappingAttackSurfacesBlog').then(m => ({ default: m.MappingAttackSurfacesBlog })));
const FutureCybersecurityAfricaBlog = lazy(() => import('./FutureCybersecurityAfricaBlog').then(m => ({ default: m.FutureCybersecurityAfricaBlog })));
const Hpb2026CaseStudy = lazy(() => import('./Hpb2026CaseStudy').then(m => ({ default: m.Hpb2026CaseStudy })));

const BlogPostPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const post = BLOG_POSTS.find((p) => p.slug === slug);

  if (!post) {
    return (
      <div className="relative min-h-dvh w-full bg-canvas">
        <PublicContainer className="flex min-h-dvh items-center py-32">
          <PageHeader
            title="Blog Not Found"
            actions={
              <Button to="/blogs" variant="primary" size="lg" icon={<IconArrowLeft size={14} />}>
                Back to Blogs
              </Button>
            }
          />
        </PublicContainer>
      </div>
    );
  }

  const otherPosts = BLOG_POSTS.filter((p) => p.slug !== slug);

  const renderContent = () => {
    switch (post.slug) {
      case 'hacker-protocol-bootcamp':
        return <HackerProtocolBootcampBlog />;
      case 'anansi-cli':
        return <AnansiCliBlog />;
      case 'africa-cybersecurity-ecosystem':
        return <AfricaCybersecurityEcosystemBlog />;
      case 'attackers-discover-companies':
        return <AttackersDiscoverCompaniesBlog />;
      case 'africa-needs-cybersecurity-professionals':
        return <AfricaNeedsCybersecurityProfessionalsBlog />;
      case 'mapping-attack-surfaces':
        return <MappingAttackSurfacesBlog />;
      case 'future-cybersecurity-africa':
        return <FutureCybersecurityAfricaBlog />;
      case 'hpb-2026-cohort-case-study':
        return <Hpb2026CaseStudy />;
      default:
        return null;
    }
  };

  return (
    <div className="relative min-h-dvh w-full bg-canvas">
      <SEO
        title={post.title}
        description={post.excerpt}
        image={post.image}
        article
        breadcrumbName={post.title}
        schemaData={buildBlogPosting(post)}
      />

      {/* ── Article Header ── */}
      <PublicContainer className="pt-24 md:pt-28 lg:pt-32 pb-12 md:pb-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <PageHeader
            kicker={
              <span className="flex flex-wrap gap-2">
                {post.tags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1.5 rounded-full border border-accent/20 bg-accent/10 px-3 py-1.5 text-xs font-bold text-accent"
                  >
                    <Tag className="h-3 w-3" aria-hidden="true" /> {tag}
                  </span>
                ))}
              </span>
            }
            title={post.title}
            description={post.subtitle}
            metadata={
              <span className="flex flex-wrap items-center gap-6 font-mono text-xs uppercase tracking-widest text-text-muted">
                <span className="flex items-center gap-2">
                  <User className="h-4 w-4 text-accent" aria-hidden="true" /> {post.author.name}
                </span>
                <span className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-accent" aria-hidden="true" /> {post.date}
                </span>
                <span className="flex items-center gap-2">
                  <IconClock size={16} className="text-accent" aria-hidden="true" /> {post.readTime}
                </span>
              </span>
            }
          />
        </motion.div>
      </PublicContainer>

      {/* ── Featured Image ── */}
      <PublicContainer className="mb-12 md:mb-20">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="relative aspect-[16/9] md:aspect-[21/9] rounded-2xl overflow-hidden border border-border/50"
        >
          <img
            src={post.image}
            alt={post.title}
            width={1536}
            height={1024}
            className="w-full h-full object-cover"
            fetchPriority="high"
          />
        </motion.div>
      </PublicContainer>

      {/* ── Article Body ── */}
      <PublicContainer className="pb-32">
        <article className="max-w-none">
          <Suspense fallback={null}>
            {renderContent()}
          </Suspense>
        </article>

        {/* ── Footer Nav ── */}
        <div className="mt-24 pt-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <Link
            to="/blogs"
            className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.3em] text-text-muted hover:text-accent transition-colors"
          >
            <IconArrowLeft size={16} /> Back to all blogs
          </Link>
          <span className="text-xs font-mono text-text-muted">
            QYVORA // {post.date}
          </span>
        </div>
      </PublicContainer>

      {/* ── Read Next ── */}
      {otherPosts.length > 0 && (
        <section>
          <PublicContainer className="py-16 md:py-24">
            <h2 className="text-2xl md:text-3xl font-bold tracking-tight mb-10">
              Keep Reading
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {otherPosts.map((other) => (
                <Link
                  key={other.id}
                  to={`/blogs/${other.slug}`}
                  className="group block terminal-card rounded-2xl border border-border bg-bg-card overflow-hidden transition-[border-color,box-shadow] duration-[var(--dur-slow)] ease-[var(--ease-smooth)] hover:border-accent/40"
                  style={{ boxShadow: 'var(--card-shimmer)' }}
                >
                  <div className="relative aspect-[16/9] overflow-hidden bg-accent/5">
                    <img
                      src={other.image}
                      alt={other.title}
                      width={1536}
                      height={1024}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      loading="lazy"
                    />
                  </div>
                  <div className="p-6">
                    <div className="flex items-center gap-2 mb-3 overflow-hidden">
                      {other.tags.map((tag) => (
                        <span key={tag} className="text-xs font-bold uppercase tracking-widest text-accent">
                          {tag}
                        </span>
                      ))}
                    </div>
                    <h3 className="text-xl font-bold tracking-tight text-text-primary mb-2 break-words">
                      {other.title}
                    </h3>
                    <div className="mt-4 flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-accent group-hover:gap-2.5 transition-[gap]">
                      Read <IconArrowRight size={12} />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </PublicContainer>
        </section>
      )}
    </div>
  );
};

export default BlogPostPage;
