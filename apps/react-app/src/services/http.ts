import axios from 'axios'
import { tokenStore } from './tokenStore'

/** Em desenvolvimento, o Vite encaminha `/api` para a API (veja `vite.config.ts`). */
export const API_URL: string = import.meta.env.VITE_API_URL ?? '/api'

export const GENERIC_ERROR = 'Não foi possível falar com o servidor. Tente novamente.'

/** Erro devolvido pela API; `status` é 0 quando o servidor não respondeu. */
export class ApiError extends Error {
  readonly status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

/** Lê a mensagem de erro da API (`ErrorResponseDto.message`: string ou lista) ou usa uma genérica. */
function errorMessage(data: unknown): string {
  if (data && typeof data === 'object' && 'message' in data) {
    const { message } = data
    if (Array.isArray(message) && message.length > 0) return String(message[0])
    if (typeof message === 'string' && message) return message
  }
  return GENERIC_ERROR
}

/** Cliente HTTP da API (`apps/api`): envia o token salvo e transforma falhas em `ApiError`. */
export const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config) => {
  const token = tokenStore.get()
  if (token && !config.headers.has('Authorization')) config.headers.set('Authorization', `Bearer ${token}`)
  return config
})

api.interceptors.response.use(undefined, (error: unknown) => {
  if (!axios.isAxiosError(error) || !error.response) {
    return Promise.reject(new ApiError(GENERIC_ERROR, 0))
  }
  const { status, data } = error.response
  // Token expirado, inválido ou de um usuário que não existe mais (a API guarda os dados em memória).
  if (status === 401 && error.config?.headers.has('Authorization')) tokenStore.clear()
  return Promise.reject(new ApiError(errorMessage(data), status))
})
