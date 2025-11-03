import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { Observable, of } from 'rxjs';
import { RedisService } from '../../redis/redis.service';
import { map } from 'rxjs/operators';

@Injectable()
export class CacheInterceptor implements NestInterceptor {
  constructor(private redis: RedisService) {}

  async intercept(context: ExecutionContext, next: CallHandler): Promise<Observable<any>> {
    const req = context.switchToHttp().getRequest();
    const key = `cache:${req.originalUrl || req.url}`;
    const cached = await this.redis.get(key);
    if (cached) {
      return of(JSON.parse(cached));
    }
    return next.handle().pipe(
      map(async (data) => {
        await this.redis.set(key, JSON.stringify(data), 60);
        return data;
      }),
    ) as unknown as Observable<any>;
  }
}
