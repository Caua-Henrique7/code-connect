export interface AuthBannerProps {
  src: string
  alt: string
}

export function AuthBanner({ src, alt }: AuthBannerProps) {
  return (
    <img
      src={src}
      alt={alt}
      className="h-64 w-full object-cover object-top sm:h-80 md:h-full md:max-h-[640px] md:object-center"
    />
  )
}
