import { randomUUID } from 'node:crypto'
import { mkdir, rm, writeFile } from 'node:fs/promises'
import { basename, join } from 'node:path'
import { BadRequestException, Injectable } from '@nestjs/common'
import { UPLOADS_URL_PREFIX, uploadsDir } from '../common/uploads'

export const MAX_THUMBNAIL_BYTES = 2 * 1024 * 1024
export const INVALID_THUMBNAIL = 'Envie uma imagem PNG, JPG ou WebP.'

/** A extensão vem do conteúdo do arquivo, nunca do nome ou do tipo que o cliente declarou. */
export function imageExtension(data: Buffer): 'png' | 'jpg' | 'webp' | undefined {
  if (data.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'png'
  if (data.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return 'jpg'
  if (data.toString('latin1', 0, 4) === 'RIFF' && data.toString('latin1', 8, 12) === 'WEBP') return 'webp'
  return undefined
}

/** Grava as imagens dos posts no disco, na pasta de uploads. */
@Injectable()
export class ThumbnailStorage {
  /** Devolve a URL sob a qual a imagem é servida. */
  async save(data: Buffer): Promise<string> {
    const extension = imageExtension(data)
    if (!extension) throw new BadRequestException(INVALID_THUMBNAIL)
    const fileName = `${randomUUID()}.${extension}`
    await mkdir(uploadsDir(), { recursive: true })
    await writeFile(join(uploadsDir(), fileName), data)
    return `${UPLOADS_URL_PREFIX}/${fileName}`
  }

  async remove(url: string | null): Promise<void> {
    if (!url?.startsWith(`${UPLOADS_URL_PREFIX}/`)) return
    await rm(join(uploadsDir(), basename(url)), { force: true })
  }
}
