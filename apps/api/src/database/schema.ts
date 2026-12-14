import { type SQL, sql } from 'drizzle-orm'
import { type AnyPgColumn, customType, index, pgTable, primaryKey, text, timestamp, uuid } from 'drizzle-orm/pg-core'

/**
 * Schema do banco. Depois de alterá-lo, gere a migration com `pnpm api db:generate`
 * e aplique com `pnpm db:migrate`.
 */
export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

const tsvector = customType<{ data: string }>({ dataType: () => 'tsvector' })

/** Letras acentuadas e o equivalente sem acento, para o `translate` da busca (a mesma troca é feita no termo buscado). */
export const ACCENTED = 'áàâãäéèêëíìîïóòôõöúùûüç'
export const UNACCENTED = 'aaaaaeeeeiiiiooooouuuuc'

export const posts = pgTable(
  'posts',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    authorId: uuid('author_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    title: text('title').notNull(),
    description: text('description').notNull(),
    code: text('code'),
    /** Normalizadas na aplicação: minúsculas e sem repetição. */
    tags: text('tags')
      .array()
      .notNull()
      .default(sql`'{}'::text[]`),
    thumbnailUrl: text('thumbnail_url'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    /**
     * Índice de busca, mantido pelo Postgres. `portuguese` casa variações das palavras ("componentes" / "componente");
     * `simple`, sem acentos, casa o começo da palavra enquanto ela é digitada ("acessibi", "botao").
     * Só funções imutáveis podem ser usadas aqui.
     */
    searchVector: tsvector('search_vector').generatedAlwaysAs(
      (): SQL => sql`setweight(to_tsvector('portuguese', ${posts.title}), 'A') ||
        setweight(to_tsvector('simple', translate(lower(${posts.title}), ${sql.raw(`'${ACCENTED}', '${UNACCENTED}'`)})), 'A') ||
        setweight(array_to_tsvector(${posts.tags}), 'A') ||
        setweight(to_tsvector('portuguese', ${posts.description}), 'B') ||
        setweight(to_tsvector('simple', translate(lower(${posts.description}), ${sql.raw(`'${ACCENTED}', '${UNACCENTED}'`)})), 'B')`,
    ),
  },
  (table) => [
    index('posts_search_vector_index').using('gin', table.searchVector),
    index('posts_tags_index').using('gin', table.tags),
    index('posts_created_at_index').on(table.createdAt.desc()),
  ],
)

export const postLikes = pgTable(
  'post_likes',
  {
    postId: uuid('post_id')
      .notNull()
      .references(() => posts.id, { onDelete: 'cascade' }),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [primaryKey({ columns: [table.postId, table.userId] })],
)

export const comments = pgTable(
  'comments',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    postId: uuid('post_id')
      .notNull()
      .references(() => posts.id, { onDelete: 'cascade' }),
    authorId: uuid('author_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    /** Comentário raiz ao qual este responde; `null` nos comentários raiz (há só um nível de respostas). */
    parentId: uuid('parent_id').references((): AnyPgColumn => comments.id, { onDelete: 'cascade' }),
    body: text('body').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index('comments_post_id_created_at_index').on(table.postId, table.createdAt)],
)
