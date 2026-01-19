import jwt from 'jsonwebtoken';
import { config } from '../config/env';
import { JwtPayload } from '../interfaces/auth.interface';

export class JwtUtil {
  static sign(payload: JwtPayload): string {
    return jwt.sign(payload, config.jwt.secret, {
      expiresIn: config.jwt.expiry,
    });
  }

  static verify(token: string): JwtPayload {
    try {
      return jwt.verify(token, config.jwt.secret) as JwtPayload;
    } catch (error) {
      // jwt.verify throws errors for invalid/expired tokens
      throw new Error('Invalid or expired token');
    }
  }
}