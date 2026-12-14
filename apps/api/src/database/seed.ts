import { existsSync } from 'node:fs'
import { copyFile, mkdir } from 'node:fs/promises'
import { join } from 'node:path'
import { like } from 'drizzle-orm'
import { drizzle } from 'drizzle-orm/node-postgres'
import { Pool } from 'pg'
import { hashPassword } from '../common/password'
import { UPLOADS_URL_PREFIX, uploadsDir } from '../common/uploads'
import { loadDatabaseConfig } from './database.config'
import * as schema from './schema'
import { SEED_DOMAIN, SEED_PASSWORD, seedComments, seedPosts, seedReplies, seedUsers } from './seed-data'

const THUMBNAILS = 6
const HOUR = 60 * 60 * 1000

/** Gerador com semente fixa (mulberry32): o seed cria sempre os mesmos dados. */
function random(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Copia as imagens de exemplo para a pasta de uploads. Executado a partir de `apps/api`. */
async function copyThumbnails(): Promise<string[]> {
  await mkdir(uploadsDir(), { recursive: true })
  return Promise.all(
    Array.from({ length: THUMBNAILS }, async (_, index) => {
      const fileName = `seed-projeto-${index + 1}.jpg`
      await copyFile(join(process.cwd(), 'seed', 'thumbnails', `projeto-${index + 1}.jpg`), join(uploadsDir(), fileName))
      return `${UPLOADS_URL_PREFIX}/${fileName}`
    }),
  )
}

async function seed() {
  if (existsSync('.env')) process.loadEnvFile('.env')
  if (process.env.NODE_ENV === 'production') throw new Error('O seed não roda em produção.')

  const pool = new Pool({ connectionString: loadDatabaseConfig().url })
  const db = drizzle(pool, { schema })
  const next = random(42)
  const pick = <T>(items: readonly T[]) => items[Math.floor(next() * items.length)]

  try {
    const thumbnails = await copyThumbnails()
    const passwordHash = await hashPassword(SEED_PASSWORD)

    await db.transaction(async (tx) => {
      // Recomeça do zero: apagar os usuários do seed leva junto os posts, curtidas e comentários deles.
      await tx.delete(schema.users).where(like(schema.users.email, `%@${SEED_DOMAIN}`))

      const users = await tx
        .insert(schema.users)
        .values(seedUsers.map(({ key, name }) => ({ name, email: `${key}@${SEED_DOMAIN}`, passwordHash })))
        .returning()
      const ids = new Map(seedUsers.map(({ key }, index) => [key, users[index].id]))

      const now = Date.now()
      let withThumbnail = 0
      for (const [index, { author, code, ...post }] of seedPosts.entries()) {
        const createdAt = new Date(now - (index * 60 + 2 + next() * 30) * HOUR)
        /** Um instante entre a publicação e agora. */
        const later = (from: Date) => new Date(from.getTime() + next() * (now - from.getTime()))
        // Um em cada três fica sem imagem, para a tela mostrar o placeholder.
        const thumbnailUrl = index % 3 === 2 ? null : thumbnails[withThumbnail++ % THUMBNAILS]

        const [{ id: postId }] = await tx
          .insert(schema.posts)
          .values({ ...post, code: code ?? null, authorId: ids.get(author)!, thumbnailUrl, createdAt })
          .returning({ id: schema.posts.id })

        const likes = users.filter(() => next() < 0.4).map(({ id }) => ({ postId, userId: id, createdAt: later(createdAt) }))
        if (likes.length > 0) await tx.insert(schema.postLikes).values(likes)

        const roots = index === 0 ? 3 : Math.floor(next() * 4)
        for (let i = 0; i < roots; i++) {
          const commentedAt = later(createdAt)
          const [root] = await tx
            .insert(schema.comments)
            .values({ postId, authorId: pick(users).id, body: pick(seedComments), createdAt: commentedAt })
            .returning({ id: schema.comments.id })
          if (next() < 0.5) {
            await tx.insert(schema.comments).values({
              postId,
              parentId: root.id,
              authorId: ids.get(author)!,
              body: pick(seedReplies),
              createdAt: later(commentedAt),
            })
          }
        }
      }
    })

    console.log(`Seed concluído: ${seedUsers.length} usuários e ${seedPosts.length} posts.`)
    console.log(`Entre com julio@${SEED_DOMAIN} e a senha "${SEED_PASSWORD}".`)
  } finally {
    await pool.end()
  }
}

void seed().catch((error: unknown) => {
  console.error(error)
  process.exitCode = 1
})
