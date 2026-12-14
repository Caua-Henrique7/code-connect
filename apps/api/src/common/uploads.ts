import { resolve } from 'node:path'

/** Prefixo sob o qual a API serve os arquivos enviados (veja `configureApp`). */
export const UPLOADS_URL_PREFIX = '/api/uploads'

/** Pasta dos arquivos enviados; relativa à pasta atual (`apps/api`) quando `UPLOADS_DIR` não é absoluto. */
export const uploadsDir = (env: NodeJS.ProcessEnv = process.env) => resolve(env.UPLOADS_DIR || 'uploads')
