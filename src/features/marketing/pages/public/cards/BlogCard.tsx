import React from 'react';
import { User } from 'lucide-react';
import { IconClock } from '@/shared/components/icons';
import { AuthImage, Badge } from '@/shared/components/ui';
import { Card, CardFooter, CardHeader, CardMeta } from '@/shared/components/ui/Card';
import type { BlogPost } from '@/features/marketing/pages/BlogsPage/blogContent';

interface BlogCardProps {
  post: BlogPost;
}

const BlogCard: React.FC<BlogCardProps> = ({ post }) => (
  <Card as="article" to={`/blogs/${post.slug}`} className="group flex h-full min-w-0 flex-col overflow-hidden">
    {post.image && (
      <div className="relative aspect-[16/9] w-full shrink-0 overflow-hidden border-b border-border/50 bg-accent/5">
        <AuthImage
          src={post.image}
          alt={post.title}
          className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
      </div>
    )}
    <div className="flex min-w-0 flex-1 flex-col gap-2 p-4 md:p-5">
      <CardHeader className="min-w-0 flex-col items-start gap-2">
        {post.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {post.tags.slice(0, 2).map((tag) => (
              <Badge key={tag} variant="accent" size="sm" className="shrink-0">
                {tag}
              </Badge>
            ))}
          </div>
        )}
        <h3 className="line-clamp-2 w-full min-w-0 text-sm font-bold leading-snug text-text-primary transition-colors group-hover:text-accent sm:text-base">
          {post.title}
        </h3>
        <p className="line-clamp-2 text-xs leading-relaxed text-text-muted">
          {post.excerpt}
        </p>
      </CardHeader>
      <CardFooter className="pt-2 font-mono text-xs text-text-muted">
        <CardMeta icon={<User className="h-3 w-3" />} className="min-w-0">
          <span className="truncate">{post.author.name}</span>
        </CardMeta>
        <CardMeta icon={<IconClock className="h-3 w-3" />} className="shrink-0">
          {post.readTime}
        </CardMeta>
      </CardFooter>
    </div>
  </Card>
);

export default BlogCard;
