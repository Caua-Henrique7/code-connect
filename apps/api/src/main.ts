import 'reflect-metadata'
import { Logger } from '@nestjs/common'
import { NestFactory } from '@nestjs/core'
import type { NestExpressApplication } from '@nestjs/platform-express'
import { AppModule } from './app.module'
import { configureApp, DOCS_PATH } from './app.setup'

async function bootstrap() {
  const app = configureApp(await NestFactory.create<NestExpressApplication>(AppModule))
  // Em SIGTERM/SIGINT, roda os hooks de encerramento (o DatabaseModule fecha o pool do Postgres).
  app.enableShutdownHooks()
  const port = Number(process.env.PORT ?? 3333)
  await app.listen(port)
  const logger = new Logger('Bootstrap')
  logger.log(`API em http://localhost:${port}/api`)
  logger.log(`Swagger em http://localhost:${port}/${DOCS_PATH}`)
}

void bootstrap()
