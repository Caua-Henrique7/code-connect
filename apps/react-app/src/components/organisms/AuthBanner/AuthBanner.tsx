export interface AuthBannerProps {
  src: string
  alt: string
}

export function AuthBanner({ src, alt }: AuthBannerProps) {
  return (
    <img
      src={src}
      alt={alt}
      className="h-90 w-full object-cover md:h-full md:max-h-170"
    />
  )
}
