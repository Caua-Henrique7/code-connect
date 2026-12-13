export interface JwtPayload {
  /** Id do usuário */
  sub: string
  email: string
}

export interface AuthenticatedRequest {
  headers: Record<string, string | string[] | undefined>
  user?: JwtPayload
}
