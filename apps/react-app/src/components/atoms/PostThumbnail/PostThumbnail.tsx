import { useState } from 'react'
import { cn } from '../../../lib/cn'
import { BrandMark } from '../BrandMark'
import { Icon } from '../Icon'

export interface PostThumbnailProps {
  /** `null` quando o post não tem imagem. */
  src: string | null
  /** Nome do projeto, usado no texto alternativo. */
  title: string
  className?: string
}

/** Imagem do projeto na moldura do card. Sem imagem, ou se ela não carregar, mostra um placeholder. */
export function PostThumbnail({ src, title, className }: PostThumbnailProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null)
  const showImage = src !== null && src !== failedSrc

  return (
    <div className={cn('flex h-60 w-full rounded-t-lg bg-field p-6', className)}>
      <div className="min-h-0 w-full overflow-hidden rounded-lg bg-surface shadow-xl">
        {showImage ? (
          <img src={src} alt={`Imagem do projeto ${title}`} onError={() => setFailedSrc(src)} className="size-full object-cover" />
        ) : (
          <div role="img" aria-label={`Projeto ${title} sem imagem`} className="relative flex size-full items-center justify-center overflow-hidden">
            <BrandMark className="absolute -right-4 -bottom-12 w-40 text-field/30" />
            <Icon name="code" className="size-16 text-field" />
          </div>
        )}
      </div>
    </div>
  )
}
