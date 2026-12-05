import React from 'react';
import { User } from 'lucide-react';
import { IconClock } from '@/shared/components/icons';
import { AuthImage, Badge } from '@/shared/components/ui';
import { CardMeta, MediaCard } from '@/shared/components/ui/card';
import type { BlogPost } from '@/features/marketing/pages/BlogsPage/blogContent';

interface BlogCardProps {
  post: BlogPost;
}

const BlogCard: React.FC<BlogCardProps> = ({ post }) => (
  <MediaCard
    to={`/blog/${post.slug}`}
    media={
      post.image ? (
        <div className="relative aspect-[16/9] w-full shrink-0 overflow-hidden border-b border-border-subtle bg-canvas">
          <AuthImage
            src={post.image}
            alt={post.title}
            className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
        </div>
      ) : undefined
    }
    title={post.title}
    description={post.excerpt}
    titleClassName="text-sm sm:text-base"
    descriptionClassName="text-xs"
    badge={
      post.tags.length > 0 ? (
        <div className="flex flex-wrap gap-1.5">
          {post.tags.slice(0, 2).map((tag) => (
            <Badge key={tag} variant="accent" size="sm" className="shrink-0">
              {tag}
            </Badge>
          ))}
        </div>
      ) : undefined
    }
    footer={
      <>
        <CardMeta icon={<User className="h-3 w-3" />} className="min-w-0">
          <span className="truncate">{post.author.name}</span>
        </CardMeta>
        <CardMeta icon={<IconClock className="h-3 w-3" />} className="shrink-0">
          {post.readTime}
        </CardMeta>
      </>
    }
    className="min-w-0"
  />
);

export default BlogCard;
