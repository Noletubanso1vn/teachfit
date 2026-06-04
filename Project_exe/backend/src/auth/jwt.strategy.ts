import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { AuthService } from './auth.service';

/**
 * JWT Payload interface
 * Defines the structure of data stored in JWT token
 */
export interface JwtPayload {
  userId: string;
  email: string;
  role: string;
}

/**
 * JWT Strategy
 * Validates JWT tokens and extracts user information
 * Used by AuthGuard('jwt')
 */
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private readonly authService: AuthService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey:
        process.env.JWT_SECRET || 'your-secret-key-change-in-production',
    });
  }

  /**
   * Validate JWT payload
   * This method is called automatically by Passport after token verification
   * @param payload - Decoded JWT payload
   * @returns User object attached to request
   */
  async validate(payload: JwtPayload) {
    const user = await this.authService.validateUser(payload.userId);

    if (!user) {
      throw new UnauthorizedException('Invalid token');
    }

    // This will be available as req.user in controllers
    return {
      userId: payload.userId,
      email: payload.email,
      role: payload.role,
    };
  }
}
