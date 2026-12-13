import { type INestApplication, ValidationPipe } from '@nestjs/common'
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger'

export const API_PREFIX = 'api'
export const DOCS_PATH = `${API_PREFIX}/docs`

/** Configuração compartilhada entre o servidor (main.ts) e os testes e2e. */
export function configureApp(app: INestApplication): INestApplication {
  app.setGlobalPrefix(API_PREFIX)
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  )

  const config = new DocumentBuilder()
    .setTitle('Code Connect API')
    .setDescription('Cadastro, login com JWT e dados do usuário logado, persistidos no Postgres.')
    .setVersion('0.1.0')
    .addBearerAuth({ type: 'http', scheme: 'bearer', bearerFormat: 'JWT' })
    .build()
  SwaggerModule.setup(DOCS_PATH, app, () => SwaggerModule.createDocument(app, config))

  return app
}
