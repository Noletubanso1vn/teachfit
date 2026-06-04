import { AuthGuard } from '@nestjs/passport';

/**
 * JWT Auth Guard
 * Shorthand for @UseGuards(AuthGuard('jwt'))
 * Validates JWT token and attaches user to request
 */
export class JwtAuthGuard extends AuthGuard('jwt') {}
