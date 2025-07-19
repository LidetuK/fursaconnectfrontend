import { Controller, Post, Get, Body, UnauthorizedException, Req, UseInterceptors, UploadedFile, BadRequestException, Param, Delete, Res } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { DataSource } from 'typeorm';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import * as path from 'path';
import { Response } from 'express';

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
      res.cookie('jwt', token, { 
        httpOnly: true, 
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
      });
      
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
      res.cookie('jwt', token, { 
        httpOnly: true, 
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
      });
      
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
      res.cookie('jwt', token, { 
        httpOnly: true, 
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
      });
      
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

  @Get('me')
  async getCurrentUser(@Req() req: any) {
    try {
      let token = req.headers.authorization?.replace('Bearer ', '');
      
      // If no Bearer token, try JWT cookie
      if (!token) {
        token = req.cookies?.jwt;
      }
      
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

      // Check if it's an SME user
      const sme = await this.dataSource.query(
        'SELECT id, email, company_name FROM smes WHERE id = $1',
        [payload.sub]
      );
      if (sme[0]) {
        return { user: { ...sme[0], is_sme: true } };
      }

      throw new UnauthorizedException('User not found');
    } catch (error) {
      throw new UnauthorizedException('Invalid token');
    }
  }
} 