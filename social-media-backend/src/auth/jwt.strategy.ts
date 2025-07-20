import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { Request } from 'express';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        ExtractJwt.fromAuthHeaderAsBearerToken(),
        (request: Request) => {
          console.log('JWT Strategy - Checking cookies:', request?.cookies);
          const jwtCookie = request?.cookies?.jwt;
          console.log('JWT Strategy - JWT cookie found:', jwtCookie ? 'Yes' : 'No');
          return jwtCookie;
        },
      ]),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET || 'dev_secret_12345',
    });
  }

  async validate(payload: any) {
    console.log('JWT Strategy - Validating payload:', payload);
    
    // Handle different user types with different payload structures
    const result = {
      userId: payload.sub,
      username: payload.username || payload.email, // Use email as fallback for username
      is_admin: payload.is_admin !== undefined ? payload.is_admin : false,
      is_sme: payload.is_sme || false,
      email: payload.email,
      name: payload.name,
      company_name: payload.company_name
    };
    
    console.log('JWT Strategy - Returning user:', result);
    return result;
  }
} 