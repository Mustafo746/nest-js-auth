import { Injectable, UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
  constructor(
    private users: UsersService,
    private jwt: JwtService
  ) {}

  async login(dto) {
    const user = await this.users.findByEmail(dto.email);
    if (!user) throw new UnauthorizedException('User not found');

    const ok = await bcrypt.compare(dto.password, user.password);
    if (!ok) throw new UnauthorizedException('Wrong password');

    const tokens = await this.getTokens(user.id, user.email);
    return tokens;
  }

  async getTokens(userId: number, email: string) {
    const accessToken = await this.jwt.signAsync(
      { sub: userId, email },
      { expiresIn: '15m', secret: 'ACCESS_SECRET' }
    );

    const refreshToken = await this.jwt.signAsync(
      { sub: userId, email },
      { expiresIn: '7d', secret: 'REFRESH_SECRET' }
    );

    return { accessToken, refreshToken };
  }

  async refreshToken(oldToken: string) {
    try {
      const payload = await this.jwt.verifyAsync(oldToken, {
        secret: 'REFRESH_SECRET'
      });
      return this.getTokens(payload.sub, payload.email);
    } catch {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }
}
