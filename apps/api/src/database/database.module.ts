import { Global, Inject, Module, type OnApplicationShutdown } from '@nestjs/common'
import { drizzle } from 'drizzle-orm/node-postgres'
import { Pool } from 'pg'
import { DATABASE, DATABASE_POOL } from './database'
import { loadDatabaseConfig } from './database.config'
import * as schema from './schema'

/** Expõe o client do Drizzle (`DATABASE`) para todos os módulos. */
@Global()
@Module({
  providers: [
    { provide: DATABASE_POOL, useFactory: () => new Pool({ connectionString: loadDatabaseConfig().url }) },
    { provide: DATABASE, inject: [DATABASE_POOL], useFactory: (pool: Pool) => drizzle(pool, { schema }) },
  ],
  exports: [DATABASE],
})
export class DatabaseModule implements OnApplicationShutdown {
  constructor(@Inject(DATABASE_POOL) private readonly pool: Pool) {}

  /** Fecha as conexões quando a aplicação encerra (`app.close()` ou sinal com shutdown hooks). */
  async onApplicationShutdown(): Promise<void> {
    await this.pool.end()
  }
}
