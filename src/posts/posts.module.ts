import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Post } from './entities/post.entity';
import { PostsService } from './posts.service';
import { PostsController } from './posts.controller';
import { AuthModule } from '../auth/auth.module';
import { SocketModule } from '../websocket/socket.module';
import { RedisModule } from '../redis/redis.module';

@Module({
  imports: [TypeOrmModule.forFeature([Post],'PostgresConnection'), AuthModule, SocketModule, RedisModule],
  providers: [PostsService],
  controllers: [PostsController],
})
export class PostsModule {}
