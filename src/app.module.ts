import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { PostsModule } from './posts/posts.module';
import { DatabaseModule } from './database/database.module';
import { ConfigModule } from '@nestjs/config';
import { RedisModule } from './redis/redis.module';
import { SocketModule } from './websocket/socket.module';

@Module({
  imports: [ConfigModule.forRoot({
      isGlobal: true,
    }),
     DatabaseModule,
     AuthModule,
     PostsModule,
     RedisModule,
    SocketModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
