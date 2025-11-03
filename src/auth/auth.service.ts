import { Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { User } from './entities/user.entity';
import { RedisService } from '../redis/redis.service';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User,'PostgresConnection') private userRepo: Repository<User>,
    private jwtService: JwtService,
    private redis: RedisService,
  ) {}

  async register(email: string, password: string, name?: string) {
    const hashed = await bcrypt.hash(password, 10);
    const user = this.userRepo.create({ email, password: hashed, name });
    return this.userRepo.save(user);
  }

  async validateUser(email: string, password: string) {
    const user = await this.userRepo.findOne({ where: { email } });
    if (!user) return null;
    const ok = await bcrypt.compare(password, user.password);
    return ok ? user : null;
  }

  async login(user: User) {
    const payload = { sub: user.id, email: user.email };
    const token = this.jwtService.sign(payload);

    const sessionKey = `session:${user.id}`;
    const existing = await this.redis.get(sessionKey);
    if (existing) {
      await this.redis.del(sessionKey);
    }
    const expiresInSeconds = 3600;
    await this.redis.set(sessionKey, token, expiresInSeconds);

    return { token, user: { id: user.id, email: user.email, name: user.name } };
  }

  async logout(userId: number) {
    await this.redis.del(`session:${userId}`);
  }

  async verifyTokenAndSession(token: string) {
    try {
      const payload = this.jwtService.verify(token);
      const userId = payload.sub;
      const currentToken = await this.redis.get(`session:${userId}`);
      if (!currentToken) return null;
      if (currentToken !== token) return null;
      return payload;
    } catch (e) {
      return null;
    }
  }
}
