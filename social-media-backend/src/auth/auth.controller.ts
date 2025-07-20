import { Controller, Post, Get, Body, UnauthorizedException, Req, UseInterceptors, UploadedFile, BadRequestException, Param, Delete, Res, UseGuards } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { DataSource } from 'typeorm';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import * as path from 'path';
import { Response } from 'express';
import { JwtAuthGuard } from './jwt-auth.guard';

@Controller('auth')
export class AuthController {
  constructor(private jwtService: JwtService, private dataSource: DataSource) {}

  @Post('login')
  async login(@Body() body: { email: string; password: string }, @Res() res: Response) {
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
      
      const token = this.jwtService.sign(payload);
      
      // Set JWT cookie
      const cookieOptions = {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax' as const,
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
        domain: process.env.NODE_ENV === 'production' ? undefined : undefined // Let the browser set the domain automatically
      };
      
      console.log('Setting JWT cookie with options:', cookieOptions);
      res.cookie('jwt', token, cookieOptions);
      
    return res.json({
      access_token: token,
        user: { 
          id: user[0].id, 
          username: user[0].username, 
          is_admin: user[0].is_admin 
        }
      });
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
      
      const token = this.jwtService.sign(payload);
      
      // Set JWT cookie
      const cookieOptions = {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax' as const,
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
        domain: process.env.NODE_ENV === 'production' ? undefined : undefined // Let the browser set the domain automatically
      };
      
      console.log('Setting JWT cookie with options:', cookieOptions);
      res.cookie('jwt', token, cookieOptions);
      
      const response = {
        access_token: token,
        user: { 
          id: user[0].id, 
          email: user[0].email,
          name: user[0].name,
          is_admin: false 
        }
      };
      console.log('Sending response:', response);
      return res.json(response);
    }

    // If not found in users, try smes table (by email)
    user = await this.dataSource.query(
      'SELECT * FROM smes WHERE email = $1',
      [body.email]
    );
    console.log('SME user search result:', user);

    if (user[0]) {
      // SME user found
      console.log('SME user found, checking password...');
      const valid = await bcrypt.compare(body.password, user[0].password);
      console.log('Password valid:', valid);
      if (!valid) throw new UnauthorizedException('Invalid credentials');
      
      const payload = { 
        sub: user[0].id, 
        email: user[0].email,
        company_name: user[0].company_name,
        is_sme: true 
      };
      
      const token = this.jwtService.sign(payload);
      
      // Set JWT cookie
      const cookieOptions = {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax' as const,
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
        domain: process.env.NODE_ENV === 'production' ? undefined : undefined // Let the browser set the domain automatically
      };
      
      console.log('Setting JWT cookie with options:', cookieOptions);
      res.cookie('jwt', token, cookieOptions);
      
      const response = {
        access_token: token,
        user: { 
          id: user[0].id, 
          email: user[0].email,
          company_name: user[0].company_name,
          is_sme: true 
        }
      };
      console.log('Sending SME response:', response);
      return res.json(response);
    }

    throw new UnauthorizedException('Invalid credentials');
  }

  @Post('register-sme')
  async registerSme(
    @Body() body: { email: string; company_name: string; password: string; company_logo: string }
  ) {
    const { email, company_name, password, company_logo } = body;
    if (!email || !company_name || !password || !company_logo) {
      throw new BadRequestException('All fields are required, including company_logo');
    }
    // Check if SME already exists
    const existing = await this.dataSource.query('SELECT * FROM smes WHERE email = $1', [email]);
    if (existing[0]) {
      throw new BadRequestException('Email already registered');
    }
    const hashed = await bcrypt.hash(password, 10);
    await this.dataSource.query(
      'INSERT INTO smes (email, company_name, password, company_logo) VALUES ($1, $2, $3, $4)',
      [email, company_name, hashed, company_logo]
    );
    return { message: 'SME registration successful' };
  }

  @Get('smes')
  async getSmes() {
    const smes = await this.dataSource.query('SELECT id, email, company_name, company_logo FROM smes ORDER BY id DESC');
    return { smes };
  }

  @Delete('smes/:id')
  async deleteSme(@Param('id') id: number) {
    await this.dataSource.query('DELETE FROM smes WHERE id = $1', [id]);
    return { message: 'SME deleted successfully' };
  }

  @Get('test-jwt')
  async testJwt(@Req() req: any) {
    console.log('Testing JWT functionality...');
    console.log('JWT_SECRET:', process.env.JWT_SECRET ? 'Set' : 'Not set');
    
    // Test token generation
    const testPayload = { sub: 123, username: 'test', is_admin: false };
    const token = this.jwtService.sign(testPayload);
    console.log('Generated test token:', token);
    
    // Test token verification
    try {
      const decoded = this.jwtService.verify(token);
      console.log('Token verification successful:', decoded);
      return {
        success: true,
        tokenGenerated: !!token,
        tokenVerified: true,
        decoded,
        jwtSecretSet: !!process.env.JWT_SECRET
      };
    } catch (error) {
      console.error('Token verification failed:', error);
      return {
        success: false,
        tokenGenerated: !!token,
        tokenVerified: false,
        error: error.message,
        jwtSecretSet: !!process.env.JWT_SECRET
      };
    }
  }

  @Get('test')
  async testAuth(@Req() req: any) {
    console.log('Test endpoint called');
    console.log('Headers:', req.headers);
    console.log('Cookies:', req.cookies);
    console.log('Authorization header:', req.headers.authorization);
    
    return {
      message: 'Test endpoint working',
      hasAuthHeader: !!req.headers.authorization,
      hasJwtCookie: !!req.cookies?.jwt,
      cookies: req.cookies,
    };
  }

  @Post('logout')
  async logout(@Res() res: Response) {
    // Clear the JWT cookie
    res.clearCookie('jwt', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
    });
    
    return res.json({ message: 'Logged out successfully' });
  }

  @UseGuards(JwtAuthGuard)
  @Get('me')
  async getCurrentUser(@Req() req: any) {
    try {
      console.log('=== /auth/me endpoint called ===');
      console.log('Request headers:', req.headers);
      console.log('Request cookies:', req.cookies);
      
      // req.user is set by JwtStrategy
      const userJwt: any = req.user;
      console.log('JWT payload in /auth/me:', userJwt);
      
      if (!userJwt?.userId) {
        console.log('No userId found in JWT payload');
        throw new UnauthorizedException('Invalid token payload');
      }

      console.log('Looking up user with ID:', userJwt.userId);

      // Check if it's an admin user
      if (userJwt.is_admin !== undefined) {
        console.log('Checking admin_users table...');
        const adminUser = await this.dataSource.query(
          'SELECT id, username, is_admin FROM admin_users WHERE id = $1',
          [userJwt.userId]
        );
        console.log('Admin user query result:', adminUser);
        if (adminUser[0]) {
          console.log('Admin user found:', adminUser[0]);
          return { user: adminUser[0] };
        }
      }

      // Check if it's a regular user
      console.log('Checking users table...');
      const user = await this.dataSource.query(
        'SELECT id, email, name FROM users WHERE id = $1',
        [userJwt.userId]
      );
      console.log('Regular user query result:', user);
      if (user[0]) {
        console.log('Regular user found:', user[0]);
        return { user: { ...user[0], is_admin: false } };
      }

      // Check if it's an SME user
      console.log('Checking smes table...');
      const sme = await this.dataSource.query(
        'SELECT id, email, company_name FROM smes WHERE id = $1',
        [userJwt.userId]
      );
      console.log('SME user query result:', sme);
      if (sme[0]) {
        console.log('SME user found:', sme[0]);
        return { user: { ...sme[0], is_sme: true } };
      }

      console.log('No user found in any table');
      throw new UnauthorizedException('User not found');
    } catch (error) {
      console.error('Error in /auth/me:', error);
      throw new UnauthorizedException('Invalid token');
    }
  }
} 