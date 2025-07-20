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
          console.log('=== JWT STRATEGY - TOKEN EXTRACTION ===');
          console.log('Request URL:', request?.url);
          console.log('Request method:', request?.method);
          console.log('Request headers:', request?.headers);
          console.log('Request cookies:', request?.cookies);
          console.log('Authorization header:', request?.headers?.authorization);
          
          const jwtCookie = request?.cookies?.jwt;
          console.log('JWT cookie found:', jwtCookie ? 'Yes' : 'No');
          if (jwtCookie) {
            console.log('JWT cookie length:', jwtCookie.length);
            console.log('JWT cookie preview:', jwtCookie.substring(0, 20) + '...');
          }
          
          console.log('=== JWT STRATEGY - TOKEN EXTRACTION END ===');
          return jwtCookie;
        },
      ]),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET || 'dev_secret_12345',
    });
  }

  async validate(payload: any) {
    console.log('=== JWT STRATEGY - VALIDATION START ===');
    console.log('Raw JWT payload:', payload);
    console.log('JWT_SECRET set:', !!process.env.JWT_SECRET);
    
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
    
    console.log('Processed JWT result:', result);
    console.log('=== JWT STRATEGY - VALIDATION END ===');
    return result;
  }
} 