import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { AuthService } from '../../auth/auth.service';
import { Request } from 'express';

@Injectable()
export class JwtCookieGuard implements CanActivate {
  constructor(private authService: AuthService) {}

  async canActivate(context: ExecutionContext) {
    const req = context.switchToHttp().getRequest<Request>();
    const cookieName = process.env.COOKIE_NAME || 'jid';
    const token = req.cookies?.[cookieName];
    if (!token) return false;
    const payload = await this.authService.verifyTokenAndSession(token);
    if (!payload) return false;
    (req as any).user = payload;
    return true;
  }
}
