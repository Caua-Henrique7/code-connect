import { useId, type Ref } from 'react'
import { Link } from 'react-router'
import { cn } from '../../../lib/cn'
import { PostThumbnail } from '../../atoms/PostThumbnail'
import { Tag } from '../../atoms/Tag'
import { AuthorBadge } from '../../molecules/AuthorBadge'
import { PostActions } from '../../molecules/PostActions'

export interface PostCardData {
  id: string
  title: string
  description: string
  tags: string[]
  thumbnailUrl: string | null
  author: { name: string }
  likesCount: number
  commentsCount: number
  likedByMe: boolean
}

export interface PostCardProps {
  post: PostCardData
  /** `feed`: cartão da listagem; `detail`: topo da página do post, com o título como `h1`. */
  variant?: 'feed' | 'detail'
  isAuthenticated: boolean
  onToggleLike: () => void
  /** Sem ele, as tags são só texto. */
  onTagClick?: (tag: string) => void
  loginState?: unknown
  titleRef?: Ref<HTMLHeadingElement>
}

export function PostCard({ post, variant = 'feed', isAuthenticated, onToggleLike, onTagClick, loginState, titleRef }: PostCardProps) {
  const titleId = useId()
  const detail = variant === 'detail'
  const path = `/posts/${post.id}`
  const Title = detail ? 'h1' : 'h2'

  return (
    <article aria-labelledby={titleId} className="flex h-full flex-col">
      <PostThumbnail src={post.thumbnailUrl} title={post.title} className={detail ? 'h-80' : undefined} />

      <div className="flex flex-1 flex-col gap-4 rounded-b-lg bg-surface p-4">
        <div className="flex flex-col gap-2 text-muted">
          <Title
            id={titleId}
            ref={titleRef}
            tabIndex={titleRef ? -1 : undefined}
            className={cn('leading-normal font-semibold wrap-anywhere outline-none', detail ? 'text-xl' : 'text-lg')}
          >
            {detail ? (
              post.title
            ) : (
              <Link to={path} className="rounded outline-none hover:text-accent focus-visible:ring-2 focus-visible:ring-accent">
                {post.title}
              </Link>
            )}
          </Title>
          <p className={cn('text-base leading-normal wrap-anywhere', detail ? 'whitespace-pre-line' : 'line-clamp-3')}>{post.description}</p>
        </div>

        {post.tags.length > 0 && (
          <ul aria-label="Tags" className="flex flex-wrap gap-2">
            {post.tags.map((tag) => (
              <li key={tag}>
                <Tag name={tag} actionLabel={`Filtrar por ${tag}`} onClick={onTagClick && (() => onTagClick(tag))} />
              </li>
            ))}
          </ul>
        )}

        <div className="mt-auto flex flex-wrap items-center justify-between gap-4">
          <PostActions
            postPath={path}
            title={post.title}
            likesCount={post.likesCount}
            commentsCount={post.commentsCount}
            liked={post.likedByMe}
            isAuthenticated={isAuthenticated}
            onToggleLike={onToggleLike}
            loginState={loginState}
          />
          <AuthorBadge name={post.author.name} />
        </div>
      </div>
    </article>
  )
}
