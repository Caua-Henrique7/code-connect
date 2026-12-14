import { ValidationPipe } from '@nestjs/common'
import type { NestExpressApplication } from '@nestjs/platform-express'
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger'
import { UPLOADS_URL_PREFIX, uploadsDir } from './common/uploads'

export const API_PREFIX = 'api'
export const DOCS_PATH = `${API_PREFIX}/docs`

/** Configuração compartilhada entre o servidor (main.ts) e os testes e2e. */
export function configureApp(app: NestExpressApplication): NestExpressApplication {
  app.setGlobalPrefix(API_PREFIX)
  app.useStaticAssets(uploadsDir(), {
    prefix: UPLOADS_URL_PREFIX,
    index: false,
    setHeaders: (response) => response.setHeader('X-Content-Type-Options', 'nosniff'),
  })
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  )

  const config = new DocumentBuilder()
    .setTitle('Code Connect API')
    .setDescription('Cadastro, login com JWT, posts com busca textual, curtidas e comentários, persistidos no Postgres.')
    .setVersion('0.1.0')
    .addBearerAuth({ type: 'http', scheme: 'bearer', bearerFormat: 'JWT' })
    .build()
  SwaggerModule.setup(DOCS_PATH, app, () => SwaggerModule.createDocument(app, config))

  return app
}
