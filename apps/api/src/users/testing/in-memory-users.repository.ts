import { randomUUID } from 'node:crypto'
import type { User } from '../user.entity'
import { EmailAlreadyTakenError, type NewUser, type UsersRepository } from '../users.repository'

type UsersRepositoryContract = Pick<UsersRepository, 'create' | 'findByEmail' | 'findById'>

/** Substituto do `UsersRepository` para testes de unidade, sem Postgres. Imita a restrição unique do email. */
export class InMemoryUsersRepository implements UsersRepositoryContract {
  readonly users: User[] = []

  async create(data: NewUser): Promise<User> {
    if (this.users.some((user) => user.email === data.email)) throw new EmailAlreadyTakenError()
    const user: User = { ...data, id: randomUUID(), createdAt: new Date() }
    this.users.push(user)
    return user
  }

  async findByEmail(email: string): Promise<User | undefined> {
    return this.users.find((user) => user.email === email)
  }

  async findById(id: string): Promise<User | undefined> {
    return this.users.find((user) => user.id === id)
  }
}

/** Cria o repositório em memória já com o tipo esperado pelo `UsersService`. */
export const createInMemoryUsersRepository = () => new InMemoryUsersRepository() as unknown as UsersRepository
