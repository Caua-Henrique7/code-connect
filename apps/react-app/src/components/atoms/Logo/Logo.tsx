import { cn } from '../../../lib/cn'

export interface LogoProps {
  className?: string
}

/** Logotipo "code connect". */
export function Logo({ className }: LogoProps) {
  return <img src="/logo.svg" alt="Code Connect" width={127} height={40} className={cn('h-10 w-auto', className)} />
}
