import { Module } from '@nestjs/common'
import { ConfigModule } from '@nestjs/config'
import { JwtModule } from '@nestjs/jwt'
import { AuthConfigModule } from './auth/auth-config.module'
import { AUTH_CONFIG, type AuthConfig } from './auth/auth.config'
import { AuthModule } from './auth/auth.module'
import { DatabaseModule } from './database/database.module'
import { PostsModule } from './posts/posts.module'
import { UsersModule } from './users/users.module'

@Module({
  imports: [
    // Carrega o .env (se existir) em process.env antes de lermos a configuração do JWT e do banco.
    ConfigModule.forRoot({ isGlobal: true }),
    AuthConfigModule,
    DatabaseModule,
    // Global para que o JwtAuthGuard funcione em qualquer módulo sem dependência circular com o AuthModule.
    JwtModule.registerAsync({
      global: true,
      inject: [AUTH_CONFIG],
      useFactory: ({ secret, expiresIn }: AuthConfig) => ({ secret, signOptions: { expiresIn } }),
    }),
    UsersModule,
    AuthModule,
    PostsModule,
  ],
})
export class AppModule {}
