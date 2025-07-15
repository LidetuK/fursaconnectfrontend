import { Controller, Post, Get, Body, UnauthorizedException, Req } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { DataSource } from 'typeorm';

@Controller('auth')
export class AuthController {
  constructor(private jwtService: JwtService, private dataSource: DataSource) {}

  @Post('login')
  async login(@Body() body: { email: string; password: string }) {
    console.log('Login attempt:', { email: body.email, password: body.password });
    
    // First try to find user in admin_users table (by username)
    let user = await this.dataSource.query(
      'SELECT * FROM admin_users WHERE username = $1',
      [body.email]
    );
    console.log('Admin user search result:', user);

    if (user[0]) {
      // Admin user found
      console.log('Admin user found, checking password...');
    const valid = await bcrypt.compare(body.password, user[0].password_hash);
      console.log('Password valid:', valid);
    if (!valid) throw new UnauthorizedException('Invalid credentials');
      
      const payload = { 
        sub: user[0].id, 
        username: user[0].username, 
        is_admin: user[0].is_admin 
      };
      
    return {
      access_token: this.jwtService.sign(payload),
        user: { 
          id: user[0].id, 
          username: user[0].username, 
          is_admin: user[0].is_admin 
        }
      };
    }

    // If not found in admin_users, try regular users table (by email)
    user = await this.dataSource.query(
      'SELECT * FROM users WHERE email = $1',
      [body.email]
    );
    console.log('Regular user search result:', user);

    if (user[0]) {
      // Regular user found
      console.log('Regular user found, checking password...');
      const valid = await bcrypt.compare(body.password, user[0].password_hash);
      console.log('Password valid:', valid);
      if (!valid) throw new UnauthorizedException('Invalid credentials');
      
      const payload = { 
        sub: user[0].id, 
        email: user[0].email,
        name: user[0].name,
        is_admin: false 
      };
      
      const response = {
        access_token: this.jwtService.sign(payload),
        user: { 
          id: user[0].id, 
          email: user[0].email,
          name: user[0].name,
          is_admin: false 
        }
      };
      console.log('Sending response:', response);
      return response;
    }

    throw new UnauthorizedException('Invalid credentials');
  }

  @Get('me')
  async getCurrentUser(@Req() req: any) {
    try {
      const token = req.headers.authorization?.replace('Bearer ', '');
      if (!token) {
        throw new UnauthorizedException('No token provided');
      }

      const payload = this.jwtService.verify(token);
      console.log('Token payload:', payload);

      // Check if it's an admin user
      if (payload.is_admin !== undefined) {
        const adminUser = await this.dataSource.query(
          'SELECT id, username, is_admin FROM admin_users WHERE id = $1',
          [payload.sub]
        );
        if (adminUser[0]) {
          return { user: adminUser[0] };
        }
      }

      // Check if it's a regular user
      const user = await this.dataSource.query(
        'SELECT id, email, name FROM users WHERE id = $1',
        [payload.sub]
      );
      if (user[0]) {
        return { user: { ...user[0], is_admin: false } };
      }

      throw new UnauthorizedException('User not found');
    } catch (error) {
      throw new UnauthorizedException('Invalid token');
    }
  }
} 