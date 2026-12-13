import { ConflictException, Injectable } from '@nestjs/common'
import { hashPassword } from '../common/password'
import type { CreateUserDto } from './dto/create-user.dto'
import type { User } from './user.entity'
import { EmailAlreadyTakenError, UsersRepository } from './users.repository'

export const normalizeEmail = (email: string) => email.trim().toLowerCase()

const EMAIL_TAKEN = 'Este email já está cadastrado.'

@Injectable()
export class UsersService {
  constructor(private readonly repository: UsersRepository) {}

  async create({ name, email, password }: CreateUserDto): Promise<User> {
    const normalizedEmail = normalizeEmail(email)
    // Checagem antecipada para não gastar o hash à toa; a restrição unique cobre cadastros simultâneos.
    if (await this.repository.findByEmail(normalizedEmail)) {
      throw new ConflictException(EMAIL_TAKEN)
    }
    const passwordHash = await hashPassword(password)
    try {
      return await this.repository.create({ name: name.trim(), email: normalizedEmail, passwordHash })
    } catch (error) {
      if (error instanceof EmailAlreadyTakenError) throw new ConflictException(EMAIL_TAKEN)
      throw error
    }
  }

  findByEmail(email: string): Promise<User | undefined> {
    return this.repository.findByEmail(normalizeEmail(email))
  }

  findById(id: string): Promise<User | undefined> {
    return this.repository.findById(id)
  }
}
