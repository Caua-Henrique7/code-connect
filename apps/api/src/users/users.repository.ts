import { Inject, Injectable } from '@nestjs/common'
import { eq } from 'drizzle-orm'
import { DATABASE, type Database, isUniqueViolation } from '../database/database'
import { users } from '../database/schema'
import type { User } from './user.entity'

export type NewUser = Omit<User, 'id' | 'createdAt'>

/** O email já pertence a outro usuário (restrição `unique` da tabela). */
export class EmailAlreadyTakenError extends Error {
  constructor() {
    super('Email já cadastrado.')
  }
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/** Persiste os usuários na tabela `users` do Postgres. */
@Injectable()
export class UsersRepository {
  constructor(@Inject(DATABASE) private readonly db: Database) {}

  async create(data: NewUser): Promise<User> {
    try {
      const [user] = await this.db.insert(users).values(data).returning()
      return user
    } catch (error) {
      if (isUniqueViolation(error)) throw new EmailAlreadyTakenError()
      throw error
    }
  }

  async findByEmail(email: string): Promise<User | undefined> {
    const [user] = await this.db.select().from(users).where(eq(users.email, email)).limit(1)
    return user
  }

  async findById(id: string): Promise<User | undefined> {
    // A coluna é uuid: um id em outro formato faria o Postgres responder com erro em vez de "não encontrado".
    if (!UUID.test(id)) return undefined
    const [user] = await this.db.select().from(users).where(eq(users.id, id)).limit(1)
    return user
  }
}
