import { Module } from '@nestjs/common'
import { UsersModule } from '../users/users.module'
import { CommentsController } from './comments.controller'
import { CommentsRepository } from './comments.repository'
import { PostsController } from './posts.controller'
import { PostsRepository } from './posts.repository'
import { PostsService } from './posts.service'
import { ThumbnailStorage } from './thumbnail.storage'

@Module({
  imports: [UsersModule],
  controllers: [PostsController, CommentsController],
  providers: [PostsRepository, CommentsRepository, ThumbnailStorage, PostsService],
})
export class PostsModule {}
